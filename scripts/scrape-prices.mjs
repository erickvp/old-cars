import fs from 'node:fs/promises';
import path from 'node:path';

const OUTPUT_PATH = path.resolve(process.cwd(), 'src/data/prices/catalog-prices.json');

const HTML_ENTITIES = {
  quot: '"',
  apos: "'",
  amp: '&',
  lt: '<',
  gt: '>',
  nbsp: ' ',
  deg: '°',
  ordm: 'º',
  ordf: 'ª',
  ccedil: 'ç',
  Ccedil: 'Ç',
  atilde: 'ã',
  otilde: 'õ',
  aacute: 'á',
  eacute: 'é',
  iacute: 'í',
  oacute: 'ó',
  uacute: 'ú',
  acirc: 'â',
  ecirc: 'ê',
  ocirc: 'ô',
  Aacute: 'Á',
  Eacute: 'É',
  Iacute: 'Í',
  Oacute: 'Ó',
  Uacute: 'Ú',
};

function decodeHtml(str = '') {
  return str
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&([a-zA-Z]+);/g, (full, name) => HTML_ENTITIES[name] ?? full)
    .replace(/\s+/g, ' ')
    .trim();
}

function parseBRLString(raw) {
  if (!raw) return null;
  const cleaned = String(raw).replace(/[^\d.,]/g, '');
  if (!cleaned) return null;
  if (cleaned.includes(',')) {
    const normalized = cleaned.replace(/\./g, '').replace(',', '.');
    const num = Number.parseFloat(normalized);
    return Number.isFinite(num) ? num : null;
  }
  const num = Number.parseFloat(cleaned);
  return Number.isFinite(num) ? num : null;
}

async function fetchHtml(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.8',
      },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} em ${url}`);
    }
    return await res.text();
  } finally {
    clearTimeout(timeout);
  }
}

function matchesFilter(item, filter = {}) {
  const titleLower = item.title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (filter.minPrice && item.price < filter.minPrice) return false;
  if (filter.maxPrice && item.price > filter.maxPrice) return false;

  if (filter.includeAll?.length) {
    for (const kw of filter.includeAll) {
      if (!titleLower.includes(kw)) return false;
    }
  }
  if (filter.includeAny?.length) {
    const anyHit = filter.includeAny.some((kw) => titleLower.includes(kw));
    if (!anyHit) return false;
  }
  if (filter.exclude?.length) {
    if (filter.exclude.some((kw) => titleLower.includes(kw))) return false;
  }
  return true;
}

async function scrapeLojaIntegrada({ storeName, searchUrl, filter, limit = 1 }) {
  try {
    const html = await fetchHtml(searchUrl);
    const blocks = html.split(/class=["'][^"']*listagem-item/).slice(1);
    const results = [];

    for (const block of blocks) {
      const href = (block.match(/href=["'](https?:\/\/[^"']+)["']/) || [])[1];
      const rawTitle = (block.match(/title=["']([^"']{8,})["']/) || [])[1];
      const rawSell =
        (block.match(/data-sell-price=["']([\d.]+)["']/) || [])[1] ||
        (block.match(/preco-(?:promocional|venda)[^>]*>[\s\S]*?(R\$\s*[\d.]+,\d{2})/i) || [])[1];

      const price = parseBRLString(rawSell);
      if (!href || !rawTitle || !price || price <= 0) continue;

      const candidate = {
        title: decodeHtml(rawTitle),
        store: storeName,
        url: href,
        price,
      };
      if (matchesFilter(candidate, filter)) {
        results.push(candidate);
        if (results.length >= limit) break;
      }
    }
    return results;
  } catch (err) {
    console.warn(`[scrape:loja-integrada] ${storeName}: ${err.message}`);
    return [];
  }
}

async function scrapeNuvemshop({ storeName, searchUrl, filter, limit = 1 }) {
  try {
    const html = await fetchHtml(searchUrl);
    const blocks = html.split(/js-item-product|item-product/).slice(1);
    const results = [];

    for (const block of blocks) {
      const href = (block.match(/href=["'](https?:\/\/[^"']*\/produtos\/[^"']+)["']/) || [])[1];
      const rawTitle = (block.match(/title=["']([^"']{8,})["']/) || [])[1];
      const rawPrice = (
        block.match(/js-price-display[^>]*>[\s\S]*?(R\$\s*[\d.]+,\d{2})/i) ||
        block.match(/item-price[^>]*>[\s\S]*?(R\$\s*[\d.]+,\d{2})/i) ||
        []
      )[1];

      const price = parseBRLString(rawPrice);
      if (!href || !rawTitle || !price || price <= 0) continue;

      const candidate = {
        title: decodeHtml(rawTitle),
        store: storeName,
        url: href,
        price,
      };
      if (matchesFilter(candidate, filter)) {
        results.push(candidate);
        if (results.length >= limit) break;
      }
    }
    return results;
  } catch (err) {
    console.warn(`[scrape:nuvemshop] ${storeName}: ${err.message}`);
    return [];
  }
}

async function scrapeJsonLdProduct({ storeName, productUrl, fallbackTitle }) {
  try {
    const html = await fetchHtml(productUrl);
    const scripts = [
      ...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi),
    ];

    for (const match of scripts) {
      try {
        const data = JSON.parse(match[1]);
        const nodes = Array.isArray(data) ? data : [data];
        for (const node of nodes) {
          if (node['@type'] === 'Product' || node['@type'] === 'ProductGroup') {
            const offers = Array.isArray(node.offers) ? node.offers[0] : node.offers;
            const variantPrice = node.hasVariant?.[0]?.offers?.price;
            const rawPrice = offers?.price ?? offers?.lowPrice ?? variantPrice;
            const price = parseBRLString(rawPrice);
            if (price && price > 0) {
              return [
                {
                  title: decodeHtml(node.name || fallbackTitle),
                  store: storeName,
                  url: productUrl,
                  price,
                },
              ];
            }
          }
        }
      } catch {
        // Ignora bloco JSON-LD inválido
      }
    }

    const priceMatch = html.match(/R\$\s*([\d.]+,\d{2})/);
    const price = parseBRLString(priceMatch?.[1]);
    if (price && price > 0) {
      return [
        {
          title: fallbackTitle,
          store: storeName,
          url: productUrl,
          price,
        },
      ];
    }
    return [];
  } catch (err) {
    console.warn(`[scrape:json-ld] ${storeName}: ${err.message}`);
    return [];
  }
}

// Scrapers compartilhados (FuelTech FT450 e Manta Acústica Technoise)
const scrapeFt450 = () =>
  scrapeJsonLdProduct({
    storeName: 'FuelTech Oficial',
    productUrl: 'https://www.fueltech.com.br/products/ft450-sfi',
    fallbackTitle: 'FT450 SFI - Injeção Eletrônica Programável FuelTech',
  });

const scrapeTechnoise = () =>
  scrapeNuvemshop({
    storeName: 'Cia do Som Automotivo',
    searchUrl: 'https://www.ciadosomautomotivo.com.br/search/?q=manta+acustica+technoise',
    filter: { includeAll: ['manta', 'technoise'], minPrice: 150, maxPrice: 600 },
    limit: 2,
  });

const VEHICLES_SPECS = {
  'vw-fusca-1970-1986': {
    oem: {
      sistema_direcao: {
        scrapers: [
          () =>
            scrapeLojaIntegrada({
              storeName: 'Almeida Peças Antigas',
              searchUrl: 'https://www.almeidapecasantigas.com.br/buscar?q=terminal+direcao+fusca',
              filter: { includeAll: ['fusca', 'terminal'], minPrice: 60, maxPrice: 350 },
            }),
        ],
        marketplaces: [
          {
            id: 'fusca-oem-dir-ml',
            title: 'Caixa de Direção Mecânica VW Fusca (TRW / Nakata / Roletada)',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/caixa-de-direcao-fusca-trw',
            priceRange: { min: 350, max: 1300 },
          },
          {
            id: 'fusca-oem-dir-amz',
            title: 'Caixa e Terminais de Direção VW Fusca 1970–1986',
            store: 'Amazon Brasil',
            url: 'https://www.amazon.com.br/s?k=caixa+de+direcao+fusca',
            priceRange: { min: 320, max: 980 },
          },
        ],
      },
      sistema_eletrico_painel: {
        scrapers: [
          () =>
            scrapeLojaIntegrada({
              storeName: 'Almeida Peças Antigas',
              searchUrl: 'https://www.almeidapecasantigas.com.br/buscar?q=caixa+porta+fusivel+fusca',
              filter: { includeAll: ['fusca', 'fusivel'], minPrice: 60, maxPrice: 400 },
            }),
          () =>
            scrapeLojaIntegrada({
              storeName: 'PartsXpert',
              searchUrl: 'https://www.partsxpert.com.br/buscar?q=regulador+voltagem+gauss+ga999',
              filter: { includeAll: ['regulador', 'fusca', 'ga999'], minPrice: 45, maxPrice: 250 },
            }),
        ],
        marketplaces: [
          {
            id: 'fusca-oem-ele-ml',
            title: 'Dínamo 12V 30A & Velocímetro VDO Original VW Fusca',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/dinamo-fusca-velocimetro-vdo',
            priceRange: { min: 350, max: 1450 },
          },
        ],
      },
      sistema_alimentacao: {
        scrapers: [
          () =>
            scrapeLojaIntegrada({
              storeName: 'Logos Carburadores',
              searchUrl: 'https://www.logoscarburadores.com.br/buscar?q=solex+30+pic+fusca',
              filter: { includeAll: ['solex', 'fusca'], minPrice: 180, maxPrice: 900 },
            }),
        ],
        marketplaces: [
          {
            id: 'fusca-oem-ali-ml',
            title: 'Carburador Solex 30 PIC / H30 PIC Fusca 1300/1500/1600',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/carburador-solex-30-pic-fusca',
            priceRange: { min: 280, max: 620 },
          },
          {
            id: 'fusca-oem-ali-shp',
            title: 'Carburador Simples Solex 30 PIC + Kit Reparo Fusca',
            store: 'Shopee Brasil',
            url: 'https://shopee.com.br/search?keyword=carburador%20solex%2030%20pic%20fusca',
            priceRange: { min: 250, max: 580 },
          },
        ],
      },
      carroceria_externa: {
        scrapers: [
          () =>
            scrapeLojaIntegrada({
              storeName: 'Almeida Peças Antigas',
              searchUrl: 'https://www.almeidapecasantigas.com.br/buscar?q=borracha+parabrisa+fusca',
              filter: { includeAll: ['fusca', 'borracha', 'porta'], minPrice: 80, maxPrice: 1500 },
            }),
        ],
        marketplaces: [
          {
            id: 'fusca-oem-car-ml',
            title: 'Par de Assoalhos e Caixas de Ar VW Fusca (Chapa Grossa)',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/assoalho-caixa-ar-fusca',
            priceRange: { min: 450, max: 1800 },
          },
          {
            id: 'fusca-oem-car-shp',
            title: 'Borrachas, Para-lamas e Reparos de Assoalho VW Fusca',
            store: 'Shopee Brasil',
            url: 'https://shopee.com.br/search?keyword=assoalho%20vw%20fusca',
            priceRange: { min: 380, max: 1600 },
          },
        ],
      },
    },
    upgrades: {
      'fusca-eps-column': {
        scrapers: [],
        marketplaces: [
          {
            id: 'fusca-eps-ml-kit',
            title: 'Kit Coluna de Direção Elétrica Adaptada p/ VW Fusca',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/kit-direcao-eletrica-fusca',
            priceRange: { min: 1450, max: 2500 },
          },
          {
            id: 'fusca-eps-ml-etios',
            title: 'Coluna Direção Elétrica Toyota Etios / Nissan March (Doadora)',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/coluna-direcao-eletrica-etios-march',
            priceRange: { min: 800, max: 1500 },
          },
          {
            id: 'fusca-eps-shp-mod',
            title: 'Módulo Controlador PWM & Coluna EPS (Peça Doadora)',
            store: 'Shopee Brasil',
            url: 'https://shopee.com.br/search?keyword=modulo%20direcao%20eletrica%20pwm%20etios',
            priceRange: { min: 250, max: 1400 },
          },
        ],
      },
      'fusca-rack-pinion': {
        scrapers: [],
        marketplaces: [
          {
            id: 'fusca-rack-ml',
            title: 'Kit Caixa de Direção Pinhão e Cremalheira p/ VW Fusca',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/kit-caixa-direcao-cremalheira-fusca',
            priceRange: { min: 2800, max: 4000 },
          },
          {
            id: 'fusca-rack-shp',
            title: 'Kit Conversão Direção Cremalheira VW Fusca Pivô / Embuchamento',
            store: 'Shopee Brasil',
            url: 'https://shopee.com.br/search?keyword=kit%20caixa%20direcao%20cremalheira%20fusca',
            priceRange: { min: 2700, max: 3900 },
          },
        ],
      },
      'fusca-steering-refresh': {
        scrapers: [
          () =>
            scrapeLojaIntegrada({
              storeName: 'Almeida Peças Antigas',
              searchUrl: 'https://www.almeidapecasantigas.com.br/buscar?q=terminal+direcao+fusca',
              filter: { includeAll: ['fusca', 'terminal'], minPrice: 60, maxPrice: 350 },
            }),
        ],
        marketplaces: [
          {
            id: 'fusca-ref-ml',
            title: 'Amortecedor de Direção Cofap 22001 + Kit Terminais Fusca',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/amortecedor-direcao-cofap-fusca-22001',
            priceRange: { min: 105, max: 450 },
          },
          {
            id: 'fusca-ref-amz',
            title: 'Amortecedor de Direção Cofap Super 22001 VW Fusca',
            store: 'Amazon Brasil',
            url: 'https://www.amazon.com.br/s?k=amortecedor+direcao+cofap+fusca+22001',
            priceRange: { min: 95, max: 170 },
          },
        ],
      },
      'fusca-alternator-90a': {
        scrapers: [
          () =>
            scrapeNuvemshop({
              storeName: 'Fôlego Turbo',
              searchUrl: 'https://www.folegoturbo.com.br/search/?q=fusca+alternador',
              filter: { includeAll: ['alternador', 'fusca'], minPrice: 350, maxPrice: 2200 },
            }),
        ],
        marketplaces: [
          {
            id: 'fusca-alt-ml',
            title: 'Kit Alternador 75A / 90A Completo p/ VW Fusca (c/ Torre e Cinta)',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/kit-alternador-fusca-90a-torre',
            priceRange: { min: 650, max: 1500 },
          },
          {
            id: 'fusca-alt-shp',
            title: 'Kit Conversão Dínamo p/ Alternador VW Fusca / Brasília',
            store: 'Shopee Brasil',
            url: 'https://shopee.com.br/search?keyword=kit%20alternador%20fusca%20torre%20cinta',
            priceRange: { min: 600, max: 1350 },
          },
        ],
      },
      'fusca-start-stop-rfid': {
        scrapers: [],
        marketplaces: [
          {
            id: 'fusca-rfid-ml',
            title: 'Kit Partida Botão Start Stop Universal 12V c/ Tag RFID',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/kit-start-stop-rfid-12v-universal',
            priceRange: { min: 120, max: 390 },
          },
          {
            id: 'fusca-rfid-shp',
            title: 'Sistema Start Stop Botão + Chave Presença RFID 12V',
            store: 'Shopee Brasil',
            url: 'https://shopee.com.br/search?keyword=kit%20start%20stop%20rfid%20automotivo%2012v',
            priceRange: { min: 85, max: 280 },
          },
          {
            id: 'fusca-rfid-amz',
            title: 'Kit Botão Start Stop Automotivo com Sensor RFID',
            store: 'Amazon Brasil',
            url: 'https://www.amazon.com.br/s?k=kit+start+stop+rfid+automotivo',
            priceRange: { min: 130, max: 420 },
          },
        ],
      },
      'fusca-multimedia-1din': {
        scrapers: [],
        marketplaces: [
          {
            id: 'fusca-mm-ml',
            title: 'Multimídia 1-DIN Tela Flutuante 9"/10" CarPlay + Câmera de Ré',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/multimidia-1-din-tela-flutuante-carplay',
            priceRange: { min: 650, max: 1350 },
          },
          {
            id: 'fusca-mm-shp',
            title: 'Central Multimídia 1 DIN Flutuante Android Auto / CarPlay',
            store: 'Shopee Brasil',
            url: 'https://shopee.com.br/search?keyword=multimidia%201%20din%20tela%20flutuante%20carplay',
            priceRange: { min: 550, max: 1100 },
          },
          {
            id: 'fusca-mm-amz',
            title: 'Rádio 1-DIN Tela Flutuante 9" Bluetooth + Câmera de Ré',
            store: 'Amazon Brasil',
            url: 'https://www.amazon.com.br/s?k=multimidia+1+din+tela+flutuante+carplay',
            priceRange: { min: 680, max: 1450 },
          },
        ],
      },
      'fusca-blade-fusebox': {
        scrapers: [],
        marketplaces: [
          {
            id: 'fusca-fuse-ml',
            title: 'Chicote Elétrico Completo VW Fusca + Caixa Fusíveis Lâmina',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/chicote-eletrico-completo-fusca-caixa-fusivel',
            priceRange: { min: 600, max: 1450 },
          },
          {
            id: 'fusca-fuse-shp',
            title: 'Caixa de Fusíveis Lâmina 12 Vias Universal c/ LED + Relés',
            store: 'Shopee Brasil',
            url: 'https://shopee.com.br/search?keyword=caixa%20de%20fusiveis%2012%20vias%20lamina%20led',
            priceRange: { min: 75, max: 240 },
          },
        ],
      },
      'fusca-efi-programmable': {
        scrapers: [
          scrapeFt450,
          () =>
            scrapeNuvemshop({
              storeName: 'Fôlego Turbo',
              searchUrl: 'https://www.folegoturbo.com.br/search/?q=roda+fonica+fusca',
              filter: { includeAll: ['roda', 'fusca'], minPrice: 300, maxPrice: 2500 },
            }),
        ],
        marketplaces: [
          {
            id: 'fusca-efi-ml',
            title: 'Kit Injeção Eletrônica Programável Completo p/ VW Fusca',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/kit-injecao-eletronica-fusca-fueltech',
            priceRange: { min: 4600, max: 8500 },
          },
        ],
      },
      'fusca-hall-ignition': {
        scrapers: [
          () =>
            scrapeLojaIntegrada({
              storeName: 'PartsXpert',
              searchUrl: 'https://www.partsxpert.com.br/buscar?q=ignicao+eletronica+fusca',
              filter: { includeAll: ['ignicao', 'fusca', 'bosch'], minPrice: 250, maxPrice: 1200 },
            }),
          () =>
            scrapeLojaIntegrada({
              storeName: 'PartsXpert',
              searchUrl: 'https://www.partsxpert.com.br/buscar?q=ignicao+eletronica+fusca',
              filter: { includeAll: ['ignicao', 'fusca'], exclude: ['bosch'], minPrice: 250, maxPrice: 1200 },
            }),
        ],
        marketplaces: [
          {
            id: 'fusca-hall-ml',
            title: 'Kit Ignição Eletrônica Sensor Hall Fusca (Distribuidor + Módulo + Bobina MI)',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/kit-ignicao-eletronica-hall-fusca',
            priceRange: { min: 320, max: 850 },
          },
        ],
      },
      'fusca-dual-carb': {
        scrapers: [
          () =>
            scrapeLojaIntegrada({
              storeName: 'Logos Carburadores',
              searchUrl: 'https://www.logoscarburadores.com.br/buscar?q=dupla+carburacao+fusca',
              filter: { includeAll: ['dupla', 'fusca'], minPrice: 120, maxPrice: 4500 },
            }),
        ],
        marketplaces: [
          {
            id: 'fusca-dual-ml-solex',
            title: 'Kit Dupla Carburação Solex 32 PDSIT Completo p/ VW Fusca',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/kit-dupla-carburacao-fusca-solex-32',
            priceRange: { min: 1500, max: 2400 },
          },
          {
            id: 'fusca-dual-ml-weber',
            title: 'Kit Dupla Carburação Weber 40 IDF / Fajs VW Fusca Boxer',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/kit-dupla-weber-40-fusca',
            priceRange: { min: 3800, max: 6500 },
          },
        ],
      },
      'fusca-full-led-7': {
        scrapers: [
          () =>
            scrapeLojaIntegrada({
              storeName: 'Fiorellis Acessórios',
              searchUrl: 'https://www.fiorellisacessorios.com.br/buscar?q=farol+led+7+fusca',
              filter: { includeAll: ['farol', '7'], minPrice: 180, maxPrice: 900 },
            }),
        ],
        marketplaces: [
          {
            id: 'fusca-led-ml',
            title: 'Par Farol Full LED 7" Angel Eyes DRL + Seta p/ VW Fusca',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/par-farol-led-7-polegadas-fusca-drl',
            priceRange: { min: 220, max: 570 },
          },
          {
            id: 'fusca-led-shp',
            title: 'Par Farol Redondo 7 Polegadas LED Projetor VW Fusca',
            store: 'Shopee Brasil',
            url: 'https://shopee.com.br/search?keyword=par%20farol%20led%207%20polegadas%20fusca',
            priceRange: { min: 180, max: 490 },
          },
        ],
      },
      'fusca-acoustic-thermal': {
        scrapers: [scrapeTechnoise],
        marketplaces: [
          {
            id: 'fusca-aco-ml',
            title: 'Manta Acústica Butílica Technoise / Asfáltica Rolo Automotivo',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/manta-acustica-automotiva-technoise',
            priceRange: { min: 180, max: 650 },
          },
        ],
      },
    },
  },

  'ford-belina-1970-1991': {
    oem: {
      sistema_direcao: {
        scrapers: [],
        marketplaces: [
          {
            id: 'belina-oem-dir-ml',
            title: 'Caixa de Direção Mecânica Corcel II / Belina / Del Rey (TRW)',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/caixa-direcao-mecanica-corcel-belina',
            priceRange: { min: 350, max: 650 },
          },
          {
            id: 'belina-oem-dir-shp',
            title: 'Kit Pivôs, Terminais e Barras Axiais Ford Belina / Corcel II',
            store: 'Shopee Brasil',
            url: 'https://shopee.com.br/search?keyword=terminal%20direcao%20corcel%20belina',
            priceRange: { min: 150, max: 320 },
          },
        ],
      },
      sistema_eletrico_painel: {
        scrapers: [],
        marketplaces: [
          {
            id: 'belina-oem-ele-ml',
            title: 'Painel Instrumentos, Alternador & Comutador Ford Belina / Del Rey',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/painel-instrumentos-corcel-belina',
            priceRange: { min: 250, max: 950 },
          },
          {
            id: 'belina-oem-ele-shp',
            title: 'Chave de Seta & Caixa de Fusíveis Ford Corcel II / Belina',
            store: 'Shopee Brasil',
            url: 'https://shopee.com.br/search?keyword=chave%20seta%20corcel%20belina',
            priceRange: { min: 140, max: 420 },
          },
        ],
      },
      sistema_alimentacao: {
        scrapers: [
          () =>
            scrapeLojaIntegrada({
              storeName: 'Logos Carburadores',
              searchUrl: 'https://www.logoscarburadores.com.br/buscar?q=weber+460+cht',
              filter: { includeAll: ['weber', '460', 'cht'], minPrice: 350, maxPrice: 1200 },
            }),
          () =>
            scrapeLojaIntegrada({
              storeName: 'Almeida Peças Antigas',
              searchUrl: 'https://www.almeidapecasantigas.com.br/buscar?q=corcel+belina',
              filter: { includeAll: ['belina', 'radiador'], minPrice: 40, maxPrice: 500 },
            }),
        ],
        marketplaces: [
          {
            id: 'belina-oem-ali-ml',
            title: 'Carburador Weber 460 Motor CHT 1.6 Ford Belina / Corcel II',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/carburador-weber-460-cht-belina',
            priceRange: { min: 550, max: 1100 },
          },
        ],
      },
      carroceria_externa: {
        scrapers: [],
        marketplaces: [
          {
            id: 'belina-oem-car-ml',
            title: 'Faróis Retangulares, Lanternas e Borrachas Ford Belina II',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/farol-lanterna-ford-belina-ii',
            priceRange: { min: 220, max: 980 },
          },
          {
            id: 'belina-oem-car-shp',
            title: 'Kit Borrachas de Porta e Vidro Vigia Ford Belina',
            store: 'Shopee Brasil',
            url: 'https://shopee.com.br/search?keyword=borracha%20porta%20ford%20belina',
            priceRange: { min: 180, max: 620 },
          },
        ],
      },
    },
    upgrades: {
      'belina-hydraulic-steering': {
        scrapers: [],
        marketplaces: [
          {
            id: 'belina-hid-ml',
            title: 'Caixa de Direção Hidráulica ZF Del Rey / Belina / Corcel II',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/caixa-direcao-hidraulica-del-rey-belina',
            priceRange: { min: 600, max: 1250 },
          },
          {
            id: 'belina-hid-kit',
            title: 'Bomba Hidráulica + Reservatório & Mangueiras Ford Del Rey / CHT',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/bomba-direcao-hidraulica-del-rey-cht',
            priceRange: { min: 450, max: 1100 },
          },
        ],
      },
      'belina-eps-column': {
        scrapers: [],
        marketplaces: [
          {
            id: 'belina-eps-ml',
            title: 'Coluna Direção Elétrica Toyota Etios / Nissan March + Módulo PWM',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/coluna-direcao-eletrica-etios-modulo',
            priceRange: { min: 950, max: 1850 },
          },
          {
            id: 'belina-eps-shp',
            title: 'Controlador PWM Universal para Coluna de Direção Elétrica EPS',
            store: 'Shopee Brasil',
            url: 'https://shopee.com.br/search?keyword=modulo%20pwm%20direcao%20eletrica',
            priceRange: { min: 240, max: 520 },
          },
        ],
      },
      'belina-steering-refresh': {
        scrapers: [],
        marketplaces: [
          {
            id: 'belina-ref-ml',
            title: 'Kit Completo Pivôs + Terminais + Buchas Bandeja Corcel II / Belina',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/kit-suspensao-pivo-terminal-belina-corcel',
            priceRange: { min: 220, max: 480 },
          },
          {
            id: 'belina-ref-amz',
            title: 'Par de Terminais e Barras Axiais Nakata / TRW Belina',
            store: 'Amazon Brasil',
            url: 'https://www.amazon.com.br/s?k=terminal+direcao+corcel+belina',
            priceRange: { min: 140, max: 320 },
          },
        ],
      },
      'belina-alternator-90a': {
        scrapers: [],
        marketplaces: [
          {
            id: 'belina-alt-ml',
            title: 'Alternador Bosch / Valeo 90A Linha Ford CHT / VW AP Adaptável',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/alternador-90a-ford-cht-corcel-belina',
            priceRange: { min: 580, max: 1150 },
          },
          {
            id: 'belina-alt-shp',
            title: 'Alternador 90A 12V Regulador Integrado + Polia V',
            store: 'Shopee Brasil',
            url: 'https://shopee.com.br/search?keyword=alternador%2090a%20polia%20v',
            priceRange: { min: 520, max: 980 },
          },
        ],
      },
      'belina-start-stop-rfid': {
        scrapers: [],
        marketplaces: [
          {
            id: 'belina-rfid-ml',
            title: 'Kit Partida Botão Start Stop Universal 12V c/ Sensor RFID',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/kit-start-stop-rfid-12v-universal',
            priceRange: { min: 120, max: 390 },
          },
          {
            id: 'belina-rfid-shp',
            title: 'Kit Start Stop Push Button + Chave Presença RFID Automotivo',
            store: 'Shopee Brasil',
            url: 'https://shopee.com.br/search?keyword=kit%20start%20stop%20rfid%20automotivo%2012v',
            priceRange: { min: 85, max: 280 },
          },
        ],
      },
      'belina-multimedia-1din': {
        scrapers: [],
        marketplaces: [
          {
            id: 'belina-mm-ml',
            title: 'Central Multimídia 1-DIN Tela Flutuante 9" CarPlay + Câmera de Ré',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/multimidia-1-din-tela-flutuante-carplay',
            priceRange: { min: 650, max: 1350 },
          },
          {
            id: 'belina-mm-amz',
            title: 'Rádio Multimídia 1-DIN Tela Flutuante Android Auto + Câmera',
            store: 'Amazon Brasil',
            url: 'https://www.amazon.com.br/s?k=multimidia+1+din+tela+flutuante+carplay',
            priceRange: { min: 680, max: 1450 },
          },
        ],
      },
      'belina-efi-programmable': {
        scrapers: [scrapeFt450],
        marketplaces: [
          {
            id: 'belina-efi-ml',
            title: 'Corpo TBI + Kit Roda Fônica & Bomba Externa 3 Bar Motor CHT',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/kit-injecao-eletronica-cht-fueltech',
            priceRange: { min: 1400, max: 3500 },
          },
          {
            id: 'belina-efi-shp',
            title: 'Bomba Combustível Externa 3 Bar + Sonda Wideband',
            store: 'Shopee Brasil',
            url: 'https://shopee.com.br/search?keyword=bomba%20combustivel%20externa%203%20bar%20inje%C3%A7%C3%A3o',
            priceRange: { min: 280, max: 950 },
          },
        ],
      },
      'belina-hall-ignition': {
        scrapers: [],
        marketplaces: [
          {
            id: 'belina-hall-ml',
            title: 'Distribuidor Ignição Eletrônica Hall Motor Ford CHT + Bobina MI',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/distribuidor-ignicao-eletronica-cht-hall',
            priceRange: { min: 380, max: 850 },
          },
          {
            id: 'belina-hall-shp',
            title: 'Módulo Ignição Eletrônica 6/7 Pinos Bosch + Bobina 2 Pinos',
            store: 'Shopee Brasil',
            url: 'https://shopee.com.br/search?keyword=modulo%20ignicao%20eletronica%20bobina%20mi',
            priceRange: { min: 210, max: 490 },
          },
        ],
      },
      'belina-weber-460-rebuild': {
        scrapers: [
          () =>
            scrapeLojaIntegrada({
              storeName: 'Logos Carburadores',
              searchUrl: 'https://www.logoscarburadores.com.br/buscar?q=weber+460+cht',
              filter: { includeAll: ['weber', '460', 'cht'], minPrice: 350, maxPrice: 1200 },
            }),
        ],
        marketplaces: [
          {
            id: 'belina-web-ml',
            title: 'Carburador Weber 460 Novo (Mecar) / Recondicionado CHT 1.6',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/carburador-weber-460-cht-novo',
            priceRange: { min: 550, max: 1100 },
          },
        ],
      },
      'belina-led-headlights': {
        scrapers: [],
        marketplaces: [
          {
            id: 'belina-led-ml',
            title: 'Par Faróis Arteb / Cibié Lente Vidro + Lâmpadas LED H4 Belina II',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/farol-belina-ii-del-rey-lampada-led-h4',
            priceRange: { min: 280, max: 680 },
          },
          {
            id: 'belina-led-shp',
            title: 'Kit Farol H4 LED Projetor Mini + Relé Duplo 12V',
            store: 'Shopee Brasil',
            url: 'https://shopee.com.br/search?keyword=lampada%20h4%20mini%20projetor%20led',
            priceRange: { min: 140, max: 350 },
          },
        ],
      },
      'belina-acoustic-thermal': {
        scrapers: [scrapeTechnoise],
        marketplaces: [
          {
            id: 'belina-aco-ml',
            title: 'Manta Acústica Butílica Technoise / Asfáltica p/ Assoalho Perua',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/manta-acustica-automotiva-technoise',
            priceRange: { min: 220, max: 750 },
          },
        ],
      },
    },
  },

  'gm-chevette-1973-1993': {
    oem: {
      sistema_direcao: {
        scrapers: [],
        marketplaces: [
          {
            id: 'chevette-oem-dir-ml',
            title: 'Caixa de Direção Mecânica GM Chevette / Marajó (TRW / Indisa)',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/caixa-direcao-chevette-trw',
            priceRange: { min: 350, max: 850 },
          },
          {
            id: 'chevette-oem-dir-shp',
            title: 'Kit Terminais de Direção & Pivôs Suspensão GM Chevette',
            store: 'Shopee Brasil',
            url: 'https://shopee.com.br/search?keyword=terminal%20direcao%20pivo%20chevette',
            priceRange: { min: 140, max: 350 },
          },
        ],
      },
      sistema_eletrico_painel: {
        scrapers: [
          () =>
            scrapeLojaIntegrada({
              storeName: 'PartsXpert',
              searchUrl: 'https://www.partsxpert.com.br/buscar?q=chevette',
              filter: { includeAll: ['chevette'], minPrice: 30, maxPrice: 600 },
            }),
        ],
        marketplaces: [
          {
            id: 'chevette-oem-ele-ml',
            title: 'Painel Instrumentos, Alternador & Chicote Elétrico GM Chevette',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/painel-instrumentos-chevette-completo',
            priceRange: { min: 280, max: 1100 },
          },
        ],
      },
      sistema_alimentacao: {
        scrapers: [
          () =>
            scrapeLojaIntegrada({
              storeName: 'Logos Carburadores',
              searchUrl: 'https://www.logoscarburadores.com.br/buscar?q=carburador+2e+chevette',
              filter: { includeAll: ['chevette', '2e'], exclude: ['filtro'], minPrice: 300, maxPrice: 1400 },
            }),
          () =>
            scrapeNuvemshop({
              storeName: 'Fôlego Turbo',
              searchUrl: 'https://www.folegoturbo.com.br/search/?q=chevette',
              filter: { includeAll: ['chevette'], minPrice: 150, maxPrice: 1500 },
            }),
        ],
        marketplaces: [
          {
            id: 'chevette-oem-ali-ml',
            title: 'Carburador Brosol 2E / Solex Simples GM Chevette 1.4 / 1.6',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/carburador-brosol-2e-chevette',
            priceRange: { min: 450, max: 900 },
          },
        ],
      },
      carroceria_externa: {
        scrapers: [
          () =>
            scrapeLojaIntegrada({
              storeName: 'Almeida Peças Antigas',
              searchUrl: 'https://www.almeidapecasantigas.com.br/buscar?q=chevette',
              filter: { includeAll: ['chevette'], minPrice: 80, maxPrice: 1200 },
            }),
        ],
        marketplaces: [
          {
            id: 'chevette-oem-car-ml',
            title: 'Faróis, Grade Dianteira & Kit Borrachas GM Chevette',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/grade-farol-borracha-chevette',
            priceRange: { min: 240, max: 1100 },
          },
        ],
      },
    },
    upgrades: {
      'chevette-eps-column': {
        scrapers: [],
        marketplaces: [
          {
            id: 'chevette-eps-ml',
            title: 'Kit Coluna de Direção Elétrica Adaptada p/ GM Chevette (Etios/March)',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/kit-direcao-eletrica-chevette',
            priceRange: { min: 1350, max: 2400 },
          },
          {
            id: 'chevette-eps-shp',
            title: 'Coluna Elétrica Toyota Etios + Módulo Controlador PWM',
            store: 'Shopee Brasil',
            url: 'https://shopee.com.br/search?keyword=coluna%20direcao%20eletrica%20etios',
            priceRange: { min: 800, max: 1550 },
          },
        ],
      },
      'chevette-front-disc-upgrade': {
        scrapers: [],
        marketplaces: [
          {
            id: 'chevette-freio-ml',
            title: 'Kit Freio a Disco Ventilado Dianteiro Chevette (Pinças + Discos Monza/Vectra)',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/kit-freio-disco-ventilado-chevette',
            priceRange: { min: 650, max: 1450 },
          },
          {
            id: 'chevette-freio-shp',
            title: 'Par Discos Ventilados 256mm + Pastilhas Cerâmica GM',
            store: 'Shopee Brasil',
            url: 'https://shopee.com.br/search?keyword=disco%20freio%20ventilado%20monza%20256mm',
            priceRange: { min: 290, max: 620 },
          },
        ],
      },
      'chevette-angle-pu-kit': {
        scrapers: [],
        marketplaces: [
          {
            id: 'chevette-pu-ml',
            title: 'Kit Buchas Poliuretano (PU) Suspensão + Barra Panhard Regulável Chevette',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/kit-buchas-pu-panhard-chevette',
            priceRange: { min: 420, max: 1200 },
          },
          {
            id: 'chevette-pu-shp',
            title: 'Kit Ângulo Drift / Braços Reguláveis GM Chevette',
            store: 'Shopee Brasil',
            url: 'https://shopee.com.br/search?keyword=buchas%20pu%20chevette%20suspensao',
            priceRange: { min: 320, max: 980 },
          },
        ],
      },
      'chevette-alternator-90a': {
        scrapers: [],
        marketplaces: [
          {
            id: 'chevette-alt-ml',
            title: 'Alternador Moderno 90A / 120A GM Vectra / Corsa Adaptado p/ Chevette',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/alternador-90a-120a-chevette-gm',
            priceRange: { min: 550, max: 1100 },
          },
          {
            id: 'chevette-alt-shp',
            title: 'Alternador Bosch 90A GM Polia V + Suporte Tensor',
            store: 'Shopee Brasil',
            url: 'https://shopee.com.br/search?keyword=alternador%2090a%20gm%20chevette',
            priceRange: { min: 480, max: 950 },
          },
        ],
      },
      'chevette-blade-fusebox': {
        scrapers: [],
        marketplaces: [
          {
            id: 'chevette-fuse-ml',
            title: 'Chicote Elétrico Completo + Caixa Fusíveis Lâmina GM Chevette',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/chicote-eletrico-completo-chevette',
            priceRange: { min: 580, max: 1350 },
          },
          {
            id: 'chevette-fuse-shp',
            title: 'Caixa de Fusíveis Lâmina 12 Vias + Relés Auxiliares 40A',
            store: 'Shopee Brasil',
            url: 'https://shopee.com.br/search?keyword=caixa%20de%20fusiveis%2012%20vias%20lamina%20led',
            priceRange: { min: 75, max: 240 },
          },
        ],
      },
      'chevette-multimedia-1din': {
        scrapers: [],
        marketplaces: [
          {
            id: 'chevette-mm-ml',
            title: 'Multimídia 1-DIN Tela Flutuante 9" CarPlay + Câmera de Ré',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/multimidia-1-din-tela-flutuante-carplay',
            priceRange: { min: 650, max: 1350 },
          },
          {
            id: 'chevette-mm-amz',
            title: 'Central 1-DIN Tela Flutuante Android Auto + Bluetooth',
            store: 'Amazon Brasil',
            url: 'https://www.amazon.com.br/s?k=multimidia+1+din+tela+flutuante+carplay',
            priceRange: { min: 680, max: 1450 },
          },
        ],
      },
      'chevette-efi-programmable': {
        scrapers: [scrapeFt450],
        marketplaces: [
          {
            id: 'chevette-efi-ml',
            title: 'Kit Roda Fônica 60-2 + Coletor 4 Bicos Injeção GM Chevette OHC',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/kit-injecao-eletronica-chevette-roda-fonica',
            priceRange: { min: 1500, max: 3800 },
          },
          {
            id: 'chevette-efi-shp',
            title: 'Bomba Elétrica 3 Bar + Bicos Bosch + Sonda Wideband',
            store: 'Shopee Brasil',
            url: 'https://shopee.com.br/search?keyword=kit%20bomba%20combustivel%203%20bar%20bicos%20bosch',
            priceRange: { min: 450, max: 1400 },
          },
        ],
      },
      'chevette-carb-2e-ignition': {
        scrapers: [
          () =>
            scrapeLojaIntegrada({
              storeName: 'Logos Carburadores',
              searchUrl: 'https://www.logoscarburadores.com.br/buscar?q=carburador+2e+chevette',
              filter: { includeAll: ['chevette', '2e'], exclude: ['filtro'], minPrice: 300, maxPrice: 1400 },
            }),
        ],
        marketplaces: [
          {
            id: 'chevette-2e-ml',
            title: 'Carburador Brosol 2E Chevette + Bobina MI + Distribuidor Hall',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/carburador-2e-distribuidor-hall-chevette',
            priceRange: { min: 650, max: 1350 },
          },
        ],
      },
      'chevette-aluminum-radiator': {
        scrapers: [],
        marketplaces: [
          {
            id: 'chevette-rad-ml',
            title: 'Radiador de Alumínio Brasado 2/3 Colmeias GM Chevette',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/radiador-aluminio-chevette',
            priceRange: { min: 950, max: 1450 },
          },
          {
            id: 'chevette-rad-kit',
            title: 'Kit Radiador Alumínio Chevette + Defletor + Ventoinha Elétrica',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/kit-radiador-aluminio-ventoinha-chevette',
            priceRange: { min: 1650, max: 2500 },
          },
        ],
      },
      'chevette-led-headlights': {
        scrapers: [],
        marketplaces: [
          {
            id: 'chevette-led-ml',
            title: 'Par Faróis Lente Lisa / Vidro + Lâmpada LED H4 Projetor Chevette',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/farol-chevette-lampada-led-h4',
            priceRange: { min: 260, max: 650 },
          },
          {
            id: 'chevette-led-shp',
            title: 'Lâmpada LED H4 Mini Projetor 6000K + Chicote Relé Duplo',
            store: 'Shopee Brasil',
            url: 'https://shopee.com.br/search?keyword=lampada%20h4%20mini%20projetor%20led',
            priceRange: { min: 140, max: 350 },
          },
        ],
      },
      'chevette-acoustic-thermal': {
        scrapers: [scrapeTechnoise],
        marketplaces: [
          {
            id: 'chevette-aco-ml',
            title: 'Manta Acústica Butílica Technoise / Asfáltica Rolo Automotivo',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/manta-acustica-automotiva-technoise',
            priceRange: { min: 180, max: 650 },
          },
        ],
      },
    },
  },

  'gm-opala-1968-1992': {
    oem: {
      sistema_direcao: {
        scrapers: [],
        marketplaces: [
          {
            id: 'opala-oem-dir-ml',
            title: 'Caixa de Direção Hidráulica ZF / Mecânica Saginaw GM Opala',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/caixa-direcao-opala-hidraulica-zf',
            priceRange: { min: 650, max: 1850 },
          },
          {
            id: 'opala-oem-dir-shp',
            title: 'Barra Central, Pitman e Terminais Direção GM Opala / Caravan',
            store: 'Shopee Brasil',
            url: 'https://shopee.com.br/search?keyword=barra%20direcao%20terminais%20opala',
            priceRange: { min: 280, max: 790 },
          },
        ],
      },
      sistema_eletrico_painel: {
        scrapers: [
          () =>
            scrapeLojaIntegrada({
              storeName: 'Almeida Peças Antigas',
              searchUrl: 'https://www.almeidapecasantigas.com.br/buscar?q=opala',
              filter: { includeAll: ['opala', 'alternador'], minPrice: 120, maxPrice: 600 },
            }),
          () =>
            scrapeLojaIntegrada({
              storeName: 'Almeida Peças Antigas',
              searchUrl: 'https://www.almeidapecasantigas.com.br/buscar?q=opala',
              filter: { includeAll: ['opala', 'velocimetro'], minPrice: 300, maxPrice: 1600 },
            }),
        ],
        marketplaces: [
          {
            id: 'opala-oem-ele-ml',
            title: 'Painel Completo, Alternador Bosch & Chicote GM Opala / Caravan',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/painel-instrumentos-opala-comodoro',
            priceRange: { min: 450, max: 1600 },
          },
        ],
      },
      sistema_alimentacao: {
        scrapers: [
          () =>
            scrapeLojaIntegrada({
              storeName: 'Logos Carburadores',
              searchUrl: 'https://www.logoscarburadores.com.br/buscar?q=carburador+opala',
              filter: { includeAll: ['opala', 'carburador'], minPrice: 350, maxPrice: 1500 },
              limit: 2,
            }),
        ],
        marketplaces: [
          {
            id: 'opala-oem-ali-ml',
            title: 'Carburador Solex H34 / Brosol 3E / DFV 446 GM Opala 4cc e 6cc',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/carburador-opala-6cc-3e-h34',
            priceRange: { min: 590, max: 1250 },
          },
        ],
      },
      carroceria_externa: {
        scrapers: [],
        marketplaces: [
          {
            id: 'opala-oem-car-ml',
            title: 'Conjunto Óptico Cibié, Frisos e Borrachas GM Opala / Caravan',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/farol-cibie-grade-borrachas-opala',
            priceRange: { min: 350, max: 1600 },
          },
          {
            id: 'opala-oem-car-shp',
            title: 'Kit Borrachas Porta, Porta-Malas e Para-brisa GM Opala',
            store: 'Shopee Brasil',
            url: 'https://shopee.com.br/search?keyword=kit%20borrachas%20opala%20diplomata',
            priceRange: { min: 280, max: 890 },
          },
        ],
      },
    },
    upgrades: {
      'opala-hydraulic-rack': {
        scrapers: [],
        marketplaces: [
          {
            id: 'opala-rack-ml',
            title: 'Kit Conversão Direção Pinhão e Cremalheira Hidráulica GM Opala',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/kit-direcao-hidraulica-cremalheira-opala',
            priceRange: { min: 2600, max: 4200 },
          },
          {
            id: 'opala-rack-eps',
            title: 'Kit Coluna Direção Elétrica EPS Adaptada p/ GM Opala',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/kit-direcao-eletrica-opala',
            priceRange: { min: 1500, max: 2600 },
          },
        ],
      },
      'opala-zf-box-overhaul': {
        scrapers: [],
        marketplaces: [
          {
            id: 'opala-zf-ml',
            title: 'Caixa Direção Hidráulica ZF Remanufaturada + Bomba GM Opala',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/caixa-direcao-hidraulica-zf-opala',
            priceRange: { min: 850, max: 1850 },
          },
          {
            id: 'opala-zf-kit',
            title: 'Kit Reparo Vedação Caixa Direção Hidráulica ZF Opala',
            store: 'Shopee Brasil',
            url: 'https://shopee.com.br/search?keyword=kit%20reparo%20caixa%20direcao%20zf%20opala',
            priceRange: { min: 140, max: 320 },
          },
        ],
      },
      'opala-pu-suspension': {
        scrapers: [],
        marketplaces: [
          {
            id: 'opala-pu-ml',
            title: 'Kit Completo Buchas Poliuretano (PU) Agregado e Bandejas Opala',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/kit-buchas-pu-completo-opala',
            priceRange: { min: 480, max: 980 },
          },
          {
            id: 'opala-pu-shp',
            title: 'Kit Pivôs + Terminais + Buchas PU Suspensão GM Opala',
            store: 'Shopee Brasil',
            url: 'https://shopee.com.br/search?keyword=kit%20buchas%20pu%20opala%20suspensao',
            priceRange: { min: 420, max: 890 },
          },
        ],
      },
      'opala-alternator-120a': {
        scrapers: [
          () =>
            scrapeLojaIntegrada({
              storeName: 'Almeida Peças Antigas',
              searchUrl: 'https://www.almeidapecasantigas.com.br/buscar?q=opala',
              filter: { includeAll: ['opala', 'alternador'], minPrice: 120, maxPrice: 600 },
            }),
        ],
        marketplaces: [
          {
            id: 'opala-alt-ml',
            title: 'Alternador Moderno 120A Bosch / Delco Adaptável GM Opala 4cc/6cc',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/alternador-120a-opala',
            priceRange: { min: 680, max: 1350 },
          },
        ],
      },
      'opala-blade-fusebox': {
        scrapers: [],
        marketplaces: [
          {
            id: 'opala-fuse-ml',
            title: 'Chicote Elétrico Completo + Caixa Fusíveis Lâmina GM Opala',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/chicote-eletrico-completo-opala-caixa-fusivel',
            priceRange: { min: 750, max: 1650 },
          },
          {
            id: 'opala-fuse-shp',
            title: 'Caixa de Fusíveis Lâmina 12/16 Vias Universal c/ Relés',
            store: 'Shopee Brasil',
            url: 'https://shopee.com.br/search?keyword=caixa%20de%20fusiveis%2012%20vias%20lamina%20led',
            priceRange: { min: 85, max: 260 },
          },
        ],
      },
      'opala-multimedia-1din': {
        scrapers: [],
        marketplaces: [
          {
            id: 'opala-mm-ml',
            title: 'Multimídia 1-DIN Tela Flutuante 9"/10" CarPlay + Câmera de Ré',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/multimidia-1-din-tela-flutuante-carplay',
            priceRange: { min: 650, max: 1350 },
          },
          {
            id: 'opala-mm-amz',
            title: 'Rádio 1-DIN Tela Flutuante 9" Bluetooth + Câmera de Ré',
            store: 'Amazon Brasil',
            url: 'https://www.amazon.com.br/s?k=multimidia+1+din+tela+flutuante+carplay',
            priceRange: { min: 680, max: 1450 },
          },
        ],
      },
      'opala-efi-programmable': {
        scrapers: [scrapeFt450],
        marketplaces: [
          {
            id: 'opala-efi-ml',
            title: 'Kit Injeção Eletrônica Programável 6 Cilindros GM Opala 4.1 (TBI / 6 Bicos)',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/kit-injecao-eletronica-opala-6cc-fueltech',
            priceRange: { min: 5200, max: 9800 },
          },
          {
            id: 'opala-efi-fonica',
            title: 'Polia Roda Fônica 60-2 + Suporte Sensor GM Opala 6cc',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/roda-fonica-opala-6-cilindros',
            priceRange: { min: 550, max: 1200 },
          },
        ],
      },
      'opala-hei-6x2-exhaust': {
        scrapers: [
          () =>
            scrapeNuvemshop({
              storeName: 'Fôlego Turbo',
              searchUrl: 'https://www.folegoturbo.com.br/search/?q=opala',
              filter: {
                includeAll: ['opala'],
                includeAny: ['coletor', 'escape', 'hei', 'distribuidor'],
                minPrice: 120,
                maxPrice: 1800,
              },
            }),
        ],
        marketplaces: [
          {
            id: 'opala-6x2-ml',
            title: 'Coletor Escape Dimensionado 6x2 + Kit Completo GM Opala 6cc',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/coletor-dimensionado-6x2-opala',
            priceRange: { min: 390, max: 1050 },
          },
          {
            id: 'opala-hei-ml',
            title: 'Distribuidor HEI Eletrônico Bobina Acoplada Opala 6 Cilindros',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/distribuidor-hei-opala-6-cilindros',
            priceRange: { min: 500, max: 850 },
          },
        ],
      },
      'opala-aluminum-radiator': {
        scrapers: [],
        marketplaces: [
          {
            id: 'opala-rad-ml',
            title: 'Radiador de Alumínio Brasado 3 Colmeias GM Opala 4cc / 6cc',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/radiador-aluminio-opala-6cc',
            priceRange: { min: 1250, max: 2400 },
          },
          {
            id: 'opala-rad-kit',
            title: 'Kit Radiador Alumínio Opala + Defletor & Dupla Ventoinha Elétrica',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/radiador-aluminio-ventoinha-opala',
            priceRange: { min: 1850, max: 3000 },
          },
        ],
      },
      'opala-cibie-led': {
        scrapers: [],
        marketplaces: [
          {
            id: 'opala-led-ml',
            title: 'Conjunto Faróis Cibié / Arteb + Lâmpadas LED H4 c/ Relé Opala',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/farol-cibie-lampada-led-opala',
            priceRange: { min: 380, max: 950 },
          },
          {
            id: 'opala-led-shp',
            title: 'Kit Lâmpadas LED H4/H1 6000K + Chicote Relé Duplo 12V',
            store: 'Shopee Brasil',
            url: 'https://shopee.com.br/search?keyword=kit%20lampada%20led%20h4%20rele%20duplo',
            priceRange: { min: 150, max: 390 },
          },
        ],
      },
      'opala-acoustic-thermal': {
        scrapers: [scrapeTechnoise],
        marketplaces: [
          {
            id: 'opala-aco-ml',
            title: 'Manta Acústica Butílica Technoise / Asfáltica p/ Sedã Grande',
            store: 'Mercado Livre',
            url: 'https://lista.mercadolivre.com.br/manta-acustica-automotiva-technoise',
            priceRange: { min: 220, max: 780 },
          },
        ],
      },
    },
  },
};

async function collectGroup(groupSpecs, scrapedAt, prefix) {
  const output = {};

  for (const [key, spec] of Object.entries(groupSpecs)) {
    const scrapedBatches = await Promise.all(spec.scrapers.map((fn) => fn()));
    const scrapedItems = [];
    const seenUrls = new Set();

    for (const batch of scrapedBatches) {
      for (const item of batch) {
        if (seenUrls.has(item.url)) continue;
        seenUrls.add(item.url);
        scrapedItems.push({
          id: `${prefix}-${key}-live-${scrapedItems.length + 1}`,
          title: item.title,
          store: item.store,
          url: item.url,
          price: item.price,
          listingType: 'product',
          badge: 'Preço verificado',
          scrapedAt,
        });
      }
    }

    const marketplaceItems = spec.marketplaces.map((m) => ({
      ...m,
      listingType: 'marketplace',
      badge: 'Comparar ofertas',
      scrapedAt,
    }));

    output[key] = [...scrapedItems, ...marketplaceItems].slice(0, 3);
    console.log(
      `[${prefix}:${key}] ${scrapedItems.length} loja(s) + ${marketplaceItems.length} marketplace(s)`,
    );
  }

  return output;
}

async function main() {
  const scrapedAt = new Date().toISOString();
  console.log('Iniciando coleta multi-veículos (Fusca, Belina, Chevette, Opala)...', scrapedAt);

  const vehicles = {};
  for (const [vehicleId, specs] of Object.entries(VEHICLES_SPECS)) {
    console.log(`\n=== Coletando ${vehicleId} ===`);
    const oem = await collectGroup(specs.oem, scrapedAt, `${vehicleId}-oem`);
    const upgrades = await collectGroup(specs.upgrades, scrapedAt, `${vehicleId}-upg`);
    vehicles[vehicleId] = { oem, upgrades };
  }

  const payload = {
    scrapedAt,
    currency: 'BRL',
    vehicles,
  };

  await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await fs.writeFile(OUTPUT_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf-8');
  console.log(`\nCatálogo completo de preços salvo em: ${OUTPUT_PATH}`);
}

main().catch((err) => {
  console.error('Erro fatal no scraper:', err);
  process.exit(1);
});

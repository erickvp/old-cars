import fs from 'node:fs/promises';
import path from 'node:path';

const OUTPUT_PATH = path.resolve(process.cwd(), 'src/data/prices/fusca-prices.json');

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

/**
 * Adaptador para lojas brasileiras baseadas em Loja Integrada.
 */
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

/**
 * Adaptador para lojas brasileiras baseadas em Nuvemshop.
 */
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

/**
 * Adaptador para páginas diretas de produto com Schema JSON-LD (Shopify / FuelTech).
 */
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
        // Ignora bloco JSON-LD inválido e segue para o próximo
      }
    }

    // Fallback por preço explícito no HTML se JSON-LD estiver aninhado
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

const TARGET_SPECS = {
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
          id: 'oem-dir-ml',
          title: 'Caixa de Direção Mecânica VW Fusca (TRW / Nakata / Roletada)',
          store: 'Mercado Livre',
          url: 'https://lista.mercadolivre.com.br/caixa-de-direcao-fusca-trw',
          priceRange: { min: 350, max: 1300 },
        },
        {
          id: 'oem-dir-amz',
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
          id: 'oem-ele-ml',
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
            limit: 1,
          }),
      ],
      marketplaces: [
        {
          id: 'oem-ali-ml',
          title: 'Carburador Solex 30 PIC / H30 PIC Fusca 1300/1500/1600',
          store: 'Mercado Livre',
          url: 'https://lista.mercadolivre.com.br/carburador-solex-30-pic-fusca',
          priceRange: { min: 280, max: 620 },
        },
        {
          id: 'oem-ali-shp',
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
            filter: {
              includeAll: ['fusca', 'borracha', 'porta'],
              minPrice: 80,
              maxPrice: 1500,
            },
          }),
      ],
      marketplaces: [
        {
          id: 'oem-car-ml',
          title: 'Par de Assoalhos e Caixas de Ar VW Fusca (Chapa Grossa)',
          store: 'Mercado Livre',
          url: 'https://lista.mercadolivre.com.br/assoalho-caixa-ar-fusca',
          priceRange: { min: 450, max: 1800 },
        },
        {
          id: 'oem-car-shp',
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
          id: 'upg-eps-ml-kit',
          title: 'Kit Coluna de Direção Elétrica Adaptada p/ VW Fusca',
          store: 'Mercado Livre',
          url: 'https://lista.mercadolivre.com.br/kit-direcao-eletrica-fusca',
          priceRange: { min: 1450, max: 2500 },
        },
        {
          id: 'upg-eps-ml-etios',
          title: 'Coluna Direção Elétrica Toyota Etios / Nissan March (Doadora)',
          store: 'Mercado Livre',
          url: 'https://lista.mercadolivre.com.br/coluna-direcao-eletrica-etios-march',
          priceRange: { min: 800, max: 1500 },
        },
        {
          id: 'upg-eps-shp-mod',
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
          id: 'upg-rack-ml',
          title: 'Kit Caixa de Direção Pinhão e Cremalheira p/ VW Fusca',
          store: 'Mercado Livre',
          url: 'https://lista.mercadolivre.com.br/kit-caixa-direcao-cremalheira-fusca',
          priceRange: { min: 2800, max: 4000 },
        },
        {
          id: 'upg-rack-shp',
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
          id: 'upg-ref-ml',
          title: 'Amortecedor de Direção Cofap 22001 + Kit Terminais Fusca',
          store: 'Mercado Livre',
          url: 'https://lista.mercadolivre.com.br/amortecedor-direcao-cofap-fusca-22001',
          priceRange: { min: 105, max: 450 },
        },
        {
          id: 'upg-ref-amz',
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
          id: 'upg-alt-ml',
          title: 'Kit Alternador 75A / 90A Completo p/ VW Fusca (c/ Torre e Cinta)',
          store: 'Mercado Livre',
          url: 'https://lista.mercadolivre.com.br/kit-alternador-fusca-90a-torre',
          priceRange: { min: 650, max: 1500 },
        },
        {
          id: 'upg-alt-shp',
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
          id: 'upg-rfid-ml',
          title: 'Kit Partida Botão Start Stop Universal 12V c/ Tag RFID',
          store: 'Mercado Livre',
          url: 'https://lista.mercadolivre.com.br/kit-start-stop-rfid-12v-universal',
          priceRange: { min: 120, max: 390 },
        },
        {
          id: 'upg-rfid-shp',
          title: 'Sistema Start Stop Botão + Chave Presença RFID 12V',
          store: 'Shopee Brasil',
          url: 'https://shopee.com.br/search?keyword=kit%20start%20stop%20rfid%20automotivo%2012v',
          priceRange: { min: 85, max: 280 },
        },
        {
          id: 'upg-rfid-amz',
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
          id: 'upg-mm-ml',
          title: 'Multimídia 1-DIN Tela Flutuante 9"/10" CarPlay + Câmera de Ré',
          store: 'Mercado Livre',
          url: 'https://lista.mercadolivre.com.br/multimidia-1-din-tela-flutuante-carplay',
          priceRange: { min: 650, max: 1350 },
        },
        {
          id: 'upg-mm-shp',
          title: 'Central Multimídia 1 DIN Flutuante Android Auto / CarPlay',
          store: 'Shopee Brasil',
          url: 'https://shopee.com.br/search?keyword=multimidia%201%20din%20tela%20flutuante%20carplay',
          priceRange: { min: 550, max: 1100 },
        },
        {
          id: 'upg-mm-amz',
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
          id: 'upg-fuse-ml',
          title: 'Chicote Elétrico Completo VW Fusca + Caixa Fusíveis Lâmina',
          store: 'Mercado Livre',
          url: 'https://lista.mercadolivre.com.br/chicote-eletrico-completo-fusca-caixa-fusivel',
          priceRange: { min: 600, max: 1450 },
        },
        {
          id: 'upg-fuse-shp',
          title: 'Caixa de Fusíveis Lâmina 12 Vias Universal c/ LED + Relés',
          store: 'Shopee Brasil',
          url: 'https://shopee.com.br/search?keyword=caixa%20de%20fusiveis%2012%20vias%20lamina%20led',
          priceRange: { min: 75, max: 240 },
        },
      ],
    },
    'fusca-efi-programmable': {
      scrapers: [
        () =>
          scrapeJsonLdProduct({
            storeName: 'FuelTech Oficial',
            productUrl: 'https://www.fueltech.com.br/products/ft450-sfi',
            fallbackTitle: 'Módulo de Injeção Programável FuelTech FT450',
          }),
        () =>
          scrapeNuvemshop({
            storeName: 'Fôlego Turbo',
            searchUrl: 'https://www.folegoturbo.com.br/search/?q=roda+fonica+fusca',
            filter: { includeAll: ['roda', 'fusca'], minPrice: 300, maxPrice: 2500 },
          }),
      ],
      marketplaces: [
        {
          id: 'upg-efi-ml',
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
          id: 'upg-hall-ml',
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
          id: 'upg-dual-ml-solex',
          title: 'Kit Dupla Carburação Solex 32 PDSIT Completo p/ VW Fusca',
          store: 'Mercado Livre',
          url: 'https://lista.mercadolivre.com.br/kit-dupla-carburacao-fusca-solex-32',
          priceRange: { min: 1500, max: 2400 },
        },
        {
          id: 'upg-dual-ml-weber',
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
          id: 'upg-led-ml',
          title: 'Par Farol Full LED 7" Angel Eyes DRL + Seta p/ VW Fusca',
          store: 'Mercado Livre',
          url: 'https://lista.mercadolivre.com.br/par-farol-led-7-polegadas-fusca-drl',
          priceRange: { min: 220, max: 570 },
        },
        {
          id: 'upg-led-shp',
          title: 'Par Farol Redondo 7 Polegadas LED Projetor VW Fusca',
          store: 'Shopee Brasil',
          url: 'https://shopee.com.br/search?keyword=par%20farol%20led%207%20polegadas%20fusca',
          priceRange: { min: 180, max: 490 },
        },
      ],
    },
    'fusca-acoustic-thermal': {
      scrapers: [
        () =>
          scrapeNuvemshop({
            storeName: 'Cia do Som Automotivo',
            searchUrl: 'https://www.ciadosomautomotivo.com.br/search/?q=manta+acustica+technoise',
            filter: { includeAll: ['manta', 'technoise'], minPrice: 150, maxPrice: 600 },
            limit: 2,
          }),
      ],
      marketplaces: [
        {
          id: 'upg-aco-ml',
          title: 'Manta Acústica Butílica Technoise / Asfáltica Rolo Automotivo',
          store: 'Mercado Livre',
          url: 'https://lista.mercadolivre.com.br/manta-acustica-automotiva-technoise',
          priceRange: { min: 180, max: 650 },
        },
        {
          id: 'upg-aco-amz',
          title: 'Kit Manta Acústica Automotiva Technoise 2,2mm / 6mm',
          store: 'Amazon Brasil',
          url: 'https://www.amazon.com.br/s?k=manta+acustica+automotiva+technoise',
          priceRange: { min: 220, max: 580 },
        },
      ],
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
      `[${prefix}:${key}] ${scrapedItems.length} loja(s) raspada(s) + ${marketplaceItems.length} marketplace(s)`,
    );
  }

  return output;
}

async function main() {
  const scrapedAt = new Date().toISOString();
  console.log('Iniciando coleta de preços em lojas brasileiras...', scrapedAt);

  const oem = await collectGroup(TARGET_SPECS.oem, scrapedAt, 'oem');
  const upgrades = await collectGroup(TARGET_SPECS.upgrades, scrapedAt, 'upg');

  const payload = {
    scrapedAt,
    currency: 'BRL',
    vehicleId: 'vw-fusca-1970-1986',
    oem,
    upgrades,
  };

  await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await fs.writeFile(OUTPUT_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf-8');
  console.log(`\nArquivo salvo com sucesso: ${OUTPUT_PATH}`);
}

main().catch((err) => {
  console.error('Erro fatal no scraper:', err);
  process.exit(1);
});

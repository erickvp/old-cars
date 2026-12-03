import type { CarModel } from '../../types/car';
import {
  getOemPurchaseOptions,
  getUpgradePurchaseOptions,
} from '../prices/catalogPrices';

const CAR_ID = 'gm-opala-1968-1992';

export const opalaModel: CarModel = {
  id: CAR_ID,
  brand: 'Chevrolet',
  name: 'Opala / Caravan (4L e 6L)',
  years: '1968–1992',
  chassisCode: 'Plataforma GM V-Body / Rekord C',
  status: 'available',
  description:
    'Sedã executivo (e perua Caravan) de grande porte com motores 4 cilindros (151 2.5) e o icônico 6 cilindros em linha (250 4.1), tração traseira RWD com diferencial Braseixos/Dana 44 e enorme potencial restomod.',
  modelAsset: {
    type: 'procedural',
    nodeMap: {
      carroceria_externa: 'carroceria_externa',
      sistema_direcao: 'sistema_direcao',
      sistema_eletrico_painel: 'sistema_eletrico_painel',
      sistema_alimentacao: 'sistema_alimentacao',
    },
  },
  baseSpecs: [
    { label: 'Arquitetura', value: 'Motor dianteiro longitudinal · Tração traseira (RWD)' },
    { label: 'Entre-eixos', value: '2.667 mm' },
    { label: 'Comprimento / Largura', value: '4.740 mm × 1.760 mm' },
    { label: 'Peso em ordem de marcha', value: '~1.150–1.280 kg' },
    { label: 'Suspensão dianteira', value: 'Independente duplo A montada em agregado aparafusado' },
    { label: 'Suspensão traseira', value: 'Eixo rígido 4-link (Braseixos / Dana 44) + Panhard' },
    { label: 'Sistema elétrico OEM', value: '12V negativo à massa (Alternador 35A–65A)' },
    { label: 'Freios OEM', value: 'Disco dianteiro (ventilado nos pós-88) + tambor/disco traseiro' },
  ],
  subsystems: [
    {
      id: 'sistema_direcao',
      groupName: 'sistema_direcao',
      label: 'Direção, Agregado Dianteiro & Suspensão',
      shortLabel: 'Direção',
      category: 'Dinâmica & Dirigibilidade',
      accentColor: '#f59e0b',
      explodeOffset: [1.38, 0.24, 0.35],
      anchorPoint: [0.28, 0.50, 1.15],
      interactiveIn3D: true,
      oem: {
        partName: 'Caixa Esferas Recirculantes (Saginaw / Hidráulica ZF) + Agregado',
        oemCode: 'GM 94609412 / ZF 8052',
        summary:
          'Sistema de direção por caixa de setor e esferas recirculantes montada na longarina esquerda (mecânica Saginaw ou hidráulica ZF), acionando barra central, braço Pitman, braço auxiliar direito e 4 terminais sobre um agregado dianteiro independente.',
        specs: [
          { label: 'Tipo da caixa', value: 'Esferas recirculantes (Mecânica Saginaw ou Hidr. ZF)' },
          { label: 'Voltas batente a batente', value: '~3,5 (hidráulica) a 4,5 (mecânica)' },
          { label: 'Articulações', value: 'Braço Pitman + Braço Auxiliar + Barra Central + 4 terminais' },
          { label: 'Agregado', value: 'Subchassi dianteiro fixado por 4 coxins às longarinas' },
          { label: 'Padrão de furação', value: '5×114,3 mm (5 furos GM)' },
        ],
        purchaseOptions: getOemPurchaseOptions(CAR_ID, 'sistema_direcao'),
        criticalWearPoints: [
          {
            title: 'Folga acumulada no braço auxiliar e caixa de esferas',
            detail:
              'Múltiplas rótulas somadas à caixa de setor geram zona morta central característica que exige correção constante em rodovia.',
            severity: 'alta',
          },
          {
            title: 'Trincas na longarina esquerda (suporte da caixa)',
            detail:
              'Peso do motor 6 cilindros + pneus largos torcem a longarina onde a caixa é parafusada se os reforços estiverem fatigados.',
            severity: 'alta',
          },
          {
            title: 'Coxins do agregado e buchas de bandeja ressecados',
            detail:
              'Borrachas originais cedem, permitindo movimentação do subchassi dianteiro em frenagens fortes.',
            severity: 'media',
          },
        ],
      },
      upgrades: [
        {
          id: 'opala-hydraulic-rack',
          name: 'Conversão para Caixa Pinhão e Cremalheira Hidráulica',
          tagline: 'Eliminação de todas as rótulas antigas com precisão de sedã moderno',
          description:
            'Substitui caixa ZF/Saginaw, barra central e braço auxiliar por um conjunto pinhão e cremalheira hidráulico fixado diretamente ao agregado dianteiro com junta cardan na coluna.',
          donorParts: [
            'Kit conversão cremalheira hidráulica específico GM Opala / Caravan',
            'Coluna articulada com cruzeta dupla + reservatório e mangueiras',
          ],
          requiredAdaptations: [
            'Fixação de suportes no agregado dianteiro respeitando altura para evitar bump-steer',
            'Uso de bomba hidráulica OEM ou eletro-hidráulica',
            'Geometria completa pós-instalação',
          ],
          cost: {
            partsMin: 2600,
            partsMax: 4200,
            laborMin: 1100,
            laborMax: 1800,
            currency: 'BRL',
          },
          difficulty: 'Alto',
          benefits: [
            'Direção milimétrica em linha reta acima de 120 km/h',
            'Reduz peso e complexidade de 6 articulações para apenas 2 barras axiais',
            'Acaba com o desgaste crônico do braço auxiliar',
          ],
          purchaseOptions: getUpgradePurchaseOptions(CAR_ID, 'opala-hydraulic-rack'),
        },
        {
          id: 'opala-zf-box-overhaul',
          name: 'Instalação / Retífica Completa Direção Hidráulica ZF Original',
          tagline: 'Conforto hidráulico clássico mantendo arquitetura original de fábrica',
          description:
            'Para Opalas ainda com direção mecânica ou caixa hidráulica com vazamento/folga: revisão completa da caixa ZF + bomba hidráulica original + barra central e Pitman novos.',
          donorParts: [
            'Caixa hidráulica ZF reindustrializada + bomba ZF original Opala',
            'Kit reparo retentores ZF + braço auxiliar rolamentado',
          ],
          requiredAdaptations: [
            'Instalação de reforço metálico na longarina esquerda (indispensável no 6cc)',
            'Troca das mangueiras prensadas de alta pressão e óleo ATF Dexron',
          ],
          cost: {
            partsMin: 950,
            partsMax: 1950,
            laborMin: 600,
            laborMax: 1050,
            currency: 'BRL',
          },
          difficulty: 'Médio',
          benefits: [
            'Mantém originalidade valorizada em modelos Diplomata e Comodoro',
            'Braço auxiliar rolamentado reduz significativamente a folga central',
            'Assistência suave para manobrar os 1.250 kg do sedã',
          ],
          purchaseOptions: getUpgradePurchaseOptions(CAR_ID, 'opala-zf-box-overhaul'),
        },
        {
          id: 'opala-pu-suspension',
          name: 'Kit Completo Buchas Poliuretano (Agregado + Bandejas + 4-Link)',
          tagline: 'Estabilidade firme para segurar o torque do 6 cilindros 4.1',
          description:
            'Substitui coxins moles do agregado dianteiro, buchas das 4 bandejas e tirantes traseiros por poliuretano (PU), evitando que a traseira torça sob aceleração.',
          donorParts: [
            'Kit completo de buchas em poliuretano (PU) para Opala / Caravan',
            'Jogo de pivôs + 4 terminais de direção reforçados',
          ],
          requiredAdaptations: [
            'Desmontagem do agregado dianteiro e prensagem das buchas novas',
            'Alinhamento de cambagem/cáster com calços nas bandejas superiores',
          ],
          cost: {
            partsMin: 480,
            partsMax: 980,
            laborMin: 650,
            laborMax: 1150,
            currency: 'BRL',
          },
          difficulty: 'Médio',
          benefits: [
            'Elimina flutuação da dianteira em ondulações de rodovia',
            'Transfere o torque do 6cc ao asfalto sem torcer tirantes traseiros',
            'Longa vida útil mesmo em carros preparados',
          ],
          purchaseOptions: getUpgradePurchaseOptions(CAR_ID, 'opala-pu-suspension'),
        },
      ],
    },
    {
      id: 'sistema_eletrico_painel',
      groupName: 'sistema_eletrico_painel',
      label: 'Sistema Elétrico, Painel & Cabine',
      shortLabel: 'Elétrica / Painel',
      category: 'Arquitetura Elétrica & Cabine',
      accentColor: '#a855f7',
      explodeOffset: [0, 1.40, -0.10],
      anchorPoint: [0, 0.90, 0.44],
      interactiveIn3D: true,
      oem: {
        partName: 'Alternador 35A–65A, Painel Completo & Chicote Executivo GM',
        oemCode: 'GM 94632362 / Bosch 45A–65A',
        summary:
          'Sistema 12V com bateria dianteira direita, alternador de baixa capacidade nos anos 70/80, painel amplo com relógio/conta-giros (SS/Comodoro/Diplomata) e múltiplos consumidores elétricos (vidros, travas, ar-condicionado nos Diplomata).',
        specs: [
          { label: 'Gerador OEM', value: 'Alternador Bosch/Wapsa 35A–45A (65A c/ A/C pós-85)' },
          { label: 'Bateria OEM', value: '12V 55Ah–60Ah (cofre dianteiro)' },
          { label: 'Instrumentação', value: 'Painel 3 ou 6 mostradores (veloc., RPM, óleo, volt., temp.)' },
          { label: 'Comutação', value: 'Chave de coluna + caixa de fusíveis esquerda' },
        ],
        purchaseOptions: getOemPurchaseOptions(CAR_ID, 'sistema_eletrico_painel'),
        criticalWearPoints: [
          {
            title: 'Queda de tensão em vidros elétricos e ar-condicionado',
            detail:
              'Alternadores antigos abaixo de 65A e fiação envelhecida fazem os vidros subirem devagar e descarregam a bateria no trânsito.',
            severity: 'alta',
          },
          {
            title: 'Partida pesada a quente no 6 cilindros',
            detail:
              'Calor do coletor de escape próximo ao motor de arranque somado a queda de tensão na linha 50 dificulta religar o motor quente.',
            severity: 'alta',
          },
          {
            title: 'Mau contato na caixa de fusíveis e soquetes do painel',
            detail:
              'Oxidação gera falhas intermitentes em iluminação, limpador e manômetro/lâmpada de óleo.',
            severity: 'media',
          },
        ],
      },
      upgrades: [
        {
          id: 'opala-alternator-120a',
          name: 'Alternador Moderno 120A + Relé Auxiliar de Partida',
          tagline: 'Energia de sobra para dupla ventoinha, ar-condicionado e injeção 6cc',
          description:
            'Substitui o antigo alternador por unidade moderna Bosch/Delco de 120A e adiciona relé auxiliar 70A direto no solenoide do motor de arranque.',
          donorParts: [
            'Alternador 120A moderno (Omega / Vectra / S10 adaptável c/ polia V)',
            'Suporte reforçado + relé auxiliar 70A para partida a quente + cabos 16 mm²',
          ],
          requiredAdaptations: [
            'Alinhamento de polia no suporte lateral do bloco 4cc/6cc',
            'Reforço do cabo B+ até bateria e aterramento duplo no motor',
          ],
          cost: {
            partsMin: 680,
            partsMax: 1350,
            laborMin: 300,
            laborMax: 550,
            currency: 'BRL',
          },
          difficulty: 'Médio',
          benefits: [
            'Partida forte mesmo com o cofre do 6 cilindros escaldante',
            'Suporta dupla ventoinha elétrica de alta vazão + A/C ligado parado',
            'Estabiliza leitura de tensão para módulos eletrônicos',
          ],
          purchaseOptions: getUpgradePurchaseOptions(CAR_ID, 'opala-alternator-120a'),
        },
        {
          id: 'opala-blade-fusebox',
          name: 'Chicote Elétrico Completo + Central Lâmina c/ Relés',
          tagline: 'Confiabilidade elétrica padrão moderno para sedãs completos',
          description:
            'Refaz a fiação principal substituindo a caixa antiga por central de fusíveis lâmina (12–16 vias) com barramento de relés para faróis, ventoinha, bomba e acessórios.',
          donorParts: [
            'Chicote elétrico completo GM Opala ou central universal 16 vias c/ relés',
            'Conectores selados no cofre do motor',
          ],
          requiredAdaptations: [
            'Desmontagem parcial do tabelier para substituição limpa dos ramos internos',
            'Separação de circuitos críticos (farol alto/baixo, A/C, pós-chave)',
          ],
          cost: {
            partsMin: 750,
            partsMax: 1600,
            laborMin: 800,
            laborMax: 1450,
            currency: 'BRL',
          },
          difficulty: 'Alto',
          benefits: [
            'Elimina gambiarras acumuladas ao longo de décadas',
            'Proteção segura contra curtos e sobrecarga de acessórios',
            'Manutenção simples com fusíveis lâmina padronizados',
          ],
          purchaseOptions: getUpgradePurchaseOptions(CAR_ID, 'opala-blade-fusebox'),
        },
        {
          id: 'opala-multimedia-1din',
          name: 'Multimídia 1-DIN Tela Flutuante + Câmera de Ré',
          tagline: 'Conforto de viagem moderno sem modificar o painel clássico',
          description:
            'Instala central 1-DIN com tela flutuante de 9" no alojamento original de rádio do Opala, entregando CarPlay/Android Auto e câmera de ré essencial nos 4,74 m.',
          donorParts: [
            'Central 1-DIN tela flutuante 9"/10" + câmera de ré embutida',
            'Chicote ISO protegido + módulo Bluetooth/áudio',
          ],
          requiredAdaptations: [
            'Uso de suporte 1-DIN sem corte na moldura original do painel',
            'Passagem do cabo de vídeo até o para-choque/placa traseira',
          ],
          cost: {
            partsMin: 650,
            partsMax: 1450,
            laborMin: 280,
            laborMax: 480,
            currency: 'BRL',
          },
          difficulty: 'Baixo',
          benefits: [
            'Estacionamento seguro da carroceria longa com câmera traseira',
            'GPS integrado mantendo estética de época ao desligar/remover',
          ],
          purchaseOptions: getUpgradePurchaseOptions(CAR_ID, 'opala-multimedia-1din'),
        },
      ],
    },
    {
      id: 'sistema_alimentacao',
      groupName: 'sistema_alimentacao',
      label: 'Motor 6 Cilindros 250 / 4L 151 & Escape 6×2',
      shortLabel: 'Motor / Alimentação',
      category: 'Powertrain & Admissão',
      accentColor: '#f43f5e',
      explodeOffset: [0, 0.48, 1.62],
      anchorPoint: [0, 0.60, 1.40],
      interactiveIn3D: true,
      oem: {
        partName: 'Motor GM 250 4.1 6 Cilindros (ou 151 2.5) + Carburador DFV/3E',
        oemCode: 'GM 250-S / Brosol 3E / DFV 446',
        summary:
          'Clássico motor ferro fundido longitudinal de comando lateral por engrenagens (sem correia dentada), com torque elevado em baixa rotação, carburação DFV 446 / Solex H34 / Brosol 3E e tração traseira por cardan ao diferencial Braseixos ou Dana 44.',
        specs: [
          { label: 'Arquitetura', value: '6 cilindros em linha, OHV 12V (4.093 cm³)' },
          { label: 'Alternativa 4L', value: '4 cilindros em linha, OHV 8V (2.474 cm³)' },
          { label: 'Potência OEM (6cc)', value: '121 cv a 171 cv (250-S bruto)' },
          { label: 'Carburação OEM', value: 'Solex H34 / DFV 446 / Brosol 3E (pós-88)' },
          { label: 'Transmissão RWD', value: 'Manual 4/5m (Clark/Getrag) + cardan + diferencial' },
        ],
        purchaseOptions: getOemPurchaseOptions(CAR_ID, 'sistema_alimentacao'),
        criticalWearPoints: [
          {
            title: 'Superaquecimento do 5º e 6º cilindros no trânsito',
            detail:
              'Bloco longo em ferro fundido exige radiador limpo, bomba d’água saudável e defletor na hélice para não ferver no calor.',
            severity: 'alta',
          },
          {
            title: 'Empenamento e excesso no carburador DFV 446 / H34',
            detail:
              'Dificulta partida a frio, encharca velas e eleva o consumo urbano para abaixo de 3,5 km/L.',
            severity: 'alta',
          },
          {
            title: 'Engrenagem de fibra do comando de válvulas (nos antigos)',
            detail:
              'Engrenagem de celeron pode quebrar dentes por idade; substituição por alumínio ou aço é preventiva recomendada.',
            severity: 'media',
          },
        ],
      },
      upgrades: [
        {
          id: 'opala-efi-programmable',
          name: 'Injeção Eletrônica Programável 6 Cilindros (FuelTech + Roda Fônica)',
          tagline: 'Suavidade absoluta, economia real e torque instantâneo em qualquer rotação',
          description:
            'Substitui o carburador por TBI ou coletor multiponto de 6 bicos (Omega 4.1 / custom) gerenciado por FuelTech FT450/FT550, roda fônica 60-2, bobina de 6 saídas e sonda wideband.',
          donorParts: [
            'ECU FuelTech FT450 (ou FT550) + chicote longo 6 cilindros',
            'Polia c/ roda fônica 60-2 GM 6cc + corpo TBI / coletor Omega 4.1 6 bicos',
            'Bomba elétrica externa 3 bar + 6 bicos Bosch + sonda wideband',
          ],
          requiredAdaptations: [
            'Instalação de roda fônica e sensor indutivo/Hall na polia do virabrequim',
            'Retorno de combustível ao tanque e linha R9/inox',
            'Alternador moderno >= 90A e acerto em dinamômetro/rua',
          ],
          cost: {
            partsMin: 5200,
            partsMax: 9800,
            laborMin: 2200,
            laborMax: 3800,
            currency: 'BRL',
          },
          difficulty: 'Alto',
          benefits: [
            'Acaba com cheiro de combustível cru e engasgos a frio',
            'Melhora o consumo em até 25–30% no uso rodoviário',
            'Controle eletrônico de marcha lenta e proteções de motor',
          ],
          purchaseOptions: getUpgradePurchaseOptions(CAR_ID, 'opala-efi-programmable'),
        },
        {
          id: 'opala-hei-6x2-exhaust',
          name: 'Coletor Dimensionado 6×2 + Distribuidor HEI 6 Cilindros',
          tagline: 'O clássico som sinfônico do 6-em-linha com faísca de alta energia',
          description:
            'Substitui o coletor de escape restritivo de ferro fundido por coletor tubular dimensionado 6×2 ("aranha") aliado ao distribuidor HEI com bobina embutida de 50.000V+.',
          donorParts: [
            'Coletor dimensionado 6×2 aço carbono/inox + escapamento duplo GM Opala',
            'Distribuidor eletrônico HEI completo Opala 6cc (bobina acoplada)',
          ],
          requiredAdaptations: [
            'Alimentação direta pós-chave 12V sem resistor para o distribuidor HEI',
            'Cabos de vela silicone 8 mm terminais macho + enquadramento estroboscópico',
            'Junta de admissão/escape reforçada e isolamento térmico próximo ao arranque',
          ],
          cost: {
            partsMin: 950,
            partsMax: 1900,
            laborMin: 450,
            laborMax: 850,
            currency: 'BRL',
          },
          difficulty: 'Médio',
          benefits: [
            'Respiração muito mais livre em médias/altas rotações e ronco icônico',
            'Partida rápida e queima limpa eliminando platinado/bobina externa',
            'Estética clássica americana no cofre do motor',
          ],
          purchaseOptions: getUpgradePurchaseOptions(CAR_ID, 'opala-hei-6x2-exhaust'),
        },
        {
          id: 'opala-aluminum-radiator',
          name: 'Radiador Alumínio 3 Colmeias + Dupla Ventoinha Elétrica',
          tagline: 'Arrefecimento definitivo para o 6 cilindros em trânsito pesado',
          description:
            'Troca o radiador antigo por unidade em alumínio brasado de 3 colmeias com defletor fechado e duas ventoinhas elétricas controladas por cebolão/ECU.',
          donorParts: [
            'Radiador alumínio brasado 3 vias específico GM Opala 6cc',
            'Defletor em alumínio + dupla ventoinha elétrica + relés 40A',
          ],
          requiredAdaptations: [
            'Remoção da hélice mecânica fixa e instalação de relés individuais por estágio',
            'Uso de válvula termostática calibrada e aditivo orgânico etilenoglicol',
          ],
          cost: {
            partsMin: 1250,
            partsMax: 2950,
            laborMin: 400,
            laborMax: 700,
            currency: 'BRL',
          },
          difficulty: 'Médio',
          benefits: [
            'Mantém temperatura travada em 90 °C mesmo com A/C ligado no verão',
            'Libera potência e reduz ruído aerodinâmico da hélice no capô',
          ],
          purchaseOptions: getUpgradePurchaseOptions(CAR_ID, 'opala-aluminum-radiator'),
        },
      ],
    },
    {
      id: 'carroceria_externa',
      groupName: 'carroceria_externa',
      label: 'Carroceria V-Body, Iluminação & Conforto',
      shortLabel: 'Carroceria',
      category: 'Estrutura & Conforto',
      accentColor: '#38bdf8',
      explodeOffset: [0, 0.14, 0],
      anchorPoint: [0, 0.76, 0],
      interactiveIn3D: false,
      oem: {
        partName: 'Monobloco Sedã / Cupê / Perua Plataforma V-Body',
        oemCode: 'GM 94600100 / Opala 68–92',
        summary:
          'Monobloco amplo com longarinas dianteiras aparafusadas ao agregado, capô comprido clássico, linha de cintura marcada ("garrafa de Coca-Cola" nos 75–79 ou retilínea nos 80–92) e faróis redondos duplos ou retangulares Cibié.',
        specs: [
          { label: 'Construção', value: 'Monobloco grande porte RWD c/ subchassi dianteiro' },
          { label: 'Conjunto óptico', value: '4 faróis redondos (75–79) ou retangulares H4 (80–92)' },
          { label: 'Porta-malas', value: '~420 L (sedã) / ~760 L (Caravan)' },
        ],
        purchaseOptions: getOemPurchaseOptions(CAR_ID, 'carroceria_externa'),
        criticalWearPoints: [
          {
            title: 'Corrosão nas caixas de ar, pés de coluna e caixa de estepe',
            detail:
              'Infiltrações pelas borrachas dos vidros dianteiro/traseiro acumulam água nos cantos inferiores.',
            severity: 'alta',
          },
          {
            title: 'Fadiga estrutural na longarina esquerda (modelos 6cc)',
            detail:
              'Torque elevado + peso do conjunto dianteiro exige inspeção periódica de trincas.',
            severity: 'alta',
          },
        ],
      },
      upgrades: [
        {
          id: 'opala-cibie-led',
          name: 'Faróis Cibié/Arteb Novos + Lâmpadas LED H4/H1 c/ Relés',
          tagline: 'Segurança noturna rodoviária preservando lentes de vidro clássicas',
          description:
            'Substitui refletores escurecidos por conjuntos ópticos novos com lâmpadas LED de corte nítido e chicote com relé duplo.',
          donorParts: [
            'Conjunto de faróis Cibié/Arteb novos + kits LED H4/H1 6000K',
            'Chicote com relés duplos 40A',
          ],
          requiredAdaptations: [
            'Alinhamento preciso em parede e vedação traseira das coifas',
          ],
          cost: {
            partsMin: 380,
            partsMax: 950,
            laborMin: 180,
            laborMax: 320,
            currency: 'BRL',
          },
          difficulty: 'Baixo',
          benefits: [
            'Alcance rodoviário compatível com o desempenho do 6 cilindros',
            'Visual original preservado sem faróis de acrílico genéricos',
          ],
          purchaseOptions: getUpgradePurchaseOptions(CAR_ID, 'opala-cibie-led'),
        },
        {
          id: 'opala-acoustic-thermal',
          name: 'Isolamento Termoacústico Executivo (Manta Butílica + Feltro)',
          tagline: 'Refinamento acústico digno de sedã grande moderno',
          description:
            'Revestimento completo com manta butílica aluminizada nas 4 portas, assoalho amplo, túnel do cardan e parede corta-fogo, bloqueando calor do 6cc e ressonância do escape 6×2.',
          donorParts: [
            'Manta acústica butílica Technoise 2,2 mm + espuma termoacústica 6 mm',
          ],
          requiredAdaptations: [
            'Remoção completa de bancos e carpete + tratamento anticorrosivo do assoalho',
          ],
          cost: {
            partsMin: 720,
            partsMax: 1350,
            laborMin: 600,
            laborMax: 1100,
            currency: 'BRL',
          },
          difficulty: 'Médio',
          benefits: [
            'Permite ouvir o ronco do 6cc de forma encorpada sem fadiga auditiva',
            'Reduz calor na região dos pedais e túnel central',
          ],
          purchaseOptions: getUpgradePurchaseOptions(CAR_ID, 'opala-acoustic-thermal'),
        },
      ],
    },
  ],
};

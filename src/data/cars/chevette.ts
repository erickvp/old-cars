import type { CarModel } from '../../types/car';
import {
  getOemPurchaseOptions,
  getUpgradePurchaseOptions,
} from '../prices/catalogPrices';

const CAR_ID = 'gm-chevette-1973-1993';

export const chevetteModel: CarModel = {
  id: CAR_ID,
  brand: 'Chevrolet',
  name: 'Chevette (1.4 / 1.6 OHC)',
  years: '1973–1993',
  chassisCode: 'Plataforma GM T-Car (RWD)',
  status: 'available',
  description:
    'Cupê/sedã leve de tração traseira (RWD) com distribuição equilibrada de peso, direção por pinhão e cremalheira e enorme facilidade para upgrades de freio, suspensão, injeção programável e drift/trackday.',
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
    { label: 'Entre-eixos', value: '2.395 mm' },
    { label: 'Comprimento / Largura', value: '4.130 mm × 1.570 mm' },
    { label: 'Peso em ordem de marcha', value: '~870–930 kg' },
    { label: 'Suspensão dianteira', value: 'Duplo A (braços triangulares) c/ molas helicoidais' },
    { label: 'Suspensão traseira', value: 'Eixo rígido no tubo de torque + barra Panhard' },
    { label: 'Sistema elétrico OEM', value: '12V negativo à massa (Alternador 35A–45A)' },
    { label: 'Freios OEM', value: 'Disco sólido 238 mm dianteiro + tambor traseiro' },
  ],
  subsystems: [
    {
      id: 'sistema_direcao',
      groupName: 'sistema_direcao',
      label: 'Direção, Freios Dianteiros & Suspensão Duplo A',
      shortLabel: 'Direção',
      category: 'Dinâmica & Dirigibilidade',
      accentColor: '#f59e0b',
      explodeOffset: [1.28, 0.22, 0.28],
      anchorPoint: [0.24, 0.48, 0.96],
      interactiveIn3D: true,
      oem: {
        partName: 'Caixa Pinhão e Cremalheira Mecânica + Suspensão Duplo A',
        oemCode: 'GM 94613432 / TRW',
        summary:
          'Conjunto de direção mecânica precisa por pinhão e cremalheira montado no agregado dianteiro (não saiu com direção hidráulica de fábrica), combinado com suspensão duplo A e freios dianteiros a disco sólido sem ventilação.',
        specs: [
          { label: 'Tipo da caixa', value: 'Pinhão e cremalheira puramente mecânica' },
          { label: 'Voltas batente a batente', value: '~3,7 voltas' },
          { label: 'Suspensão dianteira', value: 'Braços triangulares sobrepostos (Duplo A)' },
          { label: 'Freio dianteiro OEM', value: 'Disco sólido simples (pinça fixa/flutuante)' },
          { label: 'Padrão de furação', value: '4×100 mm (cubo GM)' },
        ],
        purchaseOptions: getOemPurchaseOptions(CAR_ID, 'sistema_direcao'),
        criticalWearPoints: [
          {
            title: 'Folga na bucha do lado direito da cremalheira',
            detail:
              'Desgaste da bucha interna de nylon gera batida seca e folga perceptível no volante ao passar em buracos.',
            severity: 'alta',
          },
          {
            title: 'Fadiga (fading) rápida nos discos sólidos dianteiros',
            detail:
              'Em descidas de serra ou uso esportivo, o disco sólido superaquece rapidamente e empena.',
            severity: 'alta',
          },
          {
            title: 'Buchas do agregado dianteiro e barra Panhard traseira',
            detail:
              'Borrachas rasgadas deixam o eixo traseiro deslocar lateralmente em curvas fortes.',
            severity: 'media',
          },
        ],
      },
      upgrades: [
        {
          id: 'chevette-eps-column',
          name: 'Conversão para Coluna de Direção Elétrica (EPS)',
          tagline: 'Manobras leves mantendo a precisão direta da cremalheira mecânica',
          description:
            'Adiciona coluna EPS (Toyota Etios ou Nissan March) sob o painel com módulo PWM ajustável, preservando a resposta direta da cremalheira do Chevette sem bombas hidráulicas.',
          donorParts: [
            'Coluna de direção elétrica Toyota Etios / Nissan March',
            'Módulo controlador PWM com ajuste de sensibilidade',
          ],
          requiredAdaptations: [
            'Usinagem de luva estriada unindo a coluna EPS ao eixo inferior GM',
            'Suporte soldado/aparafusado sob o painel + chicote 6 mm² com fusível 50A',
          ],
          cost: {
            partsMin: 1100,
            partsMax: 1850,
            laborMin: 700,
            laborMax: 1200,
            currency: 'BRL',
          },
          difficulty: 'Alto',
          benefits: [
            'Direção levíssima em manobras com pneus largos (195/205)',
            'Possibilidade de endurecer o volante na estrada ou pista',
            'Cofre limpo sem reservatório ou mangueiras hidráulicas',
          ],
          purchaseOptions: getUpgradePurchaseOptions(CAR_ID, 'chevette-eps-column'),
        },
        {
          id: 'chevette-front-disc-upgrade',
          name: 'Upgrade Freio Dianteiro para Disco Ventilado (Monza / Vectra)',
          tagline: 'Capacidade térmica muito superior mantendo furação 4×100',
          description:
            'Substitui o conjunto sólido original por discos ventilados de 256 mm e pinças maiores da linha GM moderna, eliminando o superaquecimento em frenagens repetidas.',
          donorParts: [
            'Discos ventilados 256 mm + pinças de freio GM Monza/Kadett/Vectra 4×100',
            'Pastilhas de cerâmica ou linha performance + flexíveis aeroquip',
          ],
          requiredAdaptations: [
            'Flange adaptadora na manga de eixo do Chevette (ou uso de rodas aro 14"+)',
            'Verificação do cilindro mestre / hidrovácuo e sangria completa DOT 4',
          ],
          cost: {
            partsMin: 650,
            partsMax: 1450,
            laborMin: 350,
            laborMax: 650,
            currency: 'BRL',
          },
          difficulty: 'Médio',
          benefits: [
            'Redução drástica de fading em pista e descidas de serra',
            'Pedal mais progressivo e modulável',
            'Indispensável em Chevettes turbo ou com swap de motor',
          ],
          purchaseOptions: getUpgradePurchaseOptions(CAR_ID, 'chevette-front-disc-upgrade'),
        },
        {
          id: 'chevette-angle-pu-kit',
          name: 'Kit Buchas Poliuretano (PU) + Barra Panhard Regulável',
          tagline: 'Chassi firme e traseira centrada para uso esportivo ou rua firme',
          description:
            'Substitui todas as buchas de borracha moles por poliuretano de alta dureza e adiciona barra Panhard traseira com regulagem por rosca para centralizar o eixo.',
          donorParts: [
            'Jogo completo de buchas PU (bandejas dianteiras + tirantes traseiros)',
            'Barra Panhard traseira regulável com uniball ou buchas PU',
          ],
          requiredAdaptations: [
            'Prensagem e lubrificação com graxa de silicone nos pinos das buchas PU',
            'Regulagem da barra Panhard com o carro na altura final de rodagem',
          ],
          cost: {
            partsMin: 420,
            partsMax: 1150,
            laborMin: 400,
            laborMax: 750,
            currency: 'BRL',
          },
          difficulty: 'Médio',
          benefits: [
            'Resposta imediata nas mudanças de direção',
            'Alinhamento traseiro centralizado mesmo com molas mais baixas',
            'Maior durabilidade frente a óleo e calor',
          ],
          purchaseOptions: getUpgradePurchaseOptions(CAR_ID, 'chevette-angle-pu-kit'),
        },
      ],
    },
    {
      id: 'sistema_eletrico_painel',
      groupName: 'sistema_eletrico_painel',
      label: 'Sistema Elétrico, Painel & Chicote',
      shortLabel: 'Elétrica / Painel',
      category: 'Arquitetura Elétrica & Cabine',
      accentColor: '#a855f7',
      explodeOffset: [0, 1.32, -0.10],
      anchorPoint: [0, 0.84, 0.40],
      interactiveIn3D: true,
      oem: {
        partName: 'Alternador 35A–45A, Painel VDO/Wapsa & Caixa Fusíveis Antiga',
        oemCode: 'GM 94621850 / Bosch 35A',
        summary:
          'Arquitetura elétrica 12V simples com alternador de baixa amperagem, painel de fácil leitura (versões S/SL/DL com ou sem conta-giros) e caixa de fusíveis antiga sob o painel sujeita a mau contato.',
        specs: [
          { label: 'Gerador OEM', value: 'Alternador 12V 35A–45A (55A nos modelos pós-87)' },
          { label: 'Bateria OEM', value: '12V 45Ah (cofre dianteiro direito)' },
          { label: 'Painel', value: 'Velocímetro até 180 km/h + marcador temp./combustível' },
          { label: 'Fusíveis', value: 'Caixa torpedo/lâmina primária sob painel esquerdo' },
        ],
        purchaseOptions: getOemPurchaseOptions(CAR_ID, 'sistema_eletrico_painel'),
        criticalWearPoints: [
          {
            title: 'Chicote dianteiro ressecado próximo ao coletor de escape',
            detail:
              'Calor do coletor no lado direito resseca a capa dos fios do alternador e motor de arranque.',
            severity: 'alta',
          },
          {
            title: 'Alternador insuficiente para ventoinha elétrica e bomba de injeção',
            detail:
              'Conversões para ventoinha elétrica e som moderno exigem alternador acima de 75A–90A.',
            severity: 'alta',
          },
          {
            title: 'Cabo de velocímetro quebradiço e falhas de aterramento',
            detail:
              'Aterramento deficiente entre bloco e chassi gera oscilação nos ponteiros e partida pesada.',
            severity: 'media',
          },
        ],
      },
      upgrades: [
        {
          id: 'chevette-alternator-90a',
          name: 'Alternador Moderno 90A / 120A (Linha GM Corsa / Vectra)',
          tagline: 'Alta geração já em marcha lenta para suportar ventoinha, EFI e EPS',
          description:
            'Adapta alternador moderno da família GM (Corsa/Astra/Vectra) com regulador eletrônico integrado e suporte tensionador alinhado à polia em V ou Poly-V.',
          donorParts: [
            'Alternador Bosch / Valeo 90A–120A GM',
            'Cabo positivo 10 mm² e cabo terra reforçado bloco-chassi',
          ],
          requiredAdaptations: [
            'Troca ou adaptação da polia V caso mantenha polia original do Chevette',
            'Bucha espaçadora no suporte inferior e esticador superior alinhado',
          ],
          cost: {
            partsMin: 550,
            partsMax: 1100,
            laborMin: 280,
            laborMax: 480,
            currency: 'BRL',
          },
          difficulty: 'Médio',
          benefits: [
            'Tensão firme em 14,2V mesmo com ventoinha, faróis e bomba elétrica ligados',
            'Peça fácil de encontrar em qualquer autopeças do Brasil',
            'Essencial antes de instalar direção elétrica ou FuelTech',
          ],
          purchaseOptions: getUpgradePurchaseOptions(CAR_ID, 'chevette-alternator-90a'),
        },
        {
          id: 'chevette-blade-fusebox',
          name: 'Chicote Elétrico Novo + Caixa de Fusíveis Lâmina c/ Relés',
          tagline: 'Segurança elétrica total eliminando emendas e quedas de tensão',
          description:
            'Renova o chicote principal com cabos antichama e central moderna de fusíveis lâmina (ATO) com relés auxiliares dedicados para faróis, partida e ventoinha.',
          donorParts: [
            'Chicote elétrico completo para Chevette ou módulo 12/16 vias lâmina LED',
            'Kit de relés 40A (partida, farol alto/baixo, ventoinha)',
          ],
          requiredAdaptations: [
            'Remoção de alarmes antigos e emendas improvisadas sob o painel',
            'Crimpagem com terminais isolados e malha de proteção térmica no cofre',
          ],
          cost: {
            partsMin: 580,
            partsMax: 1250,
            laborMin: 650,
            laborMax: 1200,
            currency: 'BRL',
          },
          difficulty: 'Médio',
          benefits: [
            'Elimina risco de curto-circuito em chicote envelhecido',
            'Diagnóstico instantâneo por LED indicador de fusível queimado',
            'Melhora visível no brilho dos faróis e força do motor de arranque',
          ],
          purchaseOptions: getUpgradePurchaseOptions(CAR_ID, 'chevette-blade-fusebox'),
        },
        {
          id: 'chevette-multimedia-1din',
          name: 'Multimídia 1-DIN Tela Flutuante + Câmera de Ré',
          tagline: 'Navegação e conectividade moderna no console original 1-DIN',
          description:
            'Central 1-DIN com tela flutuante giratória para CarPlay/Android Auto sem necessidade de cortar o console central do Chevette.',
          donorParts: [
            'Multimídia 1-DIN tela flutuante 9" + câmera de ré borboleta',
            'Chicote ISO dedicado c/ fusível de proteção',
          ],
          requiredAdaptations: [
            'Fixação da gaveta 1-DIN no console original e passagem do cabo RCA até a traseira',
            'Conexão do sinal da câmera ao interruptor de marcha à ré no câmbio',
          ],
          cost: {
            partsMin: 650,
            partsMax: 1450,
            laborMin: 250,
            laborMax: 450,
            currency: 'BRL',
          },
          difficulty: 'Baixo',
          benefits: [
            'Preserva o console original sem recortes irreversíveis',
            'Telemetria via app / GPS em viagens ou eventos',
            'Estacionamento seguro com câmera de ré',
          ],
          purchaseOptions: getUpgradePurchaseOptions(CAR_ID, 'chevette-multimedia-1din'),
        },
      ],
    },
    {
      id: 'sistema_alimentacao',
      groupName: 'sistema_alimentacao',
      label: 'Motor OHC, Arrefecimento & Tração Traseira',
      shortLabel: 'Motor / Alimentação',
      category: 'Powertrain & Admissão',
      accentColor: '#f43f5e',
      explodeOffset: [0, 0.45, 1.48],
      anchorPoint: [0, 0.56, 1.28],
      interactiveIn3D: true,
      oem: {
        partName: 'Motor GM 1.4/1.6 OHC + Carburador Simples/2E + Cardan RWD',
        oemCode: 'GM 94635412 / Brosol 2E',
        summary:
          'Motor 4 cilindros em linha com comando de válvulas no cabeçote acionado por correia dentada (OHC), acoplado a câmbio longitudinal de 4 ou 5 marchas, eixo cardan dentro de tubo de torque e diferencial traseiro rígido.',
        specs: [
          { label: 'Arquitetura', value: '4 cilindros em linha OHC 8V (correia dentada)' },
          { label: 'Cilindrada', value: '1.398 cm³ (1.4) / 1.599 cm³ (1.6 / 1.6S)' },
          { label: 'Potência OEM', value: '68 cv (1.4) a 82 cv (1.6S álcool)' },
          { label: 'Carburação', value: 'Solex simples / Brosol 2E7 (modelos pós-88)' },
          { label: 'Transmissão', value: 'Manual 4/5 marchas + cardan + diferencial traseiro' },
        ],
        purchaseOptions: getOemPurchaseOptions(CAR_ID, 'sistema_alimentacao'),
        criticalWearPoints: [
          {
            title: 'Superaquecimento por radiador colmatado e hélice viscosa/fixa',
            detail:
              'Cabeçote em alumínio do OHC empena facilmente se o radiador entupir ou a junta queimar.',
            severity: 'alta',
          },
          {
            title: 'Coxim do tubo de torque ("pescoço" do diferencial)',
            detail:
              'Borracha estourada causa trancos fortes nas arrancadas e vibração no cardan em alta velocidade.',
            severity: 'alta',
          },
          {
            title: 'Correia dentada e retentor do comando',
            detail:
              'Vazamento de óleo no retentor frontal contamina a correia dentada e reduz sua vida útil.',
            severity: 'media',
          },
        ],
      },
      upgrades: [
        {
          id: 'chevette-efi-programmable',
          name: 'Injeção Eletrônica Programável (FuelTech + Roda Fônica)',
          tagline: 'Base definitiva para aspirado forte ou futuro projeto turbo RWD',
          description:
            'Converte o Chevette para injeção programável com FuelTech FT450, roda fônica 60-2, corpo TBI ou coletor multiponto 4 bicos e sonda wideband.',
          donorParts: [
            'ECU FuelTech FT450 + chicote completo',
            'Polia c/ roda fônica 60-2 para motor OHC + corpo TBI / coletor multiponto',
            'Bomba elétrica externa 3 bar + 4 bicos Bosch + sonda wideband',
          ],
          requiredAdaptations: [
            'Instalação da roda fônica e sensor de rotação na dianteira do motor OHC',
            'Linha de combustível pressurizada com retorno ao tanque e catch-tank opcional',
            'Uso obrigatório de alternador >= 75A',
          ],
          cost: {
            partsMin: 4800,
            partsMax: 8400,
            laborMin: 1800,
            laborMax: 3200,
            currency: 'BRL',
          },
          difficulty: 'Alto',
          benefits: [
            'Pronto para receber turbo no futuro apenas trocando mapa e bicos',
            'Partida instantânea e marcha lenta lisa mesmo com comando bravo',
            'Proteções de corte de giro e alerta de temperatura no display',
          ],
          purchaseOptions: getUpgradePurchaseOptions(CAR_ID, 'chevette-efi-programmable'),
        },
        {
          id: 'chevette-carb-2e-ignition',
          name: 'Carburador Brosol 2E + Ignição Hall c/ Bobina MI',
          tagline: 'Combo clássico de resposta rápida, simplicidade e confiabilidade urbana',
          description:
            'Padroniza os modelos antigos com o carburador duplo progressivo Brosol 2E (dos Chevettes 1.6S/DL) aliado ao distribuidor Hall eletrônico com bobina plástica MI.',
          donorParts: [
            'Carburador Brosol 2E7 calibrado para Chevette 1.6',
            'Distribuidor sensor Hall + módulo 7 pinos + bobina VW MI 2 pinos',
          ],
          requiredAdaptations: [
            'Flange adaptadora caso o coletor original seja de base simples',
            'Ajuste do cabo do acelerador, retorno de combustível e ponto estroboscópico',
          ],
          cost: {
            partsMin: 750,
            partsMax: 1450,
            laborMin: 350,
            laborMax: 650,
            currency: 'BRL',
          },
          difficulty: 'Médio',
          benefits: [
            'Ganho perceptível de torque e fôlego em 2º estágio',
            'Manutenção simples e barata em qualquer região',
            'Elimina definitivamente problemas de platinado',
          ],
          purchaseOptions: getUpgradePurchaseOptions(CAR_ID, 'chevette-carb-2e-ignition'),
        },
        {
          id: 'chevette-aluminum-radiator',
          name: 'Radiador de Alumínio Brasado + Ventoinha Elétrica',
          tagline: 'Segurança térmica total contra superaquecimento em trânsito ou pista',
          description:
            'Substitui o radiador antigo de latão/cobre e a hélice mecânica fixa por radiador em alumínio brasado de 2–3 colmeias com defletor e eletroventilador acionado por cebolão.',
          donorParts: [
            'Radiador de alumínio brasado específico GM Chevette (2 ou 3 vias)',
            'Eletroventilador slim alta vazão + defletor em alumínio + relé 40A',
          ],
          requiredAdaptations: [
            'Remoção da hélice original na bomba d’água (reduz arrasto no motor)',
            'Ligação do cebolão térmico (87°/92 °C) comandando relé protegido por fusível 30A',
          ],
          cost: {
            partsMin: 1100,
            partsMax: 2450,
            laborMin: 350,
            laborMax: 650,
            currency: 'BRL',
          },
          difficulty: 'Médio',
          benefits: [
            'Temperatura estabilizada mesmo parado em trânsito intenso',
            'Libera ~2–3 cv antes consumidos pela hélice mecânica',
            'Visual limpo de competição no cofre dianteiro',
          ],
          purchaseOptions: getUpgradePurchaseOptions(CAR_ID, 'chevette-aluminum-radiator'),
        },
      ],
    },
    {
      id: 'carroceria_externa',
      groupName: 'carroceria_externa',
      label: 'Carroceria T-Car, Iluminação & Conforto',
      shortLabel: 'Carroceria',
      category: 'Estrutura & Conforto',
      accentColor: '#38bdf8',
      explodeOffset: [0, 0.14, 0],
      anchorPoint: [0, 0.72, 0],
      interactiveIn3D: false,
      oem: {
        partName: 'Monobloco Cupê/Sedã 2 Portas Plataforma T-Car',
        oemCode: 'GM 94610010 / Chevette 73–93',
        summary:
          'Carroceria leve 3-volumes em aço estampado com capô longo dianteiro, linhas retilíneas clássicas da linha 83–93 (ou frente bicuda 73–82) e faróis retangulares H4.',
        specs: [
          { label: 'Construção', value: 'Monobloco compacto RWD 2 portas' },
          { label: 'Conjunto óptico', value: 'Faróis retangulares H4 (pós-83) ou redondos (73–82)' },
          { label: 'Túnel central', value: 'Estreito abrigando trambulador e tubo de torque' },
        ],
        purchaseOptions: getOemPurchaseOptions(CAR_ID, 'carroceria_externa'),
        criticalWearPoints: [
          {
            title: 'Corrosão na bandeja da bateria e caixas de ar',
            detail:
              'Vazamento ácido da bateria perfura o cofre direito e escorre para o assoalho do passageiro.',
            severity: 'alta',
          },
          {
            title: 'Trincas na longarina próxima à caixa de direção',
            detail:
              'Uso severo ou pancadas dianteiras causam fadiga na fixação do agregado.',
            severity: 'media',
          },
        ],
      },
      upgrades: [
        {
          id: 'chevette-led-headlights',
          name: 'Faróis Lente Lisa / Vidro + Mini Projetores LED H4',
          tagline: 'Iluminação noturna precisa mantendo frente clássica alinhada',
          description:
            'Renova os blocos ópticos e aplica projetores LED H4 com corte perfeito de facho, alimentados via relé duplo para máxima luminosidade.',
          donorParts: [
            'Par de faróis novos para Chevette + lâmpadas H4 Mini Projetor LED',
            'Chicote relé duplo H4 12V',
          ],
          requiredAdaptations: [
            'Alinhamento de altura dos parafusos reguladores e vedação das coifas',
          ],
          cost: {
            partsMin: 280,
            partsMax: 650,
            laborMin: 150,
            laborMax: 280,
            currency: 'BRL',
          },
          difficulty: 'Baixo',
          benefits: [
            'Melhora radical de visibilidade à noite sem ofuscar',
            'Menor carga térmica e elétrica nos conectores',
          ],
          purchaseOptions: getUpgradePurchaseOptions(CAR_ID, 'chevette-led-headlights'),
        },
        {
          id: 'chevette-acoustic-thermal',
          name: 'Isolamento Termoacústico (Manta Butílica + Túnel)',
          tagline: 'Redução de calor vindo do escape e silêncio na cabine',
          description:
            'Aplicação de manta butílica aluminizada nas portas, assoalhos e túnel central (onde corre o escapamento), transformando o conforto acústico.',
          donorParts: [
            'Manta acústica butílica Technoise 2,2 mm + espuma termoacústica 6 mm',
          ],
          requiredAdaptations: [
            'Desmontagem de carpete e forros de porta + limpeza anticorrosiva prévia',
          ],
          cost: {
            partsMin: 550,
            partsMax: 1050,
            laborMin: 450,
            laborMax: 850,
            currency: 'BRL',
          },
          difficulty: 'Médio',
          benefits: [
            'Portas com fechamento firme sem som de lata',
            'Menos calor transmitido pelo túnel do cardan',
          ],
          purchaseOptions: getUpgradePurchaseOptions(CAR_ID, 'chevette-acoustic-thermal'),
        },
      ],
    },
  ],
};

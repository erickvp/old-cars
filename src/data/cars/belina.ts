import type { CarModel } from '../../types/car';
import {
  getOemPurchaseOptions,
  getUpgradePurchaseOptions,
} from '../prices/catalogPrices';

const CAR_ID = 'ford-belina-1970-1991';

export const belinaModel: CarModel = {
  id: CAR_ID,
  brand: 'Ford',
  name: 'Belina / Corcel (I e II)',
  years: '1970–1991',
  chassisCode: 'Plataforma CHT / Renault 12 (BR)',
  status: 'available',
  description:
    'Perua nacional clássica com motor longitudinal dianteiro (CHT 1.6 / AP 1.8 na fase final), tração dianteira (FWD) e suspensão robusta de longo curso, excelente para projetos restomod familiares e de viagem.',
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
    { label: 'Arquitetura', value: 'Motor dianteiro longitudinal · Tração dianteira (FWD)' },
    { label: 'Entre-eixos', value: '2.440 mm' },
    { label: 'Comprimento / Largura', value: '4.420 mm × 1.620 mm' },
    { label: 'Peso em ordem de marcha', value: '~990–1.050 kg' },
    { label: 'Suspensão dianteira', value: 'Independente braços triangulares + molas helicoidais' },
    { label: 'Suspensão traseira', value: 'Eixo rígido com braços tensores e molas helicoidais' },
    { label: 'Sistema elétrico OEM', value: '12V negativo à massa (Alternador 35A–45A)' },
    { label: 'Freios OEM', value: 'Disco sólido dianteiro + tambor traseiro' },
  ],
  subsystems: [
    {
      id: 'sistema_direcao',
      groupName: 'sistema_direcao',
      label: 'Sistema de Direção & Suspensão Dianteira',
      shortLabel: 'Direção',
      category: 'Dinâmica & Dirigibilidade',
      accentColor: '#f59e0b',
      explodeOffset: [1.28, 0.22, 0.30],
      anchorPoint: [0.24, 0.50, 0.96],
      interactiveIn3D: true,
      oem: {
        partName: 'Caixa Pinhão e Cremalheira Mecânica + Bandejas Triangulares',
        oemCode: 'FORD BD8M.3200-A / TRW',
        summary:
          'Direção pinhão e cremalheira montada atrás do conjunto motor-câmbio sobre o quadro dianteiro, ligada às mangas de eixo por barras axiais longas. Suspensão independente robusta, mas pesada em manobras devido ao peso do motor sobre o eixo trativo.',
        specs: [
          { label: 'Tipo da caixa', value: 'Pinhão e cremalheira mecânica (hidráulica opcional Del Rey)' },
          { label: 'Voltas batente a batente', value: '~3,6 voltas' },
          { label: 'Barras', value: 'Axiais internas + terminais esféricos externos' },
          { label: 'Geometria dianteira', value: 'Bandejas superior/inferior c/ pivôs parafusados' },
          { label: 'Estabilização', value: 'Barra estabilizadora dianteira 18–20 mm' },
          { label: 'Freios dianteiros', value: 'Disco sólido 228 mm (pinça flutuante)' },
        ],
        purchaseOptions: getOemPurchaseOptions(CAR_ID, 'sistema_direcao'),
        criticalWearPoints: [
          {
            title: 'Folga nas buchas da cremalheira e coifas rasgadas',
            detail:
              'Entrada de água pela coifa oxida a cremalheira dentada e gera folga seca em pisos irregulares.',
            severity: 'alta',
          },
          {
            title: 'Desgaste nos pivôs e buchas das bandejas',
            detail:
              'Peso frontal da tração dianteira acelera o desgaste das buchas de borracha, alterando cáster e causando puxada na frenagem.',
            severity: 'alta',
          },
          {
            title: 'Coxim de fixação da caixa no corta-fogo',
            detail:
              'Borrachas moles deixam a caixa inteira deslocar lateralmente ao esterçar parado.',
            severity: 'media',
          },
        ],
      },
      upgrades: [
        {
          id: 'belina-hydraulic-steering',
          name: 'Conversão para Direção Hidráulica OEM (Conjunto Del Rey)',
          tagline: 'Instalação plug-and-play usando arquitetura original Ford da mesma plataforma',
          description:
            'Adota a caixa pinhão e cremalheira hidráulica ZF original do Ford Del Rey / Belina Scala, preservando ângulos de Ackerman e geometria de fábrica sem adaptações estruturais arriscadas.',
          donorParts: [
            'Caixa de direção hidráulica ZF (Ford Del Rey / Belina Scala / Pampa)',
            'Bomba hidráulica + suporte de bloco para motor CHT/AP + reservatório',
            'Polia dupla de virabrequim/bomba d’água + mangueiras de pressão',
          ],
          requiredAdaptations: [
            'Substituição da junta/acoplamento inferior da coluna para o pinhão ZF',
            'Fixação do suporte da bomba hidráulica na lateral do bloco CHT',
            'Alinhamento completo de convergência e verificação de pressão da linha',
          ],
          cost: {
            partsMin: 1100,
            partsMax: 2100,
            laborMin: 600,
            laborMax: 1100,
            currency: 'BRL',
          },
          difficulty: 'Médio',
          benefits: [
            'Conforto de direção hidráulica original de época',
            'Zero interferência com cárter ou barras axiais por ser da mesma plataforma',
            'Valoriza versões completas estilo Ghia / Scala',
          ],
          purchaseOptions: getUpgradePurchaseOptions(CAR_ID, 'belina-hydraulic-steering'),
        },
        {
          id: 'belina-eps-column',
          name: 'Conversão para Coluna de Direção Elétrica (EPS)',
          tagline: 'Assistência limpa sem correias, óleo ou vazamentos hidráulicos no cofre',
          description:
            'Adapta coluna elétrica moderna sob o painel da Belina com módulo controlador PWM, mantendo a caixa mecânica original seca e livre de bombas hidráulicas no motor CHT.',
          donorParts: [
            'Coluna EPS Toyota Etios ou Nissan March/Tiida',
            'Módulo controlador PWM ajustável para assistência progressiva',
          ],
          requiredAdaptations: [
            'Flange usinada acoplando o volante Ford à árvore da coluna EPS',
            'Suporte reforçado fixado na travessa superior sob o painel',
            'Chicote 6 mm² direto com relé pós-chave e fusível 50A',
          ],
          cost: {
            partsMin: 1050,
            partsMax: 1850,
            laborMin: 750,
            laborMax: 1300,
            currency: 'BRL',
          },
          difficulty: 'Alto',
          benefits: [
            'Não rouba potência do motor CHT 1.6',
            'Manobras leves sem risco de vazamentos em mangueiras hidráulicas',
            'Peso da direção ajustável via potenciômetro',
          ],
          purchaseOptions: getUpgradePurchaseOptions(CAR_ID, 'belina-eps-column'),
        },
        {
          id: 'belina-steering-refresh',
          name: 'Kit Revisão Dianteira Completa (Pivôs + Axiais + Buchas)',
          tagline: 'Restauração da precisão e silêncio da suspensão independente Ford',
          description:
            'Substituição integral de braços axiais, terminais, pivôs de bandeja e buchas de barra estabilizadora para eliminar batidas secas e imprecisão direcional.',
          donorParts: [
            'Kit barras axiais e terminais Nakata / TRW para Corcel II / Belina',
            '4 pivôs de suspensão + jogo de buchas de bandeja e estabilizadora',
          ],
          requiredAdaptations: [
            'Prensagem hidráulica das buchas novas nas bandejas originais',
            'Substituição das coifas da caixa e engraxamento das extremidades',
            'Alinhamento computadorizado pós-montagem',
          ],
          cost: {
            partsMin: 260,
            partsMax: 520,
            laborMin: 350,
            laborMax: 600,
            currency: 'BRL',
          },
          difficulty: 'Baixo',
          benefits: [
            'Elimina folgas e ruídos metálicos em lombadas',
            'Reduz desgaste irregular dos pneus dianteiros',
            'Excelente custo-benefício preventivo',
          ],
          purchaseOptions: getUpgradePurchaseOptions(CAR_ID, 'belina-steering-refresh'),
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
      explodeOffset: [0, 1.32, -0.10],
      anchorPoint: [0, 0.86, 0.42],
      interactiveIn3D: true,
      oem: {
        partName: 'Alternador 35A–45A, Quadro de Instrumentos & Chicote Ford Clássico',
        oemCode: 'FORD BD8M.10300 / 84EU-10849',
        summary:
          'Sistema 12V dianteiro com bateria no cofre, alternador original de baixa corrente (35A–45A), painel retangular com velocímetro e marcadores integrados e caixa de fusíveis antiga propensa a aquecimento com faróis ou ar-condicionado.',
        specs: [
          { label: 'Gerador OEM', value: 'Alternador Bosch / Arno 12V 35A a 45A' },
          { label: 'Bateria OEM', value: '12V 45Ah–50Ah (cofre dianteiro esquerdo)' },
          { label: 'Instrumentação', value: 'Cluster horizontal c/ velocímetro, temp. e nível' },
          { label: 'Ventilação radiador', value: 'Ventoinha elétrica c/ cebolão (Corcel II/Belina II)' },
          { label: 'Comutação', value: 'Chave de seta multifunção na coluna + comutador' },
        ],
        purchaseOptions: getOemPurchaseOptions(CAR_ID, 'sistema_eletrico_painel'),
        criticalWearPoints: [
          {
            title: 'Queda de tensão ao acionar ventoinha e faróis juntos',
            detail:
              'Alternador de 35A–45A não sustenta carga completa à noite em trânsito lento, causando oscilação de brilho e descarga da bateria.',
            severity: 'alta',
          },
          {
            title: 'Aquecimento na chave de luz e conectores do painel',
            detail:
              'Ausência de relés nos circuitos de farol e ventilação interna derrete os contatos plásticos com o tempo.',
            severity: 'alta',
          },
          {
            title: 'Malha impressa do quadro de instrumentos oxidada',
            detail:
              'Trilhas flexíveis atrás do painel falham no marcador de temperatura e iluminação interna.',
            severity: 'media',
          },
        ],
      },
      upgrades: [
        {
          id: 'belina-alternator-90a',
          name: 'Upgrade para Alternador Moderno 90A',
          tagline: 'Reserva elétrica confortável para ventoinha, som, LEDs e EPS',
          description:
            'Substitui o alternador original de 35A–45A por unidade Bosch/Valeo 90A com regulador moderno, mantendo tensão estável acima de 14V em marcha lenta.',
          donorParts: [
            'Alternador Bosch / Valeo 90A (VW AP / Ford CHT Escort com polia V)',
            'Correia em V nova e cabo positivo 10 mm² até bateria 60Ah',
          ],
          requiredAdaptations: [
            'Ajuste de espaçadores no suporte do bloco CHT para alinhamento perfeito da polia',
            'Reforço do cabo de carga (B+) e malha de aterramento motor-carroceria',
          ],
          cost: {
            partsMin: 580,
            partsMax: 1150,
            laborMin: 280,
            laborMax: 500,
            currency: 'BRL',
          },
          difficulty: 'Médio',
          benefits: [
            'Dobra a capacidade elétrica disponível no veículo',
            'Evita queda de rotação quando a ventoinha do radiador arma',
            'Base segura para ar-condicionado elétrico ou direção EPS',
          ],
          purchaseOptions: getUpgradePurchaseOptions(CAR_ID, 'belina-alternator-90a'),
        },
        {
          id: 'belina-start-stop-rfid',
          name: 'Kit Partida Botão Start/Stop RFID + Relés de Proteção',
          tagline: 'Ignição por presença aliviando comutador e protegendo circuito de partida',
          description:
            'Instala módulo Start/Stop com transponder RFID e relés 40A dedicados, eliminando problemas de chave gasta e adicionando bloqueio antifurto discreto.',
          donorParts: [
            'Kit Start/Stop Push Button 12V com módulo RFID e tags',
            'Relés auxiliares 40A + fusíveis de proteção',
          ],
          requiredAdaptations: [
            'Desativação da trava mecânica do miolo original na coluna',
            'Sensor de pedal de freio e instalação oculta da antena RFID',
          ],
          cost: {
            partsMin: 140,
            partsMax: 420,
            laborMin: 350,
            laborMax: 600,
            currency: 'BRL',
          },
          difficulty: 'Médio',
          benefits: [
            'Fim das falhas no comutador de partida antigo',
            'Bloqueio imobilizador adicional muito útil em peruas clássicas',
            'Preserva estética do painel se instalado em suporte discreto',
          ],
          purchaseOptions: getUpgradePurchaseOptions(CAR_ID, 'belina-start-stop-rfid'),
        },
        {
          id: 'belina-multimedia-1din',
          name: 'Multimídia 1-DIN Tela Flutuante + Câmera de Ré',
          tagline: 'CarPlay / Android Auto no slot 1-DIN original sem cortar console',
          description:
            'Aproveita o recorte 1-DIN original do console/painel da Belina com tela flutuante de 9" e câmera de ré integrada para manobras na perua longa.',
          donorParts: [
            'Central multimídia 1-DIN tela flutuante 9" (CarPlay / Android Auto)',
            'Câmera de ré borboleta fixada próxima à luz de placa traseira',
          ],
          requiredAdaptations: [
            'Chicote ISO com alimentação pós-chave protegida por fusível',
            'Passagem do cabo RCA de vídeo pela soleira esquerda até a tampa traseira',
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
            'Encaixe direto no vão 1-DIN sem recortar o painel original',
            'Facilita muito estacionar os 4,42 m da carroceria perua',
            'GPS e áudio moderno para viagens rodoviárias',
          ],
          purchaseOptions: getUpgradePurchaseOptions(CAR_ID, 'belina-multimedia-1din'),
        },
      ],
    },
    {
      id: 'sistema_alimentacao',
      groupName: 'sistema_alimentacao',
      label: 'Motor CHT Longitudinal & Alimentação',
      shortLabel: 'Motor / Alimentação',
      category: 'Powertrain & Admissão',
      accentColor: '#f43f5e',
      explodeOffset: [0, 0.45, 1.48],
      anchorPoint: [0, 0.56, 1.32],
      interactiveIn3D: true,
      oem: {
        partName: 'Motor Ford CHT 1.6 (ou 1.4) + Carburador Weber 460',
        oemCode: 'FORD 84AU.9510 / Weber 460',
        summary:
          'Motor 4 cilindros em linha refrigerado a água montado longitudinalmente à frente do eixo dianteiro, equipado com comando lateral por varetas (CHT), carburador de corpo duplo progressivo Weber 460 e câmbio de 4 ou 5 marchas acoplado em linha.',
        specs: [
          { label: 'Arquitetura', value: '4 cilindros em linha, OHV 8V (CHT 1.6)' },
          { label: 'Potência OEM', value: '73 cv (gasolina) a 80 cv (álcool / Fórmula)' },
          { label: 'Carburador', value: 'Weber 460 corpo duplo progressivo' },
          { label: 'Arrefecimento', value: 'Água pressurizada c/ radiador e reservatório' },
          { label: 'Transmissão', value: 'Manual 5 marchas integrada ao diferencial dianteiro' },
        ],
        purchaseOptions: getOemPurchaseOptions(CAR_ID, 'sistema_alimentacao'),
        criticalWearPoints: [
          {
            title: 'Empenamento da base e falha no 2º estágio do Weber 460',
            detail:
              'Entrada falsa de ar na base de baquelite e diafragma do 2º estágio ressecado prejudicam retomadas e marcha lenta.',
            severity: 'alta',
          },
          {
            title: 'Corrosão no sistema de arrefecimento sem aditivo',
            detail:
              'Uso de água pura oxida selos do bloco, bomba d’água e reservatório de expansão, gerando superaquecimento.',
            severity: 'alta',
          },
          {
            title: 'Vazamento na junta do cárter e retentores dos semi-eixos',
            detail:
              'Ressecamento das vedações do conjunto transaxle suja o cofre e reduz nível de óleo do câmbio.',
            severity: 'media',
          },
        ],
      },
      upgrades: [
        {
          id: 'belina-efi-programmable',
          name: 'Injeção Eletrônica Programável (ECU + TBI + Roda Fônica)',
          tagline: 'Partida perfeita no álcool/gasolina e economia para viagens longas',
          description:
            'Substitui o carburador Weber 460 por corpo de borboleta injetado controlado por FuelTech FT450, com roda fônica na polia do CHT, bomba externa de 3 bar e sonda wideband.',
          donorParts: [
            'ECU FuelTech FT450 + chicote automotivo',
            'Corpo TBI adaptado padrão Weber 460 / coletor monoponto ou multiponto',
            'Bomba elétrica externa 3 bar + sonda wideband + roda fônica 60-2',
          ],
          requiredAdaptations: [
            'Adaptação da roda fônica 60-2 na polia do virabrequim CHT',
            'Linha de combustível de alta pressão com retorno ao tanque',
            'Sensor de temperatura do líquido de arrefecimento (CLT) e sonda no escape',
          ],
          cost: {
            partsMin: 4600,
            partsMax: 7900,
            laborMin: 1800,
            laborMax: 3000,
            currency: 'BRL',
          },
          difficulty: 'Alto',
          benefits: [
            'Partida instantânea em manhãs frias sem afogador',
            'Redução expressiva no consumo rodoviário da perua carregada',
            'Monitoramento digital de temperatura e mistura ar-combustível',
          ],
          purchaseOptions: getUpgradePurchaseOptions(CAR_ID, 'belina-efi-programmable'),
        },
        {
          id: 'belina-hall-ignition',
          name: 'Ignição Eletrônica Hall + Bobina MI',
          tagline: 'Substituição de platinado/ignição fraca por faísca estável de alta energia',
          description:
            'Atualiza o distribuidor dos modelos anos 70/início 80 para módulo transistorizado com sensor Hall e bobina plástica 2 pinos VW MI.',
          donorParts: [
            'Distribuidor sensor Hall para motor Ford CHT (Escort/Corcel/Belina)',
            'Módulo de ignição 6/7 pinos + bobina plástica MI + cabos supressivos',
          ],
          requiredAdaptations: [
            'Instalação do chicote do módulo Hall alimentado por pós-chave estável',
            'Enquadramento preciso do ponto inicial com lâmpada estroboscópica',
          ],
          cost: {
            partsMin: 420,
            partsMax: 850,
            laborMin: 200,
            laborMax: 350,
            currency: 'BRL',
          },
          difficulty: 'Baixo',
          benefits: [
            'Elimina falhas de ignição em dias úmidos e partidas difíceis',
            'Dispensa troca periódica de platinado e condensador',
            'Mantém o visual original sob o capô',
          ],
          purchaseOptions: getUpgradePurchaseOptions(CAR_ID, 'belina-hall-ignition'),
        },
        {
          id: 'belina-weber-460-rebuild',
          name: 'Carburador Weber 460 Novo/Retificado + Revisão Arrefecimento',
          tagline: 'Pacote clássico mantendo originalidade mecânica e confiabilidade térmica',
          description:
            'Troca o carburador cansado por unidade nova/reindustrializada calibrada para o combustível atual, somada à limpeza do radiador, válvula termostática nova e aditivo orgânico.',
          donorParts: [
            'Carburador Weber 460 CHT 1.6 (Mecar novo ou recondicionado gabaritado)',
            'Base de baquelite nova + reservatório de expansão + válvula termostática',
          ],
          requiredAdaptations: [
            'Limpeza química das galerias do bloco e troca das mangueiras de borracha',
            'Acerto de bóia, giclagem e mistura em marcha lenta com analisador',
          ],
          cost: {
            partsMin: 750,
            partsMax: 1350,
            laborMin: 350,
            laborMax: 650,
            currency: 'BRL',
          },
          difficulty: 'Baixo',
          benefits: [
            'Preserva a mecânica 100% original Ford CHT',
            'Garante estabilidade térmica em subidas de serra',
            'Baixo custo e fácil manutenção em qualquer oficina',
          ],
          purchaseOptions: getUpgradePurchaseOptions(CAR_ID, 'belina-weber-460-rebuild'),
        },
      ],
    },
    {
      id: 'carroceria_externa',
      groupName: 'carroceria_externa',
      label: 'Carroceria Perua, Iluminação & Vedação',
      shortLabel: 'Carroceria',
      category: 'Estrutura & Conforto',
      accentColor: '#38bdf8',
      explodeOffset: [0, 0.14, 0],
      anchorPoint: [0, 0.78, 0],
      interactiveIn3D: false,
      oem: {
        partName: 'Monobloco Perua 3 Portas + Tampa Traseira Ampla',
        oemCode: 'FORD BD8M.60010 / Corcel II - Belina',
        summary:
          'Carroceria monobloco em aço estampado com amplo compartimento de carga traseiro, grandes áreas envidraçadas laterais e faróis retangulares selados/H4 com lente de vidro.',
        specs: [
          { label: 'Construção', value: 'Monobloco em aço estampado 3 portas' },
          { label: 'Porta-malas', value: '~730 L até a linha dos vidros (rebatível)' },
          { label: 'Conjunto óptico', value: 'Faróis retangulares H4 (Belina II)' },
          { label: 'Vedação traseira', value: 'Borracha perimetral ampla na tampa do bagageiro' },
        ],
        purchaseOptions: getOemPurchaseOptions(CAR_ID, 'carroceria_externa'),
        criticalWearPoints: [
          {
            title: 'Infiltração pelas borrachas dos vidros fixos traseiros e tampa',
            detail:
              'Água acumulada no assoalho do porta-malas e caixas de roda traseiras provoca corrosão severa.',
            severity: 'alta',
          },
          {
            title: 'Ferrugem na base da parede corta-fogo e caixa de estepe',
            detail:
              'Drenos entupidos na churrasqueira dianteira molham o carpete frontal.',
            severity: 'media',
          },
        ],
      },
      upgrades: [
        {
          id: 'belina-led-headlights',
          name: 'Faróis Lente Vidro + Projetores Mini LED H4 c/ Relé',
          tagline: 'Facho noturno moderno sem alterar a grade retangular clássica',
          description:
            'Renova os blocos ópticos por refletores novos com lâmpadas LED H4 de projetor integrado (linha de corte definida) e chicote com relé duplo direto da bateria.',
          donorParts: [
            'Par de faróis Arteb/Cibié lente de vidro para Belina II / Del Rey',
            'Kit lâmpadas H4 Mini Projetor LED + chicote relé duplo',
          ],
          requiredAdaptations: [
            'Verificação do espaço atrás do copo do farol e vedação da coifa traseira',
            'Alinhamento preciso em parede para não ofuscar trânsito contrário',
          ],
          cost: {
            partsMin: 320,
            partsMax: 720,
            laborMin: 150,
            laborMax: 280,
            currency: 'BRL',
          },
          difficulty: 'Baixo',
          benefits: [
            'Iluminação rodoviária até 3x mais nítida',
            'Mantém aparência 100% original quando apagado',
            'Reduz corrente passando pela chave de luz antiga',
          ],
          purchaseOptions: getUpgradePurchaseOptions(CAR_ID, 'belina-led-headlights'),
        },
        {
          id: 'belina-acoustic-thermal',
          name: 'Isolamento Termoacústico Completo (Assoalho + Teto + Bagageiro)',
          tagline: 'Elimina efeito de caixa de ressonância típico das peruas antigas',
          description:
            'Aplica manta butílica aluminizada nas portas, caixas de roda traseiras, assoalho completo e teto longo, reduzindo ruído de rodagem e calor vindo da parede corta-fogo.',
          donorParts: [
            'Manta acústica butílica Technoise 2,2 mm + espuma termoacústica 6 mm',
            'Jogo de borrachas novas de porta e tampa traseira',
          ],
          requiredAdaptations: [
            'Desmontagem de bancos, forro do teto e forrações laterais do porta-malas',
            'Limpeza com desengraxante e tratamento anticorrosivo antes da colagem',
          ],
          cost: {
            partsMin: 680,
            partsMax: 1250,
            laborMin: 550,
            laborMax: 1000,
            currency: 'BRL',
          },
          difficulty: 'Médio',
          benefits: [
            'Redução marcante de eco e ruído em viagens de estrada',
            'Melhor eficiência térmica no verão',
            'Som interno muito mais encorpado',
          ],
          purchaseOptions: getUpgradePurchaseOptions(CAR_ID, 'belina-acoustic-thermal'),
        },
      ],
    },
  ],
};

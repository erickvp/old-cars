import type { CarModel } from '../../types/car';
import {
  getOemPurchaseOptions,
  getUpgradePurchaseOptions,
} from '../prices/fuscaPrices';

export const fuscaModel: CarModel = {
  id: 'vw-fusca-1970-1986',
  brand: 'Volkswagen',
  name: 'Fusca (1300 / 1500 / 1600)',
  years: '1970–1986',
  chassisCode: 'Tipo 1 · Plataforma Túnel Central (BR)',
  status: 'available',
  description:
    'Clássico nacional com motor traseiro boxer refrigerado a ar, chassi de plataforma com túnel central e arquitetura elétrica/mecânica modular ideal para projetos restomod reversíveis.',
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
    { label: 'Arquitetura', value: 'Motor traseiro · Tração traseira (RR)' },
    { label: 'Entre-eixos', value: '2.400 mm' },
    { label: 'Comprimento / Largura', value: '4.070 mm × 1.540 mm' },
    { label: 'Peso em ordem de marcha', value: '~780–820 kg' },
    { label: 'Suspensão dianteira', value: 'Eixo tubular duplo c/ barras de torção' },
    { label: 'Suspensão traseira', value: 'Semi-eixos oscilantes (ou IRS nos 1600)' },
    { label: 'Sistema elétrico OEM', value: '12V negativo à massa (Dínamo 30A)' },
    { label: 'Freios OEM', value: 'Tambor nas 4 rodas (disco dianteiro opcional pós-77)' },
  ],
  subsystems: [
    {
      id: 'sistema_direcao',
      groupName: 'sistema_direcao',
      label: 'Sistema de Direção & Eixo Dianteiro',
      shortLabel: 'Direção',
      category: 'Dinâmica & Dirigibilidade',
      accentColor: '#f59e0b',
      explodeOffset: [0, 0.36, 1.42],
      anchorPoint: [0.22, 0.52, 1.02],
      interactiveIn3D: true,
      oem: {
        partName: 'Caixa de Direção Mecânica Rosca Sem-Fim + Eixo Tubular',
        oemCode: 'VW 113.415.061-C',
        summary:
          'Conjunto de direção puramente mecânico por setor e rosca sem-fim sem assistência hidráulica, acoplado a coluna rígida por disco flexível de borracha ("bolachão") e ligado ao eixo dianteiro duplo de feixe de torção com pivôs (ou embuchamento até meados dos 70).',
        specs: [
          { label: 'Tipo da caixa', value: 'Mecânica rosca sem-fim e rolete' },
          { label: 'Voltas batente a batente', value: '~2,75 a 3,0 voltas' },
          { label: 'Acoplamento coluna', value: 'Disco elástico borracha (Bolachão)' },
          { label: 'Eixo dianteiro', value: 'Duplo tubo c/ feixe de lâminas de torção' },
          { label: 'Estabilização', value: 'Amortecedor de direção hidráulico horizontal' },
          { label: 'Lubrificação caixa', value: 'Óleo SAE 90 / Graxa semifluida NLGI 00' },
        ],
        criticalWearPoints: [
          {
            title: 'Folga excessiva no setor e rosca sem-fim',
            detail:
              'Gera zona morta no centro do volante acima de 40 mm. O ajuste pelo parafuso superior muitas vezes mascara desgaste irregular da pista central.',
            severity: 'alta',
          },
          {
            title: 'Ressecamento do disco flexível ("bolachão")',
            detail:
              'Borracha trincada causa batida seca na coluna e risco real de perda de acoplamento mecânico entre volante e caixa.',
            severity: 'alta',
          },
          {
            title: 'Pivôs e terminais de direção',
            detail:
              'Coifas rasgadas permitem entrada de água e poeira, acelerando folga e shimmy (trepidação) no volante entre 60–80 km/h.',
            severity: 'media',
          },
          {
            title: 'Rolamentos de agulha do eixo tubular',
            detail:
              'Falta de engraxamento periódico pelos bicos graxeiros trava os braços de suspensão e desgasta o alojamento dos tubos.',
            severity: 'media',
          },
        ],
        purchaseOptions: getOemPurchaseOptions('sistema_direcao'),
      },
      upgrades: [
        {
          id: 'fusca-eps-column',
          name: 'Conversão para Coluna de Direção Elétrica (EPS)',
          tagline: 'Assistência progressiva leve em manobras sem alterar caixa dianteira',
          description:
            'Substitui a seção intermediária da coluna rígida por uma coluna com motor elétrico brushless (EPS) acoplada via flange usinada e módulo controlador PWM, mantendo o aspecto original do volante.',
          donorParts: [
            'Coluna elétrica Nissan Tiida / Nissan March (compacta)',
            'Alternativa: Coluna EPS Toyota Etios ou Renault Clio/Sandero',
            'Módulo controlador PWM ajustável (potenciômetro de carga)',
          ],
          requiredAdaptations: [
            'Flange de acoplamento usinada em aço SAE 1045 (estriado do volante VW x eixo doador)',
            'Suporte estrutural aparafusado sob o painel na travessa da carroceria',
            'Chicote dedicado 6 mm² direto da bateria com relé pós-chave e maxi-fusível 50A',
            'Upgrade elétrico prévio recomendado: alternador >= 75A e bateria 60Ah',
          ],
          cost: {
            partsMin: 1200,
            partsMax: 1850,
            laborMin: 800,
            laborMax: 1400,
            currency: 'BRL',
          },
          difficulty: 'Alto',
          benefits: [
            'Esforço de baliza reduzido em até 75% mantendo feedback mecânico',
            'Possibilidade de ajustar o peso da direção via potenciômetro em estrada',
            'Reversível caso preserve os pontos de fixação originais do painel',
          ],
          notes: 'Exige atenção ao alinhamento axial da coluna para não forçar o rolamento superior.',
          purchaseOptions: getUpgradePurchaseOptions('fusca-eps-column'),
        },
        {
          id: 'fusca-rack-pinion',
          name: 'Conversão para Caixa Pinhão e Cremalheira',
          tagline: 'Eliminação total da folga central e resposta direta de carro moderno',
          description:
            'Substitui a caixa rosca sem-fim e o braço Pitman por um conjunto de pinhão e cremalheira montado à frente do eixo dianteiro, eliminando as folgas acumuladas em múltiplas rótulas.',
          donorParts: [
            'Kit cremalheira dedicado VW Fusca (base mecânica VW Gol G1–G4 ou GM Monza)',
            'Cruzeta / junta universal de direção com eixo telescópico',
            'Terminais e barras axiais reguláveis de rosca fina',
          ],
          requiredAdaptations: [
            'Fabricação e solda de suportes no cabeçote do chassi / eixo dianteiro',
            'Encurtamento ou adaptação da ponta inferior da coluna com junta cardan',
            'Verificação cuidadosa de bump-steer (variação de convergência no curso)',
            'Alinhamento completo de cambagem, cáster e convergência',
          ],
          cost: {
            partsMin: 2800,
            partsMax: 4000,
            laborMin: 900,
            laborMax: 1500,
            currency: 'BRL',
          },
          difficulty: 'Alto',
          benefits: [
            'Direção extremamente precisa em linha reta e curvas rápidas',
            'Fim definitivo do reajuste periódico de folga no setor',
            'Excelente combinação quando somado a freios a disco dianteiros',
          ],
          purchaseOptions: getUpgradePurchaseOptions('fusca-rack-pinion'),
        },
        {
          id: 'fusca-steering-refresh',
          name: 'Kit Revisão Completa + Amortecedor Hidráulico Reforçado',
          tagline: 'Restauração fiel ao OEM com eliminação de shimmy e folgas',
          description:
            'Pacote de engenharia preventiva para quem deseja manter a originalidade mecânica sem folgas, trocando pontos flexíveis por elastômeros modernos e amortecimento de carga pesada.',
          donorParts: [
            'Caixa de direção nova/remanufaturada padrão TRW/ZF',
            'Amortecedor de direção hidráulico reforçado (Cofap / Monroe)',
            'Terminais de direção Nakata/TRW + acoplamento da coluna em poliuretano (PU)',
          ],
          requiredAdaptations: [
            'Troca dos 4 terminais, abraçadeiras e regulagem de comprimento das barras',
            'Substituição do bolachão por disco de PU com parafusos trava classe 8.8',
            'Engraxamento completo do eixo dianteiro e geometria pós-montagem',
          ],
          cost: {
            partsMin: 420,
            partsMax: 680,
            laborMin: 250,
            laborMax: 420,
            currency: 'BRL',
          },
          difficulty: 'Baixo',
          benefits: [
            'Custo acessível e manutenção 100% original',
            'Remove trepidações no volante em pisos irregulares',
            'Preserva placa preta / originalidade histórica',
          ],
          purchaseOptions: getUpgradePurchaseOptions('fusca-steering-refresh'),
        },
      ],
    },
    {
      id: 'sistema_eletrico_painel',
      groupName: 'sistema_eletrico_painel',
      label: 'Sistema Elétrico, Painel & Ignição',
      shortLabel: 'Elétrica / Painel',
      category: 'Arquitetura Elétrica & Cabine',
      accentColor: '#a855f7',
      explodeOffset: [0, 1.28, 0],
      anchorPoint: [0, 0.78, 0.08],
      interactiveIn3D: true,
      oem: {
        partName: 'Dínamo Bosch 30A, Painel VDO & Chicote 12V Clássico',
        oemCode: 'VW 113.903.031 / VDO 113.957.021',
        summary:
          'Sistema elétrico analógico simples de 12V com geração por dínamo de corrente contínua (30A), regulador eletromecânico sob o banco traseiro, caixa de fusíveis tipo torpedo (8 a 12 vias) e comutador de ignição direto sem relé de partida de fábrica.',
        specs: [
          { label: 'Gerador original', value: 'Dínamo Bosch 12V 30A (~360W máx.)' },
          { label: 'Regulador', value: 'Eletromecânico externo (sob banco traseiro)' },
          { label: 'Bateria OEM', value: '12V 45Ah (alojamento sob assento traseiro)' },
          { label: 'Instrumentação', value: 'Velocímetro VDO analógico + marcador combustível' },
          { label: 'Caixa de fusíveis', value: '8 a 12 vias tipo torpedo (cerâmica/baquelite)' },
          { label: 'Comutação partida', value: 'Contato mecânico direto linha 50 (sem relé)' },
        ],
        criticalWearPoints: [
          {
            title: 'Baixa capacidade do dínamo 30A em marcha lenta',
            detail:
              'Em trânsito urbano noturno (faróis + limpador + som), o dínamo não carrega abaixo de 1.500 rpm, descarregando a bateria progressivamente.',
            severity: 'alta',
          },
          {
            title: 'Sobrecarga no comutador de ignição',
            detail:
              'Toda a corrente do solenoide do motor de arranque passa pelo miolo da chave, causando aquecimento, partida pesada a quente ("tec-tec") e derretimento de contatos.',
            severity: 'alta',
          },
          {
            title: 'Mau contato em fusíveis tipo torpedo',
            detail:
              'Pinos de latão oxidam e perdem pressão de mola, gerando falhas intermitentes em setas, lanternas e limpador de para-brisa.',
            severity: 'media',
          },
          {
            title: 'Fuga de corrente e cabos ressecados',
            detail:
              'Emendas improvisadas sob o painel após décadas de instalações de som/alarme elevam risco de curto-circuito sem proteção.',
            severity: 'alta',
          },
        ],
        purchaseOptions: getOemPurchaseOptions('sistema_eletrico_painel'),
      },
      upgrades: [
        {
          id: 'fusca-alternator-90a',
          name: 'Conversão Dínamo 30A para Alternador Moderno 90A',
          tagline: 'Carga estável já em marcha lenta para suportar EPS, som e injeção',
          description:
            'Substitui o antigo dínamo e o regulador externo por um alternador moderno com regulador eletrônico integrado, garantindo tensão firme em 14,2V mesmo em trânsito parado.',
          donorParts: [
            'Alternador Bosch/Valeo 90A dedicado para VW a ar (ou adaptação linha VW AP)',
            'Pedestal/torre de alumínio específica para alternador boxer',
            'Bomba de combustível mecânica haste curta (100 mm) ou bomba elétrica',
          ],
          requiredAdaptations: [
            'Troca da torre do dínamo pela torre rebaixada de alternador + cinta metálica',
            'Substituição da bomba mecânica se usar haste longa (108 mm) para evitar interferência',
            'Cabo positivo reforçado 10 mm² até o motor de arranque / bateria 60Ah',
            'Eliminação do regulador externo sob o banco e conexão direta da lâmpada piloto',
          ],
          cost: {
            partsMin: 880,
            partsMax: 1450,
            laborMin: 350,
            laborMax: 600,
            currency: 'BRL',
          },
          difficulty: 'Médio',
          benefits: [
            'Triplica a capacidade de geração elétrica (30A para 90A)',
            'Pré-requisito seguro para direção elétrica, ventoinha, multimídia e EFI',
            'Elimina manutenção de escovas e regulador eletromecânico',
          ],
          purchaseOptions: getUpgradePurchaseOptions('fusca-alternator-90a'),
        },
        {
          id: 'fusca-start-stop-rfid',
          name: 'Kit Partida por Botão Start/Stop RFID',
          tagline: 'Ignição moderna com chave de presença e proteção por relés 40A',
          description:
            'Adiciona ignição por botão com transponder RFID e bloqueio antifurto passivo, retirando a carga elétrica do antigo comutador e modernizando a experiência de cabine.',
          donorParts: [
            'Kit universal Start/Stop Push Button 12V com módulo RFID e 2 tags',
            'Relés auxiliares automotivos 40A/70A (linhas 15 pós-chave e 50 partida)',
          ],
          requiredAdaptations: [
            'Remoção ou trava aberta do bloqueio mecânico do miolo original na coluna',
            'Instalação de sensor no interruptor de freio para liberar partida no botão',
            'Posicionamento discreto da antena RFID atrás do painel metálico ou console',
            'Cabeamento 4 mm² protegido por fusíveis dedicados próximo à caixa principal',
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
            'Elimina falhas de comutador mecânico e partida pesada a quente',
            'Camada adicional de imobilizador por proximidade RFID',
            'Instalação reversível sem cortar a chapa do painel se montado em suporte inferior',
          ],
          purchaseOptions: getUpgradePurchaseOptions('fusca-start-stop-rfid'),
        },
        {
          id: 'fusca-multimedia-1din',
          name: 'Multimídia 1-DIN Tela Flutuante + Câmera de Ré',
          tagline: 'CarPlay / Android Auto sem recortar o painel metálico original',
          description:
            'Integra navegação Waze/Maps, áudio Bluetooth e câmera de ré usando chassi 1-DIN suspenso sob o painel, preservando integralmente a estética clássica de época.',
          donorParts: [
            'Central multimídia 1-DIN com tela flutuante 7" ou 9" (CarPlay/Android Auto)',
            'Câmera de ré compacta tipo borboleta/embutir na luz de placa traseira',
          ],
          requiredAdaptations: [
            'Suporte inferior tipo gaveta 1-DIN fixado nos furos originais sob o painel',
            'Chicote ISO com alimentação pós-chave + memória constante protegida por fusível',
            'Passagem do cabo de vídeo RCA e sinal da ré pelo túnel central até o câmbio',
          ],
          cost: {
            partsMin: 750,
            partsMax: 1650,
            laborMin: 250,
            laborMax: 450,
            currency: 'BRL',
          },
          difficulty: 'Baixo',
          benefits: [
            'Zero cortes na chapa original do painel VDO',
            'Visibilidade segura em manobras traseiras e uso diário com GPS',
            'Fácil remoção caso o proprietário deseje retornar ao rádio de época',
          ],
          purchaseOptions: getUpgradePurchaseOptions('fusca-multimedia-1din'),
        },
        {
          id: 'fusca-blade-fusebox',
          name: 'Reforço de Chicote + Caixa de Fusíveis Lâmina (ATO)',
          tagline: 'Confiabilidade elétrica moderna com relés para farol e partida',
          description:
            'Substitui a caixa de fusíveis torpedo por módulo de lâminas automotivas padrão ATO com LED indicador de queima, adicionando relés de proteção para circuitos de alta corrente.',
          donorParts: [
            'Caixa de fusíveis universal 12 a 16 vias padrão lâmina ATO c/ barramento',
            'Kit de relés auxiliares (partida, farol alto/baixo, pós-chave)',
          ],
          requiredAdaptations: [
            'Substituição ou revisão dos terminais Faston oxidados sob o painel',
            'Organização em malha náutica / espaguete corrugado antichama',
            'Mapeamento impresso do novo diagrama elétrico no porta-luvas',
          ],
          cost: {
            partsMin: 450,
            partsMax: 900,
            laborMin: 700,
            laborMax: 1300,
            currency: 'BRL',
          },
          difficulty: 'Médio',
          benefits: [
            'Faróis visivelmente mais fortes sem queda de tensão na chave de luz',
            'Fusíveis fáceis de encontrar em qualquer posto ou autopeças',
            'Redução drástica do risco de incêndio elétrico',
          ],
          purchaseOptions: getUpgradePurchaseOptions('fusca-blade-fusebox'),
        },
      ],
    },
    {
      id: 'sistema_alimentacao',
      groupName: 'sistema_alimentacao',
      label: 'Motor Boxer & Sistema de Alimentação',
      shortLabel: 'Motor / Alimentação',
      category: 'Powertrain & Admissão',
      accentColor: '#f43f5e',
      explodeOffset: [0, 0.28, -1.45],
      anchorPoint: [0, 0.54, -1.52],
      interactiveIn3D: true,
      oem: {
        partName: 'Motor VW Boxer Refrigerado a Ar + Carburador Solex 30 PIC',
        oemCode: 'VW 113.129.027 / Motor 1300–1600',
        summary:
          'Motor 4 cilindros horizontais opostos (Boxer) com comando central por engrenagens, refrigeração forçada por turbina na capela, carburação simples descendente Solex H30 PIC e ignição por distribuidor Bosch a platinado e condensador.',
        specs: [
          { label: 'Arquitetura', value: '4 cilindros opostos (Boxer), OHV 8V' },
          { label: 'Cilindrada típica BR', value: '1.285 cm³ (1300) / 1.584 cm³ (1600)' },
          { label: 'Potência OEM (bruta)', value: '46 cv (1300) a 65 cv (1600 dupla carb.)' },
          { label: 'Carburador', value: 'Solex H30 PIC / 30 PIC simples (ou 32 PDSIT)' },
          { label: 'Ignição original', value: 'Distribuidor Bosch a platinado + condensador' },
          { label: 'Refrigeração', value: 'Ar forçado (ventoinha + radiador de óleo)' },
        ],
        criticalWearPoints: [
          {
            title: 'Folga no eixo da borboleta e base empenada do Solex 30 PIC',
            detail:
              'Entrada falsa de ar pela base ou eixo impede marcha lenta estável, causa estouros na desaceleração e mistura pobre perigosa para cabeçotes a ar.',
            severity: 'alta',
          },
          {
            title: 'Desgaste prematuro de platinado e condensador',
            detail:
              'Peças paralelas modernas falham com poucos milhares de km, tirando o ponto de ignição e causando falhas a quente.',
            severity: 'alta',
          },
          {
            title: 'Latas de vedação e mangotes do cofre ausentes',
            detail:
              'Sem as chapas e borrachas de vedação ao redor do motor, o ar quente do escapamento é sugado pela turbina, elevando a temperatura do óleo acima de 115 °C.',
            severity: 'alta',
          },
          {
            title: 'Vazamento nas borrachas das capas de tucho',
            detail:
              'Ressecamento das vedações gera gotejamento constante de óleo sobre os escapamentos inferiores.',
            severity: 'media',
          },
        ],
        purchaseOptions: getOemPurchaseOptions('sistema_alimentacao'),
      },
      upgrades: [
        {
          id: 'fusca-efi-programmable',
          name: 'Injeção Eletrônica Programável (ECU + Roda Fônica)',
          tagline: 'Partida instantânea a frio, economia real e acerto fino por sonda wideband',
          description:
            'Converte a alimentação carburada para injeção eletrônica sequencial/semissequencial controlada por ECU nacional programável, com leitura de rotação via roda fônica 60-2 e leitura de mistura em tempo real.',
          donorParts: [
            'ECU programável FuelTech FT300/FT450 ou Pandoo PowerInject',
            'Corpo TBI padrão flange Solex (ou dupla TBI 40 mm com coletores)',
            '4 bicos injetores Bosch 24–42 lb/h + bomba externa 3 bar (Gol MI / Mercedes)',
            'Sonda lambda wideband + sensor de temperatura de cabeçote/óleo (CLT)',
          ],
          requiredAdaptations: [
            'Polia do virabrequim usinada/adaptada com roda fônica 60-2 e suporte do sensor',
            'Linha de combustível em mangueira R9 / tubo inox com linha de retorno ao tanque',
            'Soldagem de porca M18×1,5 na saída do escapamento para sonda lambda',
            'Obrigatório alternador moderno (>= 75A) e ignição por bobina dupla/centelha perdida',
          ],
          cost: {
            partsMin: 4600,
            partsMax: 8500,
            laborMin: 1800,
            laborMax: 3200,
            currency: 'BRL',
          },
          difficulty: 'Alto',
          benefits: [
            'Partida imediata no álcool ou gasolina sem uso de afogador',
            'Ganho de torque em baixa/média rotação e redução de 15–25% no consumo',
            'Proteção de motor por corte de giro e monitoramento de temperatura do óleo',
          ],
          notes: 'Obrigatório incluir acerto em dinamômetro ou rua com leitura de lambda.',
          purchaseOptions: getUpgradePurchaseOptions('fusca-efi-programmable'),
        },
        {
          id: 'fusca-hall-ignition',
          name: 'Ignição Eletrônica Hall (Eliminação de Platinado)',
          tagline: 'Upgrade custo-benefício definitivo para estabilidade da faísca',
          description:
            'Substitui o distribuidor a platinado por sistema transistorizado com sensor Hall sem contato físico, mantendo o carburador original mas multiplicando a confiabilidade da partida.',
          donorParts: [
            'Distribuidor sensor Hall Bosch (VW Fusca Itamar 1600 / Kombi 1600i / Gol a ar)',
            'Módulo de ignição eletrônica 6/7 pinos + bobina plástica VW MI 2 pinos',
          ],
          requiredAdaptations: [
            'Troca direta do distribuidor respeitando o ponto morto superior (PMS) do cilindro 1',
            'Fixação do módulo de ignição em local ventilado e conexão de pós-chave 12V',
            'Cabos de vela supressivos 8 mm e velas resistivas (ex: NGK BP5ES / BPR5ES)',
            'Enquadramento preciso com pistola de ponto estroboscópica',
          ],
          cost: {
            partsMin: 350,
            partsMax: 850,
            laborMin: 200,
            laborMax: 350,
            currency: 'BRL',
          },
          difficulty: 'Baixo',
          benefits: [
            'Elimina regulagem periódica de platinado e falhas por condensador',
            'Faísca mais forte facilita partidas frias e melhora queima em alta rotação',
            'Aparência clássica preservada no cofre do motor',
          ],
          purchaseOptions: getUpgradePurchaseOptions('fusca-hall-ignition'),
        },
        {
          id: 'fusca-dual-carb',
          name: 'Dupla Carburação Solex 32 PDSIT / Weber 40 IDF',
          tagline: 'Alimentação independente por bancada com visual clássico esportivo',
          description:
            'Remove o coletor longo único central (sujeito a condensação de combustível) e instala um carburador sobre cada cabeçote, reduzindo o caminho da mistura ar-combustível.',
          donorParts: [
            'Kit dupla carburação Solex 32 PDSIT (VW 1600S / Brasília) ou par Weber/EMPI 40 IDF',
            'Coletores curtos de alumínio fundido e filtros de ar esportivos',
          ],
          requiredAdaptations: [
            'Sistema de acionamento central sincronizado por varão e rotulas (linkage)',
            'Regulador de pressão de combustível ajustado para 0,25 bar (especialmente Weber)',
            'Equalização precisa das duas bancadas com vacuômetro / sincronizador de fluxo',
          ],
          cost: {
            partsMin: 1950,
            partsMax: 3900,
            laborMin: 600,
            laborMax: 1150,
            currency: 'BRL',
          },
          difficulty: 'Médio',
          benefits: [
            'Resposta imediata ao acelerador e som característico de admissão',
            'Distribuição mais uniforme de mistura entre os 4 cilindros',
            'Visual icônico de época nos encontros de antigos',
          ],
          purchaseOptions: getUpgradePurchaseOptions('fusca-dual-carb'),
        },
      ],
    },
    {
      id: 'carroceria_externa',
      groupName: 'carroceria_externa',
      label: 'Carroceria Externa, Iluminação & Plataforma',
      shortLabel: 'Carroceria',
      category: 'Estrutura & Conforto',
      accentColor: '#38bdf8',
      explodeOffset: [0, 0.14, 0],
      anchorPoint: [0, 0.72, 0],
      interactiveIn3D: false,
      oem: {
        partName: 'Carroceria Monobloco Parafusada s/ Plataforma Túnel Central',
        oemCode: 'VW 113.800.101',
        summary:
          'Carroceria em chapas de aço estampado parafusada sobre chassi plataforma com túnel central rígido, para-lamas dianteiros e traseiros removíveis por parafusos e faróis redondos de 7 polegadas com lâmpadas halógenas/incandescentes.',
        specs: [
          { label: 'Construção', value: 'Carroceria aparafusada em chassi plataforma' },
          { label: 'Para-lamas', value: '4 unidades individuais aparafusadas' },
          { label: 'Conjunto óptico', value: 'Faróis redondos 7" (H4 pós-73 / selado)' },
          { label: 'Vedação cabine', value: 'Borrachas simples sem manta acústica densa' },
          { label: 'Fixação carroceria', value: 'Parafusos M8 ao redor dos assoalhos e túnel' },
        ],
        criticalWearPoints: [
          {
            title: 'Corrosão nos assoalhos, caixas de ar e cabeçote',
            detail:
              'Infiltrações pelas borrachas de vidro e bateria apodrecem a borda das caixas de ar (que conduzem o ar quente e dão rigidez estrutural) e o cabeçote do chassi.',
            severity: 'alta',
          },
          {
            title: 'Infiltração na região do pé de coluna (A-pillar)',
            detail:
              'Acúmulo de folhas e umidade atrás dos para-lamas dianteiros perfura a coluna das dobradiças da porta.',
            severity: 'media',
          },
          {
            title: 'Baixa eficiência luminosa dos blocos antigos',
            detail:
              'Espelhos refletores oxidados e fiação sem relé reduzem a iluminação noturna em rodovias.',
            severity: 'media',
          },
        ],
        purchaseOptions: getOemPurchaseOptions('carroceria_externa'),
      },
      upgrades: [
        {
          id: 'fusca-full-led-7',
          name: 'Faróis Full LED 7" com Projetor + Relé Duplo',
          tagline: 'Iluminação noturna moderna mantendo o aro cromado clássico',
          description:
            'Substitui o bloco óptico de 7 polegadas por projetor LED homologado com corte nítido de facho (sem ofuscar) e anel DRL opcional ligado ao pós-chave.',
          donorParts: [
            'Par de blocos ópticos 7" Full LED automotivos (padrão Jeep/Fusca/Kombi)',
            'Chicote adaptador H4 com relé duplo e diodo de proteção',
          ],
          requiredAdaptations: [
            'Encaixe direto no copo do para-lama (verificar profundidade do conector traseiro)',
            'Ligação do fio DRL ao sinal pós-chave da caixa de fusíveis',
            'Regulagem obrigatória de altura de facho em parede/alinhador óptico',
          ],
          cost: {
            partsMin: 250,
            partsMax: 570,
            laborMin: 150,
            laborMax: 300,
            currency: 'BRL',
          },
          difficulty: 'Baixo',
          benefits: [
            'Consumo elétrico menor (~35W o par contra ~110W halógeno)',
            'Visibilidade noturna muito superior em rodovia',
            'Reversível em 30 minutos apenas trocando o globo óptico',
          ],
          purchaseOptions: getUpgradePurchaseOptions('fusca-full-led-7'),
        },
        {
          id: 'fusca-acoustic-thermal',
          name: 'Isolamento Termoacústico (Manta Asfáltica + Feltro)',
          tagline: 'Redução drástica de ressonância metálica e calor do motor na cabine',
          description:
            'Aplicação estratégica de manta aluminizada de alto amortecimento nos assoalhos, portas e parede corta-fogo traseira, combinada com feltro betumado hidrofóbico.',
          donorParts: [
            'Manta asfáltica autoadesiva aluminizada 2–3 mm (ex: Technoise / Seladin)',
            'Feltro isolante automotivo hidrofóbico ou espuma EVA de célula fechada',
          ],
          requiredAdaptations: [
            'Desmontagem dos bancos, carpetes e forros de porta',
            'Tratamento prévio contra ferrugem e aplicação de wash-primer/EPOXI se necessário',
            'Recorte preciso preservando furos de dreno e parafusos do chassi',
          ],
          cost: {
            partsMin: 600,
            partsMax: 1150,
            laborMin: 500,
            laborMax: 950,
            currency: 'BRL',
          },
          difficulty: 'Médio',
          benefits: [
            'Som de fechamento de portas sólido e cabine muito mais silenciosa em rodovia',
            'Menor transferência de calor pelo túnel central e parede traseira',
            'Melhora significativa da resposta acústica do sistema de som',
          ],
          purchaseOptions: getUpgradePurchaseOptions('fusca-acoustic-thermal'),
        },
      ],
    },
  ],
};

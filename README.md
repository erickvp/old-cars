# RetroCAD BR — Engenharia Reversa & Planejamento Restomod

Aplicação web interativa em estilo **CAD / Blueprint técnico** para inspeção 3D explodida (*Blow-up*), consulta de especificações originais (OEM) e planejamento de upgrades modernos (*restomod*) para clássicos nacionais brasileiros: **Volkswagen Fusca (1970–1986)**, **Ford Belina / Corcel (1970–1991)**, **Chevrolet Chevette (1973–1993)** e **Chevrolet Opala / Caravan (1968–1992)**.

## Stack Tecnológica

- **Frontend:** React 19 + Vite + TypeScript
- **Estilização:** Tailwind CSS v4 (tema escuro técnico CAD/Blueprint)
- **Motor 3D:** Three.js com `@react-three/fiber` e `@react-three/drei`
- **Ícones:** `lucide-react`

---

## Funcionalidades do MVP

- **Visualizador 3D Procedural Modular:**
  - Silhuetas 3D em dupla curvatura em wireframe/raio-X ciano (`carroceria_externa`) para os 4 modelos (Fusca traseiro boxer; Belina perua FWD; Chevette cupê RWD; Opala sedã 6L RWD) com opacidade ajustável e sem bloqueio de *raycasting*.
  - Subsistemas mecânicos e elétricos isolados em grupos hierárquicos (`sistema_direcao`, `sistema_eletrico_painel`, `sistema_alimentacao`).
  - **Slider de Blow-up (0%–100%):** interpola suavemente a posição 3D dos subsistemas para fora do chassi, com linhas-guia tracejadas.
  - **Filtros de Sistema & Raycasting:** destaque interativo no hover/clique direto no 3D ou pelos filtros rápidos.
- **Painel Lateral Técnico (OEM + Restomod):**
  - **Especificação Original (OEM):** código de referência, resumo técnico, parâmetros de fábrica e pontos críticos de desgaste/manutenção.
  - **Alternativas de Upgrade (Restomod):** upgrades compatíveis com peças doadoras, insumos/adaptações necessárias, nível de dificuldade e estimativa de custo (peças + mão de obra em `R$`), com calculador de orçamento do projeto.

---

## Como Rodar Localmente

### Pré-requisitos
- Node.js 20+ e npm 10+

### Instalação e Execução

```bash
# Instalar dependências
npm install

# Rodar servidor de desenvolvimento
npm run dev

# Verificar tipagem TypeScript
npm run typecheck

# Atualizar preços reais e links de compra em lojas brasileiras
npm run scrape:prices

# Gerar build de produção
npm run build
```

> **Nota para Windows PowerShell:** se a política de execução bloquear scripts `.ps1`, utilize `npm.cmd` e `npx.cmd`.

---

## Estrutura do Projeto

```text
src/
├── components/
│   ├── layout/
│   │   ├── ControlDock.tsx       # Barra flutuante inferior (Blow-up, filtros, wireframe)
│   │   ├── PurchaseOptionsList.tsx # Links e preços de lojas para peças OEM e Restomod
│   │   ├── TechSidebar.tsx       # Painel lateral direito (OEM, Restomod e orçamento)
│   │   └── TopBar.tsx            # Seletor de veículo e resumo do orçamento
│   └── viewer/
│       ├── CarScene.tsx          # Canvas Three.js, iluminação CAD, grid e OrbitControls
│       ├── ExplosionGuides.tsx   # Linhas-guia tracejadas da vista explodida
│       └── models/
│           ├── Fusca*.tsx                # Modelo 3D modular do VW Fusca (motor traseiro boxer)
│           ├── ClassicBodyShell.tsx      # Casco lofted para carros de motor dianteiro
│           ├── ClassicFrontEngineModel.tsx # Orquestrador 3D (Belina, Chevette e Opala)
│           ├── FrontEngine*.tsx          # Subsistemas 3D (direção, elétrica e motor/cardan)
│           └── frontEnginePresets.ts     # Dimensões e perfis CAD dos modelos dianteiros
├── data/
│   ├── cars/
│   │   ├── fusca.ts              # Catálogo técnico VW Fusca (1970–1986)
│   │   ├── belina.ts             # Catálogo técnico Ford Belina / Corcel (1970–1991)
│   │   ├── chevette.ts           # Catálogo técnico GM Chevette (1973–1993)
│   │   ├── opala.ts              # Catálogo técnico GM Opala / Caravan (1968–1992)
│   │   └── index.ts              # Registro central dos 4 veículos ativos
│   └── prices/
│       ├── catalog-prices.json   # Preços reais e links coletados via scripts/scrape-prices.mjs
│       └── catalogPrices.ts      # Loader tipado multi-veículos dos preços coletados
├── types/
│   └── car.ts                    # Interfaces genéricas (CarModel, CarSubsystem, UpgradeOption)
└── utils/
    └── format.ts                 # Formatação BRL e helpers visuais
```

---

## Guia de Escalabilidade

### 1. Como adicionar novos carros brasileiros (Belina, Chevette, Opala)

1. Crie um novo arquivo em `src/data/cars/` (ex: `src/data/cars/opala.ts`) exportando um objeto tipado com `CarModel` (definido em `src/types/car.ts`).
2. Defina `status: 'available'`, preencha `baseSpecs` e os `subsystems` respeitando os IDs padrão (`carroceria_externa`, `sistema_direcao`, `sistema_eletrico_painel`, `sistema_alimentacao`).
3. Registre o novo modelo no array `CARS_CATALOG` em `src/data/cars/index.ts`.
4. Os scripts futuros de *web scraping* podem gerar diretamente arquivos JSON/TS aderentes às interfaces `CarModel` / `CarSubsystem` / `UpgradeOption`.

### 2. Como substituir o modelo procedural por malhas `.glb` detalhadas

A arquitetura já prevê o contrato `ModelAssetConfig` dentro de `CarModel`:

```ts
modelAsset: {
  type: 'glb',
  glbUrl: '/models/vw-fusca-1970.glb',
  nodeMap: {
    carroceria_externa: 'carroceria_externa',
    sistema_direcao: 'sistema_direcao',
    sistema_eletrico_painel: 'sistema_eletrico_painel',
    sistema_alimentacao: 'sistema_alimentacao',
  },
}
```

Para plugar um `.glb` exportado do Blender:

1. Coloque o arquivo em `public/models/<veiculo>.glb`, organizando a hierarquia da cena no Blender com os 4 grupos exatos listados em `nodeMap`.
2. Crie um componente `GlbCarModel.tsx` utilizando `useGLTF(car.modelAsset.glbUrl)` do `@react-three/drei`.
3. Aplique material wireframe/translúcido ciano (com `raycast={() => null}`) nos meshes sob o nó `carroceria_externa` e conecte os handlers de `onPointerOver`, `onPointerOut` e `onClick` nos nós dos subsistemas mecânicos, mantendo exatamente a mesma lógica de `useFrame` para interpolar `explodeOffset * (blowUp / 100)`.

---

## Deploy no GitHub Pages

O projeto já está configurado com `base: './'` em `vite.config.ts`, manifesto PWA (`public/manifest.webmanifest`) e pipeline automático em `.github/workflows/deploy.yml`.

1. **Conecte e envie para o seu repositório no GitHub:**
   ```bash
   git remote add origin https://github.com/<seu-usuario>/<seu-repositorio>.git
   git push -u origin main
   ```
2. **Ative o GitHub Pages via GitHub Actions:**
   - No repositório do GitHub, acesse **Settings → Pages**.
   - Em **Build and deployment → Source**, selecione **GitHub Actions**.
3. **Publicação automática:**
   - Cada `push` na branch `main` (ou execução manual via `workflow_dispatch`) dispara o workflow `.github/workflows/deploy.yml`, realiza `npm ci && npm run build` com Node 22 e publica `./dist` automaticamente.

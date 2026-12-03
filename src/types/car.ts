/**
 * Interfaces genéricas para o catálogo técnico RetroCAD BR.
 * Projetadas para suportar múltiplos clássicos nacionais, ingestão via scripts
 * de web scraping e futura substituição de malhas procedurais por arquivos .glb.
 */

export type SubsystemId =
  | 'carroceria_externa'
  | 'sistema_direcao'
  | 'sistema_eletrico_painel'
  | 'sistema_alimentacao';

export type SystemFilter =
  | 'all'
  | 'sistema_direcao'
  | 'sistema_eletrico_painel'
  | 'sistema_alimentacao';

export type DifficultyLevel = 'Baixo' | 'Médio' | 'Alto';

export type WearSeverity = 'alta' | 'media' | 'baixa';

export type Vector3Tuple = [number, number, number];

export interface CostEstimate {
  partsMin: number;
  partsMax: number;
  laborMin: number;
  laborMax: number;
  currency: 'BRL';
}

export interface TechnicalSpecItem {
  label: string;
  value: string;
}

export interface CriticalWearPoint {
  title: string;
  detail: string;
  severity: WearSeverity;
}

export interface PurchaseOption {
  id: string;
  title: string;
  store: string;
  url: string;
  price?: number;
  priceRange?: { min: number; max: number };
  listingType: 'product' | 'marketplace';
  badge?: string;
  scrapedAt?: string;
}

export interface OemSpecification {
  partName: string;
  oemCode: string;
  summary: string;
  specs: TechnicalSpecItem[];
  criticalWearPoints: CriticalWearPoint[];
  purchaseOptions?: PurchaseOption[];
}

export interface UpgradeOption {
  id: string;
  name: string;
  tagline: string;
  description: string;
  donorParts: string[];
  requiredAdaptations: string[];
  cost: CostEstimate;
  difficulty: DifficultyLevel;
  benefits: string[];
  notes?: string;
  purchaseOptions?: PurchaseOption[];
}

export interface CarSubsystem {
  id: SubsystemId;
  /** Nome exato do grupo hierárquico no Three.js / arquivo .glb */
  groupName: SubsystemId;
  label: string;
  shortLabel: string;
  category: string;
  /** Cor hex usada no highlight 3D, guias de explosão e badges da UI */
  accentColor: string;
  /** Vetor de deslocamento (x, y, z) em metros quando Blow-up = 100% */
  explodeOffset: Vector3Tuple;
  /** Ponto de ancoragem 3D no chassi (em metros) para linhas-guia e tags */
  anchorPoint: Vector3Tuple;
  /** Define se o grupo intercepta raycasting no viewport 3D (false para carroceria X-ray) */
  interactiveIn3D: boolean;
  oem: OemSpecification;
  upgrades: UpgradeOption[];
}

export interface ModelAssetConfig {
  type: 'procedural' | 'glb';
  /** Caminho público do arquivo .glb quando type === 'glb' */
  glbUrl?: string;
  /** Mapeamento dos nós internos do .glb para os SubsystemId padrão */
  nodeMap?: Partial<Record<SubsystemId, string>>;
}

export interface CarModel {
  id: string;
  brand: string;
  name: string;
  years: string;
  chassisCode: string;
  status: 'available' | 'coming_soon';
  description: string;
  modelAsset: ModelAssetConfig;
  baseSpecs: TechnicalSpecItem[];
  subsystems: CarSubsystem[];
}

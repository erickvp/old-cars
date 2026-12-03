import type { CostEstimate, DifficultyLevel, UpgradeOption, WearSeverity } from '../types/car';

const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
});

const brlDetailedFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatBRL(value: number): string {
  return brlFormatter.format(value);
}

export function formatBRLDetailed(value: number): string {
  return brlDetailedFormatter.format(value);
}

export function formatDatePTBR(isoDate?: string): string | null {
  if (!isoDate) return null;
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString('pt-BR');
}

export function formatRangeBRL(min: number, max: number): string {
  if (min === max) return formatBRL(min);
  return `${formatBRL(min)} – ${formatBRL(max)}`;
}

export function getUpgradeTotalRange(cost: CostEstimate): { min: number; max: number } {
  return {
    min: cost.partsMin + cost.laborMin,
    max: cost.partsMax + cost.laborMax,
  };
}

export function sumUpgradesCost(upgrades: UpgradeOption[]): {
  partsMin: number;
  partsMax: number;
  laborMin: number;
  laborMax: number;
  totalMin: number;
  totalMax: number;
} {
  return upgrades.reduce(
    (acc, item) => {
      acc.partsMin += item.cost.partsMin;
      acc.partsMax += item.cost.partsMax;
      acc.laborMin += item.cost.laborMin;
      acc.laborMax += item.cost.laborMax;
      acc.totalMin += item.cost.partsMin + item.cost.laborMin;
      acc.totalMax += item.cost.partsMax + item.cost.laborMax;
      return acc;
    },
    {
      partsMin: 0,
      partsMax: 0,
      laborMin: 0,
      laborMax: 0,
      totalMin: 0,
      totalMax: 0,
    },
  );
}

export function getDifficultyBadgeStyle(difficulty: DifficultyLevel): string {
  switch (difficulty) {
    case 'Baixo':
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35';
    case 'Médio':
      return 'bg-amber-500/15 text-amber-300 border-amber-500/35';
    case 'Alto':
      return 'bg-rose-500/15 text-rose-300 border-rose-500/35';
  }
}

export function getSeverityBadgeStyle(severity: WearSeverity): {
  label: string;
  className: string;
} {
  switch (severity) {
    case 'alta':
      return {
        label: 'Crítico',
        className: 'bg-rose-500/15 text-rose-300 border-rose-500/35',
      };
    case 'media':
      return {
        label: 'Atenção',
        className: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
      };
    case 'baixa':
      return {
        label: 'Preventivo',
        className: 'bg-sky-500/15 text-sky-300 border-sky-500/35',
      };
  }
}

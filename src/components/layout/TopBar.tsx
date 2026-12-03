import { Car, ChevronDown, Compass, Calculator, Layers } from 'lucide-react';
import type { CarModel, UpgradeOption } from '../../types/car';
import { formatRangeBRL, sumUpgradesCost } from '../../utils/format';

interface TopBarProps {
  cars: CarModel[];
  selectedCar: CarModel;
  onSelectCar: (carId: string) => void;
  selectedUpgrades: UpgradeOption[];
  onOpenBudgetOverview: () => void;
}

export function TopBar({
  cars,
  selectedCar,
  onSelectCar,
  selectedUpgrades,
  onOpenBudgetOverview,
}: TopBarProps) {
  const totals = sumUpgradesCost(selectedUpgrades);

  return (
    <header className="z-20 flex h-14 shrink-0 items-center justify-between border-b border-sky-500/20 bg-[#070d18]/95 px-4 backdrop-blur-md">
      {/* Identidade RetroCAD BR */}
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-sky-400/35 bg-sky-500/10 text-sky-300 shadow-[0_0_16px_rgba(56,189,248,0.18)]">
          <Compass className="h-5 w-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-bold tracking-wide text-slate-100 sm:text-base">
              RetroCAD <span className="text-sky-400">BR</span>
            </h1>
            <span className="hidden rounded border border-sky-500/30 bg-sky-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-sky-300 sm:inline-block">
              MVP v0.1 // BLUEPRINT
            </span>
          </div>
          <p className="hidden text-[11px] text-slate-400 md:block">
            Engenharia Reversa, Catálogo OEM &amp; Planejamento Restomod
          </p>
        </div>
      </div>

      {/* Seletor de Veículo + Resumo de Orçamento */}
      <div className="flex items-center gap-3">
        <div className="relative flex items-center">
          <Car className="pointer-events-none absolute left-2.5 h-4 w-4 text-sky-400" />
          <select
            aria-label="Selecionar modelo de veículo"
            value={selectedCar.id}
            onChange={(e) => onSelectCar(e.target.value)}
            className="h-9 cursor-pointer appearance-none rounded-lg border border-sky-500/30 bg-[#0b1424] pl-8 pr-8 text-xs font-medium text-slate-100 outline-none transition hover:border-sky-400/60 focus:border-sky-400 sm:text-sm"
          >
            {cars.map((car) => (
              <option
                key={car.id}
                value={car.id}
                disabled={car.status === 'coming_soon'}
              >
                {car.brand} {car.name} ({car.years})
                {car.status === 'coming_soon' ? ' — Em breve' : ''}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 h-4 w-4 text-slate-400" />
        </div>

        <button
          type="button"
          onClick={onOpenBudgetOverview}
          title="Ver resumo do projeto Restomod"
          className="flex h-9 items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 text-xs font-medium text-emerald-200 transition hover:border-emerald-400/60 hover:bg-emerald-500/15"
        >
          {selectedUpgrades.length > 0 ? (
            <Calculator className="h-4 w-4 text-emerald-400" />
          ) : (
            <Layers className="h-4 w-4 text-emerald-400" />
          )}
          <span className="hidden sm:inline">Projeto:</span>
          <span className="font-mono font-semibold text-emerald-300">
            {selectedUpgrades.length} {selectedUpgrades.length === 1 ? 'item' : 'itens'}
          </span>
          {selectedUpgrades.length > 0 && (
            <span className="hidden border-l border-emerald-500/30 pl-2 font-mono text-[11px] text-emerald-100 lg:inline">
              {formatRangeBRL(totals.totalMin, totals.totalMax)}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}

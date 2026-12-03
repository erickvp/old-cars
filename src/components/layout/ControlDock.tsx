import { Eye, EyeOff, Expand, RotateCcw } from 'lucide-react';
import type { SystemFilter } from '../../types/car';

interface ControlDockProps {
  blowUp: number;
  onBlowUpChange: (value: number) => void;
  activeFilter: SystemFilter;
  onFilterChange: (filter: SystemFilter) => void;
  wireframeOpacity: number;
  onWireframeOpacityChange: (value: number) => void;
  showBody: boolean;
  onToggleBody: () => void;
  onResetCamera: () => void;
}

const FILTER_OPTIONS: Array<{
  id: SystemFilter;
  label: string;
  dotColor?: string;
}> = [
  { id: 'all', label: 'Todos' },
  { id: 'sistema_direcao', label: 'Direção', dotColor: '#f59e0b' },
  { id: 'sistema_eletrico_painel', label: 'Elétrica / Painel', dotColor: '#a855f7' },
  { id: 'sistema_alimentacao', label: 'Motor / Alimentação', dotColor: '#f43f5e' },
];

export function ControlDock({
  blowUp,
  onBlowUpChange,
  activeFilter,
  onFilterChange,
  wireframeOpacity,
  onWireframeOpacityChange,
  showBody,
  onToggleBody,
  onResetCamera,
}: ControlDockProps) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex justify-center px-3">
      <div className="pointer-events-auto flex w-full max-w-4xl flex-col gap-3 rounded-xl border border-sky-500/25 bg-[#070d18]/90 p-3 shadow-[0_12px_40px_rgba(0,0,0,0.65)] backdrop-blur-md">
        {/* Linha 1: Slider de Blow-up + Controle Wireframe + Reset Câmera */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Slider de Blow-up */}
          <div className="flex min-w-[230px] flex-1 items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-300">
              <Expand className="h-4 w-4" />
              <span>Blow-up</span>
            </div>
            <input
              aria-label="Controle de vista explodida (Blow-up)"
              type="range"
              min={0}
              max={100}
              step={1}
              value={blowUp}
              onChange={(e) => onBlowUpChange(Number(e.target.value))}
              className="cad-slider flex-1"
            />
            <span className="w-11 text-right font-mono text-xs font-bold text-sky-200">
              {blowUp}%
            </span>
            <div className="hidden items-center gap-1 sm:flex">
              {[0, 50, 100].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onBlowUpChange(preset)}
                  className={`rounded px-1.5 py-0.5 font-mono text-[10px] transition ${
                    blowUp === preset
                      ? 'border border-sky-400/60 bg-sky-500/20 text-sky-200'
                      : 'border border-slate-700/70 bg-slate-900/70 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {preset}%
                </button>
              ))}
            </div>
          </div>

          <div className="hidden h-5 w-px bg-slate-700/80 md:block" />

          {/* Wireframe Carroceria + Reset Câmera */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleBody}
              title={showBody ? 'Ocultar carroceria wireframe' : 'Mostrar carroceria wireframe'}
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                showBody
                  ? 'border-sky-500/40 bg-sky-500/15 text-sky-200'
                  : 'border-slate-700 bg-slate-900/70 text-slate-400 hover:text-slate-200'
              }`}
            >
              {showBody ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">Carroceria</span>
            </button>

            <div className="flex items-center gap-2">
              <input
                aria-label="Opacidade do wireframe da carroceria"
                type="range"
                min={0}
                max={100}
                step={5}
                disabled={!showBody}
                value={wireframeOpacity}
                onChange={(e) => onWireframeOpacityChange(Number(e.target.value))}
                className="cad-slider w-20 disabled:opacity-40"
              />
              <span className="w-8 font-mono text-[11px] text-slate-300">
                {showBody ? `${wireframeOpacity}%` : 'OFF'}
              </span>
            </div>

            <button
              type="button"
              onClick={onResetCamera}
              title="Resetar câmera para vista isométrica"
              className="flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/80 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-sky-400/50 hover:text-sky-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Reset</span>
            </button>
          </div>
        </div>

        {/* Linha 2: Filtro de Subsistemas */}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-800/90 pt-2">
          <span className="mr-1 font-mono text-[10px] uppercase tracking-wider text-slate-400">
            Filtro:
          </span>
          {FILTER_OPTIONS.map((option) => {
            const isActive = activeFilter === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onFilterChange(option.id)}
                className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                  isActive
                    ? 'border-sky-400/60 bg-sky-500/20 text-sky-100 shadow-[0_0_12px_rgba(56,189,248,0.18)]'
                    : 'border-slate-800 bg-[#0b1322]/80 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                {option.dotColor && (
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: option.dotColor }}
                  />
                )}
                <span>{option.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Cpu,
  Plus,
  Sparkles,
  Wrench,
  Check,
  Info,
} from 'lucide-react';
import type { CarModel, CarSubsystem, SubsystemId } from '../../types/car';
import {
  formatRangeBRL,
  getDifficultyBadgeStyle,
  getSeverityBadgeStyle,
  getUpgradeTotalRange,
  sumUpgradesCost,
} from '../../utils/format';
import { PurchaseOptionsList } from './PurchaseOptionsList';

export type SidebarTab = 'oem' | 'upgrades';

interface TechSidebarProps {
  car: CarModel;
  selectedSubsystem: CarSubsystem | null;
  activeTab: SidebarTab;
  selectedUpgradeIds: string[];
  onSelectSubsystem: (id: SubsystemId | null) => void;
  onTabChange: (tab: SidebarTab) => void;
  onToggleUpgradeInProject: (upgradeId: string) => void;
}

export function TechSidebar({
  car,
  selectedSubsystem,
  activeTab,
  selectedUpgradeIds,
  onSelectSubsystem,
  onTabChange,
  onToggleUpgradeInProject,
}: TechSidebarProps) {
  const allUpgrades = car.subsystems.flatMap((s) =>
    s.upgrades.map((u) => ({ subsystem: s, upgrade: u })),
  );
  const projectItems = allUpgrades.filter((item) =>
    selectedUpgradeIds.includes(item.upgrade.id),
  );
  const projectTotals = sumUpgradesCost(projectItems.map((i) => i.upgrade));

  return (
    <aside className="cad-grid-bg flex h-[44vh] w-full shrink-0 flex-col border-t border-sky-500/20 lg:h-full lg:w-[430px] lg:border-l lg:border-t-0 xl:w-[460px]">
      {/* Navegação Rápida de Subsistemas */}
      <div className="border-b border-sky-500/20 bg-[#070d18]/90 px-3 py-2.5">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-sky-400">
            Inspetor Técnico
          </span>
          {selectedSubsystem && (
            <button
              type="button"
              onClick={() => onSelectSubsystem(null)}
              className="flex items-center gap-1 text-[11px] text-slate-400 transition hover:text-sky-300"
            >
              <ArrowLeft className="h-3 w-3" />
              Visão Geral
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {car.subsystems.map((sub) => {
            const isActive = selectedSubsystem?.id === sub.id;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => onSelectSubsystem(sub.id)}
                className={`flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-medium transition ${
                  isActive
                    ? 'border-sky-400/70 bg-sky-500/20 text-white'
                    : 'border-slate-800 bg-[#0b1322]/90 text-slate-300 hover:border-slate-700 hover:text-white'
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: sub.accentColor }}
                />
                {sub.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Conteúdo Principal Scrollável */}
      <div className="cad-scroll flex-1 overflow-y-auto p-4">
        {!selectedSubsystem ? (
          <div className="space-y-5">
            {/* Resumo do Veículo */}
            <div className="rounded-xl border border-sky-500/25 bg-[#0a1324]/85 p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-sky-400">
                    {car.chassisCode}
                  </span>
                  <h2 className="mt-0.5 text-lg font-bold text-slate-100">
                    {car.brand} {car.name}
                  </h2>
                  <p className="font-mono text-xs text-slate-400">
                    Anos-modelo: {car.years}
                  </p>
                </div>
                <span className="rounded border border-emerald-500/35 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                  ATIVO
                </span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-300">
                {car.description}
              </p>

              <div className="mt-3 flex items-center gap-2 rounded-lg border border-sky-500/20 bg-sky-500/5 px-3 py-2 text-xs text-sky-200">
                <Info className="h-4 w-4 shrink-0 text-sky-400" />
                <span>
                  Clique em qualquer subsistema colorido no modelo 3D ou escolha uma
                  seção acima para analisar ficha OEM e upgrades.
                </span>
              </div>
            </div>

            {/* Ficha Técnica Base */}
            <div>
              <h3 className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Especificações Base do Chassi
              </h3>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {car.baseSpecs.map((spec) => (
                  <div
                    key={spec.label}
                    className="rounded-lg border border-slate-800/90 bg-[#0a1220]/90 px-3 py-2"
                  >
                    <div className="text-[10px] uppercase tracking-wide text-slate-400">
                      {spec.label}
                    </div>
                    <div className="mt-0.5 font-mono text-xs font-medium text-slate-100">
                      {spec.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Lista de Subsistemas Catalogados */}
            <div>
              <h3 className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Subsistemas Mapeados ({car.subsystems.length})
              </h3>
              <div className="space-y-2">
                {car.subsystems.map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => onSelectSubsystem(sub.id)}
                    className="flex w-full items-center justify-between rounded-xl border border-slate-800 bg-[#0a1220]/90 p-3 text-left transition hover:border-sky-400/50 hover:bg-[#0d182b]"
                  >
                    <div className="min-w-0 pr-3">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: sub.accentColor }}
                        />
                        <span className="truncate text-sm font-semibold text-slate-100">
                          {sub.label}
                        </span>
                      </div>
                      <p className="mt-1 truncate font-mono text-[11px] text-slate-400">
                        {sub.oem.oemCode} · {sub.upgrades.length} upgrades restomod
                      </p>
                    </div>
                    <span className="shrink-0 rounded border border-sky-500/30 bg-sky-500/10 px-2 py-1 font-mono text-[10px] text-sky-300">
                      Abrir
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Resumo do Planejamento Restomod */}
            <div className="rounded-xl border border-emerald-500/25 bg-[#091620]/90 p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-300">
                  Orçamento do Projeto Restomod
                </h3>
                <span className="font-mono text-xs text-emerald-200">
                  {projectItems.length} selecionados
                </span>
              </div>
              {projectItems.length === 0 ? (
                <p className="mt-2 text-xs text-slate-400">
                  Nenhum upgrade adicionado ainda. Abra a aba{' '}
                  <strong className="text-slate-200">Upgrades (Restomod)</strong> de
                  qualquer subsistema para montar seu orçamento estimado.
                </p>
              ) : (
                <div className="mt-3 space-y-2.5">
                  <div className="space-y-1.5">
                    {projectItems.map(({ subsystem, upgrade }) => (
                      <div
                        key={upgrade.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#060d18]/80 px-2.5 py-1.5 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="truncate font-medium text-slate-100">
                            {upgrade.name}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {subsystem.shortLabel}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onToggleUpgradeInProject(upgrade.id)}
                          className="shrink-0 rounded border border-rose-500/30 px-1.5 py-0.5 text-[10px] text-rose-300 hover:bg-rose-500/15"
                        >
                          Remover
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-emerald-500/20 pt-2.5 text-xs">
                    <div className="flex justify-between text-slate-300">
                      <span>Peças estimadas:</span>
                      <span className="font-mono">
                        {formatRangeBRL(projectTotals.partsMin, projectTotals.partsMax)}
                      </span>
                    </div>
                    <div className="mt-1 flex justify-between text-slate-300">
                      <span>Mão de obra estimada:</span>
                      <span className="font-mono">
                        {formatRangeBRL(projectTotals.laborMin, projectTotals.laborMax)}
                      </span>
                    </div>
                    <div className="mt-2 flex justify-between text-sm font-bold text-emerald-300">
                      <span>Total Estimado:</span>
                      <span className="font-mono">
                        {formatRangeBRL(projectTotals.totalMin, projectTotals.totalMax)}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Cabeçalho do Subsistema Selecionado */}
            <div className="rounded-xl border border-sky-500/25 bg-[#0a1324]/90 p-3.5">
              <div className="flex items-center gap-2">
                <span
                  className="h-3 w-3 rounded-full shadow-sm"
                  style={{ backgroundColor: selectedSubsystem.accentColor }}
                />
                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  {selectedSubsystem.category}
                </span>
              </div>
              <h2 className="mt-1 text-base font-bold text-slate-100">
                {selectedSubsystem.label}
              </h2>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <span className="rounded border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 font-mono text-[11px] text-sky-300">
                  REF: {selectedSubsystem.oem.oemCode}
                </span>
                <span className="rounded border border-slate-700 bg-slate-900/70 px-2 py-0.5 font-mono text-[11px] text-slate-400">
                  Grupo: {selectedSubsystem.groupName}
                </span>
              </div>
            </div>

            {/* Abas: Especificação Original (OEM) vs Alternativas de Upgrade (Restomod) */}
            <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-800 bg-[#060c17] p-1">
              <button
                type="button"
                onClick={() => onTabChange('oem')}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                  activeTab === 'oem'
                    ? 'bg-sky-500/20 text-sky-200 shadow-[inset_0_0_0_1px_rgba(56,189,248,0.45)]'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Wrench className="h-3.5 w-3.5" />
                <span>Original (OEM)</span>
              </button>
              <button
                type="button"
                onClick={() => onTabChange('upgrades')}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                  activeTab === 'upgrades'
                    ? 'bg-emerald-500/20 text-emerald-200 shadow-[inset_0_0_0_1px_rgba(16,185,129,0.45)]'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Upgrades ({selectedSubsystem.upgrades.length})</span>
              </button>
            </div>

            {/* Conteúdo da Aba OEM */}
            {activeTab === 'oem' ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-800 bg-[#0a1220]/90 p-3.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-sky-400">
                    Conjunto Original
                  </div>
                  <h3 className="mt-1 text-sm font-bold text-slate-100">
                    {selectedSubsystem.oem.partName}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    {selectedSubsystem.oem.summary}
                  </p>
                </div>

                {/* Tabela Técnica OEM */}
                <div>
                  <h4 className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Parâmetros &amp; Especificações OEM
                  </h4>
                  <div className="divide-y divide-slate-800/80 rounded-xl border border-slate-800 bg-[#0a1220]/90">
                    {selectedSubsystem.oem.specs.map((spec) => (
                      <div
                        key={spec.label}
                        className="flex items-start justify-between gap-3 px-3.5 py-2 text-xs"
                      >
                        <span className="text-slate-400">{spec.label}</span>
                        <span className="text-right font-mono font-medium text-slate-100">
                          {spec.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Onde Comprar Peças OEM / Reposição */}
                <PurchaseOptionsList
                  title="Onde Comprar (Peças OEM / Reposição)"
                  options={selectedSubsystem.oem.purchaseOptions}
                />

                {/* Pontos Críticos de Desgaste */}
                <div>
                  <h4 className="mb-2 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Pontos Críticos de Desgaste &amp; Manutenção
                  </h4>
                  <div className="space-y-2">
                    {selectedSubsystem.oem.criticalWearPoints.map((point) => {
                      const sev = getSeverityBadgeStyle(point.severity);
                      return (
                        <div
                          key={point.title}
                          className="rounded-xl border border-slate-800 bg-[#0a1220]/90 p-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-100">
                              {point.title}
                            </span>
                            <span
                              className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium ${sev.className}`}
                            >
                              {sev.label}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                            {point.detail}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              /* Conteúdo da Aba Upgrades (Restomod) */
              <div className="space-y-3.5">
                {selectedSubsystem.upgrades.map((upgrade) => {
                  const totalRange = getUpgradeTotalRange(upgrade.cost);
                  const isAdded = selectedUpgradeIds.includes(upgrade.id);

                  return (
                    <div
                      key={upgrade.id}
                      className={`rounded-xl border p-4 transition ${
                        isAdded
                          ? 'border-emerald-500/50 bg-[#091a20]/90'
                          : 'border-slate-800 bg-[#0a1220]/95'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-bold text-slate-100">
                            {upgrade.name}
                          </h3>
                          <p className="mt-0.5 text-xs font-medium text-sky-300">
                            {upgrade.tagline}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${getDifficultyBadgeStyle(
                            upgrade.difficulty,
                          )}`}
                        >
                          Dif: {upgrade.difficulty}
                        </span>
                      </div>

                      <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                        {upgrade.description}
                      </p>

                      {/* Benefícios */}
                      <div className="mt-3 space-y-1">
                        {upgrade.benefits.map((benefit) => (
                          <div
                            key={benefit}
                            className="flex items-start gap-1.5 text-[11px] text-emerald-300/90"
                          >
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                            <span>{benefit}</span>
                          </div>
                        ))}
                      </div>

                      {/* Peças Doadoras / Compatíveis */}
                      <div className="mt-3 rounded-lg border border-slate-800/90 bg-[#060c16] p-2.5">
                        <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-sky-400">
                          <Cpu className="h-3 w-3" />
                          Peças Doadoras / Compatíveis
                        </div>
                        <ul className="space-y-1 text-xs text-slate-200">
                          {upgrade.donorParts.map((part) => (
                            <li key={part} className="flex items-start gap-1.5">
                              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-sky-400" />
                              <span>{part}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Insumos e Adaptações Necessárias */}
                      <div className="mt-2.5 rounded-lg border border-slate-800/90 bg-[#060c16] p-2.5">
                        <div className="mb-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                          Insumos e Adaptações Necessárias
                        </div>
                        <ul className="space-y-1 text-xs text-slate-300">
                          {upgrade.requiredAdaptations.map((item) => (
                            <li key={item} className="flex items-start gap-1.5">
                              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-400" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {upgrade.notes && (
                        <p className="mt-2 rounded border border-amber-500/20 bg-amber-500/5 px-2.5 py-1.5 text-[11px] text-amber-200/90">
                          Nota técnica: {upgrade.notes}
                        </p>
                      )}

                      {/* Opções de Compra Online */}
                      {upgrade.purchaseOptions && upgrade.purchaseOptions.length > 0 && (
                        <div className="mt-3">
                          <PurchaseOptionsList
                            title="Opções de Compra Online"
                            options={upgrade.purchaseOptions}
                          />
                        </div>
                      )}

                      {/* Estimativa de Custo + Botão Adicionar */}
                      <div className="mt-3 flex flex-col gap-2.5 border-t border-slate-800 pt-3">
                        <div className="grid grid-cols-2 gap-2 text-[11px]">
                          <div className="rounded bg-[#060c16] px-2.5 py-1.5">
                            <span className="block text-slate-400">Peças</span>
                            <span className="font-mono font-semibold text-slate-200">
                              {formatRangeBRL(
                                upgrade.cost.partsMin,
                                upgrade.cost.partsMax,
                              )}
                            </span>
                          </div>
                          <div className="rounded bg-[#060c16] px-2.5 py-1.5">
                            <span className="block text-slate-400">Mão de Obra</span>
                            <span className="font-mono font-semibold text-slate-200">
                              {formatRangeBRL(
                                upgrade.cost.laborMin,
                                upgrade.cost.laborMax,
                              )}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <span className="text-[10px] uppercase tracking-wider text-slate-400">
                              Estimativa Total
                            </span>
                            <div className="font-mono text-sm font-bold text-emerald-300">
                              {formatRangeBRL(totalRange.min, totalRange.max)}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => onToggleUpgradeInProject(upgrade.id)}
                            className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                              isAdded
                                ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
                                : 'border-sky-400/50 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25'
                            }`}
                          >
                            {isAdded ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                No Projeto
                              </>
                            ) : (
                              <>
                                <Plus className="h-3.5 w-3.5" />
                                Adicionar ao Projeto
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}

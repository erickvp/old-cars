import { useMemo, useState } from 'react';
import { CARS_CATALOG, getCarById } from './data/cars';
import type { SubsystemId, SystemFilter } from './types/car';
import { TopBar } from './components/layout/TopBar';
import { ControlDock } from './components/layout/ControlDock';
import { TechSidebar, type SidebarTab } from './components/layout/TechSidebar';
import { CarScene } from './components/viewer/CarScene';

export function App() {
  const [selectedCarId, setSelectedCarId] = useState<string>(CARS_CATALOG[0].id);
  const [selectedSubsystemId, setSelectedSubsystemId] = useState<SubsystemId | null>(null);
  const [hoveredSubsystemId, setHoveredSubsystemId] = useState<SubsystemId | null>(null);
  const [blowUp, setBlowUp] = useState<number>(0);
  const [activeFilter, setActiveFilter] = useState<SystemFilter>('all');
  const [wireframeOpacity, setWireframeOpacity] = useState<number>(65);
  const [showBody, setShowBody] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<SidebarTab>('oem');
  const [selectedUpgradesByCar, setSelectedUpgradesByCar] = useState<
    Record<string, string[]>
  >({});
  const [resetCameraTrigger, setResetCameraTrigger] = useState<number>(0);

  const selectedCar = useMemo(() => getCarById(selectedCarId), [selectedCarId]);

  const selectedUpgradeIds = useMemo(
    () => selectedUpgradesByCar[selectedCar.id] ?? [],
    [selectedUpgradesByCar, selectedCar.id],
  );

  const selectedSubsystem = useMemo(
    () =>
      selectedCar.subsystems.find((sub) => sub.id === selectedSubsystemId) ?? null,
    [selectedCar, selectedSubsystemId],
  );

  const selectedUpgrades = useMemo(() => {
    const all = selectedCar.subsystems.flatMap((sub) => sub.upgrades);
    return all.filter((u) => selectedUpgradeIds.includes(u.id));
  }, [selectedCar, selectedUpgradeIds]);

  const handleSelectCar = (carId: string) => {
    setSelectedCarId(carId);
    setSelectedSubsystemId(null);
    setHoveredSubsystemId(null);
    setActiveFilter('all');
    setResetCameraTrigger((n) => n + 1);
  };

  const handleFilterChange = (filter: SystemFilter) => {
    setActiveFilter(filter);
    if (filter !== 'all') {
      setSelectedSubsystemId(filter);
    }
  };

  const handleSelectSubsystem = (id: SubsystemId | null) => {
    setSelectedSubsystemId(id);
  };

  const handleToggleUpgradeInProject = (upgradeId: string) => {
    setSelectedUpgradesByCar((prev) => {
      const current = prev[selectedCar.id] ?? [];
      const updated = current.includes(upgradeId)
        ? current.filter((item) => item !== upgradeId)
        : [...current, upgradeId];
      return { ...prev, [selectedCar.id]: updated };
    });
  };

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#060b14] text-slate-100">
      <TopBar
        cars={CARS_CATALOG}
        selectedCar={selectedCar}
        onSelectCar={handleSelectCar}
        selectedUpgrades={selectedUpgrades}
        onOpenBudgetOverview={() => setSelectedSubsystemId(null)}
      />

      <main className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Viewport 3D + Barra Flutuante Inferior */}
        <section className="relative min-h-0 flex-1">
          <CarScene
            car={selectedCar}
            blowUp={blowUp}
            activeFilter={activeFilter}
            wireframeOpacity={wireframeOpacity}
            showBody={showBody}
            selectedSubsystemId={selectedSubsystemId}
            hoveredSubsystemId={hoveredSubsystemId}
            resetCameraTrigger={resetCameraTrigger}
            onSelectSubsystem={(id) => handleSelectSubsystem(id)}
            onHoverSubsystem={setHoveredSubsystemId}
          />

          <ControlDock
            blowUp={blowUp}
            onBlowUpChange={setBlowUp}
            activeFilter={activeFilter}
            onFilterChange={handleFilterChange}
            wireframeOpacity={wireframeOpacity}
            onWireframeOpacityChange={setWireframeOpacity}
            showBody={showBody}
            onToggleBody={() => setShowBody((prev) => !prev)}
            onResetCamera={() => setResetCameraTrigger((n) => n + 1)}
          />
        </section>

        {/* Painel Lateral Técnico OEM & Restomod */}
        <TechSidebar
          car={selectedCar}
          selectedSubsystem={selectedSubsystem}
          activeTab={activeTab}
          selectedUpgradeIds={selectedUpgradeIds}
          onSelectSubsystem={handleSelectSubsystem}
          onTabChange={setActiveTab}
          onToggleUpgradeInProject={handleToggleUpgradeInProject}
        />
      </main>
    </div>
  );
}

export default App;

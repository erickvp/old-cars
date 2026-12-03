import { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Grid, Lightformer, Line, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import type { CarModel, SubsystemId, SystemFilter } from '../../types/car';
import { FuscaProceduralModel } from './models/FuscaProceduralModel';
import { ClassicFrontEngineModel } from './models/ClassicFrontEngineModel';
import { FRONT_ENGINE_PRESETS } from './models/frontEnginePresets';

interface CarSceneProps {
  car: CarModel;
  blowUp: number;
  activeFilter: SystemFilter;
  wireframeOpacity: number;
  showBody: boolean;
  selectedSubsystemId: SubsystemId | null;
  hoveredSubsystemId: SubsystemId | null;
  resetCameraTrigger: number;
  onSelectSubsystem: (id: SubsystemId) => void;
  onHoverSubsystem: (id: SubsystemId | null) => void;
}

const DEFAULT_CAMERA_POS = new THREE.Vector3(3.55, 1.95, 3.55);
const DEFAULT_TARGET = new THREE.Vector3(0, 0.55, 0);

function getFootprintCorners(halfWidth: number, halfLength: number): Array<Array<[number, number, number]>> {
  const arm = 0.24;
  return [
    [
      [halfWidth - arm, 0.008, halfLength],
      [halfWidth, 0.008, halfLength],
      [halfWidth, 0.008, halfLength - arm],
    ],
    [
      [-halfWidth + arm, 0.008, halfLength],
      [-halfWidth, 0.008, halfLength],
      [-halfWidth, 0.008, halfLength - arm],
    ],
    [
      [halfWidth - arm, 0.008, -halfLength],
      [halfWidth, 0.008, -halfLength],
      [halfWidth, 0.008, -halfLength + arm],
    ],
    [
      [-halfWidth + arm, 0.008, -halfLength],
      [-halfWidth, 0.008, -halfLength],
      [-halfWidth, 0.008, -halfLength + arm],
    ],
  ];
}

interface CameraRigProps {
  resetTrigger: number;
}

function CameraRig({ resetTrigger }: CameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();
  const isResettingRef = useRef(false);

  useEffect(() => {
    if (resetTrigger > 0) {
      isResettingRef.current = true;
    }
  }, [resetTrigger]);

  useFrame((_, delta) => {
    if (!isResettingRef.current || !controlsRef.current) return;

    const factor = 1 - Math.exp(-7 * Math.min(delta, 0.05));
    camera.position.lerp(DEFAULT_CAMERA_POS, factor);
    controlsRef.current.target.lerp(DEFAULT_TARGET, factor);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(DEFAULT_CAMERA_POS) < 0.03 &&
      controlsRef.current.target.distanceTo(DEFAULT_TARGET) < 0.03
    ) {
      camera.position.copy(DEFAULT_CAMERA_POS);
      controlsRef.current.target.copy(DEFAULT_TARGET);
      controlsRef.current.update();
      isResettingRef.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      target={[0, 0.55, 0]}
      enableDamping
      dampingFactor={0.07}
      minDistance={2.1}
      maxDistance={10.5}
      maxPolarAngle={Math.PI / 2 - 0.04}
      onStart={() => {
        isResettingRef.current = false;
      }}
    />
  );
}

/**
 * Palco 3D CAD / Blueprint: iluminação técnica, grid de referência e controles de órbita.
 */
export function CarScene({
  car,
  blowUp,
  activeFilter,
  wireframeOpacity,
  showBody,
  selectedSubsystemId,
  hoveredSubsystemId,
  resetCameraTrigger,
  onSelectSubsystem,
  onHoverSubsystem,
}: CarSceneProps) {
  const hoveredSub = car.subsystems.find((s) => s.id === hoveredSubsystemId);
  const selectedSub = car.subsystems.find((s) => s.id === selectedSubsystemId);
  const frontPreset = FRONT_ENGINE_PRESETS[car.id];
  const footprint = frontPreset?.footprint ?? { halfWidth: 0.82, halfLength: 2.08 };
  const footprintCorners = getFootprintCorners(footprint.halfWidth, footprint.halfLength);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#060b14]">
      {/* HUD Técnico Superior Esquerdo */}
      <div className="pointer-events-none absolute left-4 top-4 z-10 flex flex-col gap-2">
        <div className="flex items-center gap-2 rounded-lg border border-sky-500/25 bg-[#070d18]/80 px-3 py-1.5 backdrop-blur-md">
          <span className="h-2 w-2 animate-pulse rounded-full bg-sky-400" />
          <span className="font-mono text-[11px] font-semibold tracking-wider text-sky-300">
            VIEWPORT CAD // ISO 3/4
          </span>
          <span className="text-slate-600">|</span>
          <span className="font-mono text-[11px] text-slate-400">
            EXPLOSÃO: <strong className="text-sky-200">{blowUp}%</strong>
          </span>
        </div>

        <div className="hidden rounded-md border border-slate-800/80 bg-[#070d18]/70 px-2.5 py-1 text-[11px] text-slate-400 backdrop-blur-sm sm:block">
          Arrastar: Orbitar · Scroll: Zoom · Clique nas peças para inspecionar
        </div>

        {(hoveredSub || selectedSub) && (
          <div className="flex items-center gap-2 rounded-md border border-slate-700/70 bg-[#091120]/85 px-2.5 py-1 text-xs backdrop-blur-md">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{
                backgroundColor: (hoveredSub ?? selectedSub)?.accentColor,
              }}
            />
            <span className="text-slate-400">
              {hoveredSub ? 'Em foco:' : 'Selecionado:'}
            </span>
            <span className="font-medium text-slate-100">
              {(hoveredSub ?? selectedSub)?.shortLabel}
            </span>
          </div>
        )}
      </div>

      <Canvas
        dpr={[1, 2]}
        camera={{ position: [3.55, 1.95, 3.55], fov: 42, near: 0.1, far: 60 }}
        gl={{ antialias: true, alpha: false }}
        onPointerMissed={() => onHoverSubsystem(null)}
      >
        <color attach="background" args={['#060b14']} />
        <fog attach="fog" args={['#060b14', 11, 24]} />

        {/* Iluminação Técnica + Reflexos Metálicos CAD */}
        <ambientLight intensity={0.45} />
        <hemisphereLight args={['#38bdf8', '#090d16', 0.55]} />
        <directionalLight position={[5, 8, 5]} intensity={1.45} color="#f8fafc" />
        <directionalLight position={[-5, 4, -5]} intensity={0.7} color="#38bdf8" />
        <pointLight position={[0, 1.5, -2.6]} intensity={0.75} color="#f43f5e" distance={6} />

        <Environment resolution={256} frames={1}>
          <Lightformer
            form="rect"
            intensity={2.2}
            color="#e0f2fe"
            position={[0, 5, 2]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[6, 3, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.6}
            color="#38bdf8"
            position={[5, 2, 0]}
            rotation={[0, -Math.PI / 2, 0]}
            scale={[5, 2, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.3}
            color="#bae6fd"
            position={[-5, 2, -1]}
            rotation={[0, Math.PI / 2, 0]}
            scale={[5, 2, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.1}
            color="#f59e0b"
            position={[0, 1.5, -5]}
            rotation={[0, 0, 0]}
            scale={[4, 1.5, 1]}
          />
        </Environment>

        {/* Sombras suaves de contato no piso */}
        <ContactShadows
          position={[0, 0.004, 0]}
          opacity={0.55}
          scale={7.5}
          blur={2.2}
          far={2.4}
          resolution={256}
          frames={1}
          color="#020617"
        />

        {/* Grid CAD de Referência no Chão */}
        <Grid
          position={[0, 0, 0]}
          args={[20, 20]}
          cellSize={0.5}
          cellThickness={0.6}
          cellColor="#0f2744"
          sectionSize={2}
          sectionThickness={1.1}
          sectionColor="#1e4976"
          fadeDistance={18}
          fadeStrength={1.5}
          infiniteGrid
        />

        {/* Cantoneiras CAD delimitando o footprint do veículo + seta frontal */}
        {footprintCorners.map((pts, idx) => (
          <Line
            key={`footprint-${car.id}-${idx}`}
            points={pts}
            color="#38bdf8"
            lineWidth={1.2}
            transparent
            opacity={0.45}
          />
        ))}
        <group position={[0, 0.005, footprint.halfLength + 0.45]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.07, 0.09, 3]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.6} />
          </mesh>
        </group>

        {/* Modelo 3D Modular do Veículo */}
        {frontPreset ? (
          <ClassicFrontEngineModel
            key={car.id}
            preset={frontPreset}
            subsystems={car.subsystems}
            blowUp={blowUp}
            activeFilter={activeFilter}
            wireframeOpacity={wireframeOpacity}
            showBody={showBody}
            selectedSubsystemId={selectedSubsystemId}
            hoveredSubsystemId={hoveredSubsystemId}
            onSelectSubsystem={onSelectSubsystem}
            onHoverSubsystem={onHoverSubsystem}
          />
        ) : (
          <FuscaProceduralModel
            subsystems={car.subsystems}
            blowUp={blowUp}
            activeFilter={activeFilter}
            wireframeOpacity={wireframeOpacity}
            showBody={showBody}
            selectedSubsystemId={selectedSubsystemId}
            hoveredSubsystemId={hoveredSubsystemId}
            onSelectSubsystem={onSelectSubsystem}
            onHoverSubsystem={onHoverSubsystem}
          />
        )}

        <CameraRig resetTrigger={resetCameraTrigger} />
      </Canvas>
    </div>
  );
}

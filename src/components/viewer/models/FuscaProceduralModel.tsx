import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { CarSubsystem, SubsystemId, SystemFilter } from '../../../types/car';
import { FuscaBodyShell } from './FuscaBodyShell';
import { FuscaSteeringSystem } from './FuscaSteeringSystem';
import { FuscaElectricalSystem } from './FuscaElectricalSystem';
import { FuscaEngineSystem } from './FuscaEngineSystem';
import { ExplosionGuides } from '../ExplosionGuides';

interface FuscaProceduralModelProps {
  subsystems: CarSubsystem[];
  blowUp: number;
  activeFilter: SystemFilter;
  wireframeOpacity: number;
  showBody: boolean;
  selectedSubsystemId: SubsystemId | null;
  hoveredSubsystemId: SubsystemId | null;
  onSelectSubsystem: (id: SubsystemId) => void;
  onHoverSubsystem: (id: SubsystemId | null) => void;
}

/**
 * Montagem hierárquica modular do VW Fusca com 4 grupos nomeados:
 * - carroceria_externa
 * - sistema_direcao
 * - sistema_eletrico_painel
 * - sistema_alimentacao
 */
export function FuscaProceduralModel({
  subsystems,
  blowUp,
  activeFilter,
  wireframeOpacity,
  showBody,
  selectedSubsystemId,
  hoveredSubsystemId,
  onSelectSubsystem,
  onHoverSubsystem,
}: FuscaProceduralModelProps) {
  const bodyGroupRef = useRef<THREE.Group>(null);
  const steeringGroupRef = useRef<THREE.Group>(null);
  const electricalGroupRef = useRef<THREE.Group>(null);
  const engineGroupRef = useRef<THREE.Group>(null);

  const subsystemMap = subsystems.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<SubsystemId, CarSubsystem>,
  );

  // Atualiza cursor do mouse ao passar sobre subsistemas interativos
  useEffect(() => {
    document.body.style.cursor = hoveredSubsystemId ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hoveredSubsystemId]);

  // Interpolação suave independente de frame rate para a vista explodida (Blow-up)
  useFrame((_, delta) => {
    const t = blowUp / 100;
    const smoothFactor = 1 - Math.exp(-9 * Math.min(delta, 0.05));

    const targets: Array<[React.RefObject<THREE.Group | null>, SubsystemId]> = [
      [bodyGroupRef, 'carroceria_externa'],
      [steeringGroupRef, 'sistema_direcao'],
      [electricalGroupRef, 'sistema_eletrico_painel'],
      [engineGroupRef, 'sistema_alimentacao'],
    ];

    for (const [ref, id] of targets) {
      const group = ref.current;
      const sub = subsystemMap[id];
      if (!group || !sub) continue;

      const [ox, oy, oz] = sub.explodeOffset;
      group.position.x = THREE.MathUtils.lerp(group.position.x, ox * t, smoothFactor);
      group.position.y = THREE.MathUtils.lerp(group.position.y, oy * t, smoothFactor);
      group.position.z = THREE.MathUtils.lerp(group.position.z, oz * t, smoothFactor);
    }
  });

  const isDimmed = (id: SubsystemId) => activeFilter !== 'all' && activeFilter !== id;

  const hoveredSub = hoveredSubsystemId ? subsystemMap[hoveredSubsystemId] : null;
  const hoverLabelPosition: [number, number, number] | null = hoveredSub
    ? [
        hoveredSub.anchorPoint[0] + hoveredSub.explodeOffset[0] * (blowUp / 100),
        hoveredSub.anchorPoint[1] + hoveredSub.explodeOffset[1] * (blowUp / 100) + 0.34,
        hoveredSub.anchorPoint[2] + hoveredSub.explodeOffset[2] * (blowUp / 100),
      ]
    : null;

  return (
    <group>
      {/* 1. Carroceria Externa Wireframe / Raio-X */}
      <group ref={bodyGroupRef} name="carroceria_externa">
        <FuscaBodyShell
          wireframeOpacity={wireframeOpacity}
          visible={showBody}
          isHighlighted={selectedSubsystemId === 'carroceria_externa'}
        />
      </group>

      {/* 2. Sistema de Direção & Eixo Dianteiro */}
      <group ref={steeringGroupRef} name="sistema_direcao">
        <FuscaSteeringSystem
          isSelected={selectedSubsystemId === 'sistema_direcao'}
          isHovered={hoveredSubsystemId === 'sistema_direcao'}
          isDimmed={isDimmed('sistema_direcao')}
          accentColor={subsystemMap.sistema_direcao?.accentColor ?? '#f59e0b'}
          onSelect={() => onSelectSubsystem('sistema_direcao')}
          onHoverChange={(hovered) =>
            onHoverSubsystem(hovered ? 'sistema_direcao' : null)
          }
        />
      </group>

      {/* 3. Sistema Elétrico, Painel & Ignição */}
      <group ref={electricalGroupRef} name="sistema_eletrico_painel">
        <FuscaElectricalSystem
          isSelected={selectedSubsystemId === 'sistema_eletrico_painel'}
          isHovered={hoveredSubsystemId === 'sistema_eletrico_painel'}
          isDimmed={isDimmed('sistema_eletrico_painel')}
          accentColor={subsystemMap.sistema_eletrico_painel?.accentColor ?? '#a855f7'}
          onSelect={() => onSelectSubsystem('sistema_eletrico_painel')}
          onHoverChange={(hovered) =>
            onHoverSubsystem(hovered ? 'sistema_eletrico_painel' : null)
          }
        />
      </group>

      {/* 4. Motor Boxer & Sistema de Alimentação */}
      <group ref={engineGroupRef} name="sistema_alimentacao">
        <FuscaEngineSystem
          isSelected={selectedSubsystemId === 'sistema_alimentacao'}
          isHovered={hoveredSubsystemId === 'sistema_alimentacao'}
          isDimmed={isDimmed('sistema_alimentacao')}
          accentColor={subsystemMap.sistema_alimentacao?.accentColor ?? '#f43f5e'}
          onSelect={() => onSelectSubsystem('sistema_alimentacao')}
          onHoverChange={(hovered) =>
            onHoverSubsystem(hovered ? 'sistema_alimentacao' : null)
          }
        />
      </group>

      {/* Linhas-guia técnicas da vista explodida */}
      <ExplosionGuides
        subsystems={subsystems}
        blowUp={blowUp}
        activeFilter={activeFilter}
      />

      {/* Callout flutuante CAD ao passar o mouse em um subsistema */}
      {hoveredSub && hoverLabelPosition && (
        <Html position={hoverLabelPosition} center style={{ pointerEvents: 'none' }}>
          <div className="pointer-events-none select-none whitespace-nowrap rounded border border-sky-400/40 bg-[#060b14]/90 px-2.5 py-1 text-[11px] font-medium text-slate-100 shadow-lg backdrop-blur-md">
            <span
              className="mr-1.5 inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: hoveredSub.accentColor }}
            />
            {hoveredSub.shortLabel}
            <span className="ml-2 font-mono text-[10px] text-sky-300">
              {hoveredSub.oem.oemCode.split(' ')[0]}
            </span>
          </div>
        </Html>
      )}
    </group>
  );
}

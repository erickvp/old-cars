import { useEffect, useMemo } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import { createTubeFromPoints } from './geometryUtils';
import { createSubsystemMaterials } from './materialUtils';
import type { FrontEngineCarPreset } from './frontEnginePresets';

interface FrontSubsystemProps {
  preset: FrontEngineCarPreset;
  isSelected: boolean;
  isHovered: boolean;
  isDimmed: boolean;
  accentColor: string;
  onSelect: () => void;
  onHoverChange: (hovered: boolean) => void;
}

/**
 * Subsistema 3D Dianteiro: Painel horizontal com quadro de instrumentos multi-mostradores,
 * Multimídia 1-DIN, caixa de fusíveis, chicotes pelo túnel até lanternas traseiras,
 * bateria 12V no cofre dianteiro e alternador dianteiro.
 */
export function FrontEngineElectricalSystem({
  preset,
  isSelected,
  isHovered,
  isDimmed,
  accentColor,
  onSelect,
  onHoverChange,
}: FrontSubsystemProps) {
  const mat = createSubsystemMaterials(accentColor, isSelected, isHovered, isDimmed);

  const dashZ = preset.dashZ;
  const dashY = preset.dashY;
  const dashW = preset.dashHalfWidth;
  const battPos: [number, number, number] = [-dashW * 0.68, 0.56, preset.engineCenterZ + 0.25];
  const altPos: [number, number, number] = [0.22, 0.56, preset.engineCenterZ + 0.22];

  const { engineHarnessGeo, rearHarnessGeo } = useMemo(() => {
    const front = createTubeFromPoints(
      [
        [dashW * 0.62, dashY - 0.10, dashZ + 0.08],
        [dashW * 0.50, 0.68, dashZ + 0.35],
        [-dashW * 0.48, 0.64, preset.engineCenterZ + 0.05],
        battPos,
      ],
      0.011,
      20,
      8,
    );
    const rear = createTubeFromPoints(
      [
        [dashW * 0.62, dashY - 0.12, dashZ + 0.04],
        [dashW * 0.72, 0.32, dashZ - 0.15],
        [dashW * 0.72, 0.32, preset.wheelBaseRearZ],
        [dashW * 0.65, 0.60, preset.rearBumperZ + 0.16],
      ],
      0.01,
      24,
      8,
    );
    return { engineHarnessGeo: front, rearHarnessGeo: rear };
  }, [dashW, dashY, dashZ, preset.engineCenterZ, preset.wheelBaseRearZ, preset.rearBumperZ]);

  useEffect(() => {
    return () => {
      engineHarnessGeo.dispose();
      rearHarnessGeo.dispose();
    };
  }, [engineHarnessGeo, rearHarnessGeo]);

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHoverChange(true);
  };
  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHoverChange(false);
  };
  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect();
  };

  return (
    <group
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      {/* Tabelier / Painel frontal */}
      <group position={[0, dashY, dashZ]}>
        <mesh>
          <boxGeometry args={[dashW * 2, 0.17, 0.12]} />
          <meshStandardMaterial {...mat.accentMetal} />
        </mesh>
        {/* Quadro de instrumentos à frente do motorista (+X) */}
        <group position={[preset.steeringWheelPos[0], 0.02, -0.068]}>
          <mesh>
            <boxGeometry args={[0.32, 0.11, 0.022]} />
            <meshStandardMaterial {...mat.darkIron} />
          </mesh>
          {[-0.09, 0, 0.09].map((xDial, idx) => (
            <mesh key={`dial-${idx}`} position={[xDial, 0, -0.013]} rotation={[Math.PI, 0, 0]}>
              <circleGeometry args={[idx === 1 ? 0.036 : 0.042, 20]} />
              <meshStandardMaterial {...mat.glassScreen} />
            </mesh>
          ))}
        </group>

        {/* Central Multimídia 1-DIN Tela Flutuante */}
        <group position={[0, -0.04, -0.08]}>
          <mesh>
            <boxGeometry args={[0.21, 0.125, 0.018]} />
            <meshStandardMaterial {...mat.castAluminum} />
          </mesh>
          <mesh position={[0, 0, -0.011]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[0.185, 0.102]} />
            <meshStandardMaterial {...mat.glassScreen} />
          </mesh>
        </group>

        {/* Caixa de fusíveis lâmina */}
        <mesh position={[dashW * 0.68, -0.10, 0.06]}>
          <boxGeometry args={[0.14, 0.05, 0.07]} />
          <meshStandardMaterial {...mat.darkIron} />
        </mesh>
      </group>

      {/* Chicotes */}
      <mesh geometry={engineHarnessGeo}>
        <meshStandardMaterial {...mat.darkIron} />
      </mesh>
      <mesh geometry={rearHarnessGeo}>
        <meshStandardMaterial {...mat.accentMetal} />
      </mesh>

      {/* Bateria 12V no cofre dianteiro */}
      <group position={battPos}>
        <mesh>
          <boxGeometry args={[0.23, 0.18, 0.17]} />
          <meshStandardMaterial {...mat.darkIron} />
        </mesh>
        <mesh position={[0, 0.095, 0]}>
          <boxGeometry args={[0.235, 0.015, 0.175]} />
          <meshStandardMaterial {...mat.accentMetal} />
        </mesh>
        <mesh position={[0.07, 0.11, 0.04]}>
          <cylinderGeometry args={[0.012, 0.012, 0.025, 10]} />
          <meshStandardMaterial
            color="#f43f5e"
            emissive="#f43f5e"
            emissiveIntensity={isDimmed ? 0.05 : 0.6}
            transparent={isDimmed}
            opacity={isDimmed ? 0.14 : 1}
          />
        </mesh>
        <mesh position={[-0.07, 0.11, 0.04]}>
          <cylinderGeometry args={[0.012, 0.012, 0.025, 10]} />
          <meshStandardMaterial {...mat.copperBrass} />
        </mesh>
      </group>

      {/* Alternador 90A/120A dianteiro com polia e ventoinha */}
      <group position={altPos}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.068, 0.068, 0.14, 18]} />
          <meshStandardMaterial {...mat.castAluminum} />
        </mesh>
        <mesh position={[0, 0, 0.085]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.042, 0.042, 0.024, 16]} />
          <meshStandardMaterial {...mat.machinedSteel} />
        </mesh>
        <mesh position={[0, 0, 0.072]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.058, 0.058, 0.008, 16]} />
          <meshStandardMaterial {...mat.accentMetal} />
        </mesh>
      </group>
    </group>
  );
}

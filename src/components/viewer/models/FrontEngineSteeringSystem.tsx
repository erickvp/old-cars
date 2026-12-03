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
 * Subsistema 3D Dianteiro: Volante clássico 3 raios, coluna c/ cruzeta,
 * caixa pinhão-cremalheira (Belina/Chevette) ou esferas recirculantes + barra central (Opala),
 * agregado dianteiro, braços triangulares, molas helicoidais e freios a disco dianteiros.
 */
export function FrontEngineSteeringSystem({
  preset,
  isSelected,
  isHovered,
  isDimmed,
  accentColor,
  onSelect,
  onHoverChange,
}: FrontSubsystemProps) {
  const mat = createSubsystemMaterials(accentColor, isSelected, isHovered, isDimmed);

  const frontZ = preset.wheelBaseFrontZ;
  const rackZ = frontZ - 0.16;
  const [swX, swY, swZ] = preset.steeringWheelPos;

  const { columnGeo, stabilizerGeo } = useMemo(() => {
    const col = createTubeFromPoints(
      [
        [swX, swY, swZ],
        [swX, swY - 0.14, swZ + 0.24],
        [swX * 0.92, 0.56, preset.dashZ + 0.12],
        [swX * 0.85, 0.34, rackZ],
      ],
      0.017,
      18,
      10,
    );

    const stabW = preset.trackHalfWidth - 0.12;
    const stab = createTubeFromPoints(
      [
        [stabW, 0.28, frontZ - 0.04],
        [stabW * 0.72, 0.24, frontZ + 0.20],
        [-stabW * 0.72, 0.24, frontZ + 0.20],
        [-stabW, 0.28, frontZ - 0.04],
      ],
      0.011,
      18,
      8,
    );
    return { columnGeo: col, stabilizerGeo: stab };
  }, [swX, swY, swZ, preset.dashZ, preset.trackHalfWidth, frontZ, rackZ]);

  useEffect(() => {
    return () => {
      columnGeo.dispose();
      stabilizerGeo.dispose();
    };
  }, [columnGeo, stabilizerGeo]);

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

  const hubX = preset.trackHalfWidth - 0.09;
  const wheelY = 0.316 * preset.wheelScale;

  return (
    <group
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      {/* Volante clássico de 3 raios */}
      <group position={[swX, swY, swZ]} rotation={[0.48, 0, 0]}>
        <mesh>
          <torusGeometry args={[0.185, 0.015, 14, 30]} />
          <meshStandardMaterial {...mat.darkIron} />
        </mesh>
        <mesh position={[0, 0, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.044, 0.052, 0.05, 18]} />
          <meshStandardMaterial {...mat.accentMetal} />
        </mesh>
        <mesh position={[-0.085, -0.015, 0.01]} rotation={[0, 0, 0.18]}>
          <boxGeometry args={[0.16, 0.018, 0.012]} />
          <meshStandardMaterial {...mat.machinedSteel} />
        </mesh>
        <mesh position={[0.085, -0.015, 0.01]} rotation={[0, 0, -0.18]}>
          <boxGeometry args={[0.16, 0.018, 0.012]} />
          <meshStandardMaterial {...mat.machinedSteel} />
        </mesh>
        <mesh position={[0, -0.09, 0.01]}>
          <boxGeometry args={[0.02, 0.16, 0.012]} />
          <meshStandardMaterial {...mat.machinedSteel} />
        </mesh>
      </group>

      {/* Coluna de direção articulada */}
      <mesh geometry={columnGeo}>
        <meshStandardMaterial {...mat.machinedSteel} />
      </mesh>

      {/* Agregado dianteiro (Crossmember) */}
      <mesh position={[0, 0.25, frontZ]}>
        <boxGeometry args={[hubX * 1.65, 0.065, 0.22]} />
        <meshStandardMaterial {...mat.darkIron} />
      </mesh>

      {/* Barra estabilizadora dianteira */}
      <mesh geometry={stabilizerGeo}>
        <meshStandardMaterial {...mat.accentMetal} />
      </mesh>

      {/* Caixa de Direção: Cremalheira (Belina/Chevette) vs Esferas Recirculantes + Barra Central (Opala) */}
      {preset.steeringType === 'rack' ? (
        <group position={[0, 0.30, rackZ]}>
          {/* Tubo principal da cremalheira */}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.024, 0.024, hubX * 1.1, 14]} />
            <meshStandardMaterial {...mat.accentMetal} />
          </mesh>
          {/* Caixa do pinhão */}
          <mesh position={[swX * 0.85, 0.02, 0]} rotation={[0.4, 0, 0]}>
            <cylinderGeometry args={[0.032, 0.032, 0.09, 12]} />
            <meshStandardMaterial {...mat.castAluminum} />
          </mesh>
          {/* Coifas sanfonadas e barras axiais */}
          {[1, -1].map((side) => (
            <group key={`rack-side-${side}`}>
              <mesh position={[side * (hubX * 0.62), 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.028, 0.016, 0.14, 12]} />
                <meshStandardMaterial {...mat.darkIron} />
              </mesh>
              <mesh position={[side * (hubX * 0.84), 0.01, 0.05]} rotation={[0, side * -0.26, Math.PI / 2]}>
                <cylinderGeometry args={[0.01, 0.01, 0.28, 10]} />
                <meshStandardMaterial {...mat.machinedSteel} />
              </mesh>
            </group>
          ))}
        </group>
      ) : (
        <group position={[0, 0.31, rackZ]}>
          {/* Caixa de esferas recirculantes na longarina esquerda (+X) */}
          <mesh position={[swX * 0.88, 0.03, 0]}>
            <boxGeometry args={[0.13, 0.12, 0.15]} />
            <meshStandardMaterial {...mat.accentMetal} />
          </mesh>
          {/* Braço auxiliar direito (-X) */}
          <mesh position={[-swX * 0.88, 0.01, 0]}>
            <cylinderGeometry args={[0.024, 0.024, 0.11, 12]} />
            <meshStandardMaterial {...mat.castAluminum} />
          </mesh>
          {/* Barra central e terminais */}
          <mesh position={[0, -0.02, 0.02]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.015, 0.015, hubX * 1.4, 12]} />
            <meshStandardMaterial {...mat.accentMetal} />
          </mesh>
          {[1, -1].map((side) => (
            <mesh
              key={`opala-tie-${side}`}
              position={[side * (hubX * 0.86), 0, 0.07]}
              rotation={[0, side * -0.22, Math.PI / 2]}
            >
              <cylinderGeometry args={[0.011, 0.011, 0.24, 10]} />
              <meshStandardMaterial {...mat.machinedSteel} />
            </mesh>
          ))}
        </group>
      )}

      {/* Bandejas Duplo A, molas helicoidais e discos de freio dianteiros */}
      {[1, -1].map((side) => (
        <group key={`susp-corner-${side}`}>
          {/* Bandeja inferior */}
          <mesh position={[side * (hubX * 0.65), 0.25, frontZ]}>
            <boxGeometry args={[hubX * 0.55, 0.028, 0.18]} />
            <meshStandardMaterial {...mat.castAluminum} />
          </mesh>
          {/* Bandeja superior */}
          <mesh position={[side * (hubX * 0.68), 0.42, frontZ]}>
            <boxGeometry args={[hubX * 0.46, 0.025, 0.14]} />
            <meshStandardMaterial {...mat.castAluminum} />
          </mesh>
          {/* Mola helicoidal + amortecedor telescópico */}
          <mesh position={[side * (hubX * 0.68), 0.39, frontZ]}>
            <cylinderGeometry args={[0.045, 0.045, 0.24, 14]} />
            <meshStandardMaterial {...mat.accentMetal} />
          </mesh>
          {/* Disco de freio dianteiro + Pinça */}
          <group position={[side * (hubX + 0.03), wheelY, frontZ]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.125, 0.125, 0.026, 22]} />
              <meshStandardMaterial {...mat.machinedSteel} />
            </mesh>
            <mesh position={[0, 0.06, -0.075]}>
              <boxGeometry args={[0.055, 0.09, 0.07]} />
              <meshStandardMaterial {...mat.accentMetal} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}

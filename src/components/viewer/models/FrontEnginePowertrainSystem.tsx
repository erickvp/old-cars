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
 * Subsistema 3D Powertrain & Alimentação Dianteiro:
 * - Belina (i4_cht FWD): Motor 4 cil longitudinal, Weber 460, câmbio + semi-eixos dianteiros
 * - Chevette (i4_ohc RWD): Motor 4 cil OHC, Brosol 2E, câmbio 5m + cardan + diferencial traseiro
 * - Opala (i6_250 RWD): Bloco longo 6 cil em linha, coletor 6x2, HEI, cardan + diferencial + escape duplo
 */
export function FrontEnginePowertrainSystem({
  preset,
  isSelected,
  isHovered,
  isDimmed,
  accentColor,
  onSelect,
  onHoverChange,
}: FrontSubsystemProps) {
  const mat = createSubsystemMaterials(accentColor, isSelected, isHovered, isDimmed);

  const isI6 = preset.engineType === 'i6_250';
  const blockLen = isI6 ? 0.68 : 0.46;
  const engZ = preset.engineCenterZ;
  const radZ = preset.radiatorZ;
  const rearAxleZ = preset.wheelBaseRearZ;

  const { radUpperHoseGeo, radLowerHoseGeo, exhaustGeo, header6x2Geos } = useMemo(() => {
    const upHose = createTubeFromPoints(
      [
        [0, 0.62, engZ + blockLen * 0.45],
        [-0.08, 0.66, (engZ + blockLen * 0.45 + radZ) / 2],
        [-0.14, 0.64, radZ - 0.04],
      ],
      0.017,
      14,
      8,
    );
    const lowHose = createTubeFromPoints(
      [
        [0.06, 0.40, engZ + blockLen * 0.45],
        [0.12, 0.36, (engZ + blockLen * 0.45 + radZ) / 2],
        [0.16, 0.36, radZ - 0.04],
      ],
      0.017,
      14,
      8,
    );

    const exh = createTubeFromPoints(
      [
        [-0.15, 0.44, engZ - 0.05],
        [-0.18, 0.24, engZ - 0.45],
        [-0.16, 0.22, 0.0],
        [-0.22, 0.22, rearAxleZ + 0.15],
        [-0.28, 0.34, rearAxleZ - 0.10],
        [-0.26, 0.25, preset.rearBumperZ + 0.08],
      ],
      0.019,
      28,
      8,
    );

    // Coletor dimensionado 6x2 exclusivo do Opala 6 cilindros
    const headers = isI6
      ? Array.from({ length: 6 }).map((_, idx) => {
          const zPort = engZ + blockLen * 0.38 - idx * (blockLen * 0.15);
          const mergeZ = idx < 3 ? engZ + 0.06 : engZ - 0.22;
          return createTubeFromPoints(
            [
              [-0.10, 0.56, zPort],
              [-0.20, 0.53, zPort],
              [-0.22, 0.38, (zPort + mergeZ) / 2],
              [-0.17, 0.26, mergeZ],
            ],
            0.013,
            14,
            8,
          );
        })
      : [];

    return {
      radUpperHoseGeo: upHose,
      radLowerHoseGeo: lowHose,
      exhaustGeo: exh,
      header6x2Geos: headers,
    };
  }, [engZ, blockLen, radZ, rearAxleZ, preset.rearBumperZ, isI6]);

  useEffect(() => {
    return () => {
      radUpperHoseGeo.dispose();
      radLowerHoseGeo.dispose();
      exhaustGeo.dispose();
      header6x2Geos.forEach((g) => g.dispose());
    };
  }, [radUpperHoseGeo, radLowerHoseGeo, exhaustGeo, header6x2Geos]);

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

  const transZ = engZ - blockLen * 0.5 - 0.22;
  const wheelY = 0.316 * preset.wheelScale;

  return (
    <group
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      {/* Radiador frontal + Ventoinha elétrica */}
      <group position={[0, 0.50, radZ]}>
        <mesh>
          <boxGeometry args={[0.52, 0.36, 0.055]} />
          <meshStandardMaterial {...mat.castAluminum} />
        </mesh>
        <mesh position={[0, 0, -0.036]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.145, 0.145, 0.025, 18]} />
          <meshStandardMaterial {...mat.darkIron} />
        </mesh>
      </group>
      <mesh geometry={radUpperHoseGeo}>
        <meshStandardMaterial {...mat.darkIron} />
      </mesh>
      <mesh geometry={radLowerHoseGeo}>
        <meshStandardMaterial {...mat.darkIron} />
      </mesh>

      {/* Bloco do motor + Cabeçote + Tampa de válvulas + Cárter */}
      <group position={[0, 0.48, engZ]}>
        <mesh>
          <boxGeometry args={[0.20, 0.24, blockLen]} />
          <meshStandardMaterial {...mat.darkIron} />
        </mesh>
        {/* Cabeçote de alumínio */}
        <mesh position={[0, 0.145, 0]}>
          <boxGeometry args={[0.21, 0.08, blockLen * 0.96]} />
          <meshStandardMaterial {...mat.castAluminum} />
        </mesh>
        {/* Tampa de válvulas */}
        <mesh position={[0, 0.21, 0]}>
          <boxGeometry args={[0.145, 0.06, blockLen * 0.90]} />
          <meshStandardMaterial {...mat.accentMetal} />
        </mesh>
        {/* Cárter inferior */}
        <mesh position={[0, -0.14, 0]}>
          <boxGeometry args={[0.19, 0.075, blockLen * 0.88]} />
          <meshStandardMaterial {...mat.darkIron} />
        </mesh>
        {/* Polia dianteira do virabrequim */}
        <mesh position={[0, -0.05, blockLen * 0.52]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.068, 0.068, 0.028, 18]} />
          <meshStandardMaterial {...mat.machinedSteel} />
        </mesh>
      </group>

      {/* Carburador + Filtro de ar redondo clássico no topo lateral/superior */}
      <group position={[0.14, 0.72, engZ]}>
        <mesh>
          <boxGeometry args={[0.095, 0.085, 0.095]} />
          <meshStandardMaterial {...mat.castAluminum} />
        </mesh>
        <mesh position={[0, 0.075, 0]}>
          <cylinderGeometry args={[0.135, 0.135, 0.065, 20]} />
          <meshStandardMaterial {...mat.accentMetal} />
        </mesh>
      </group>

      {/* Distribuidor / HEI */}
      <mesh position={[0.13, 0.62, engZ + blockLen * 0.2]}>
        <cylinderGeometry args={[0.032, 0.028, 0.11, 14]} />
        <meshStandardMaterial {...mat.copperBrass} />
      </mesh>

      {/* Coletores 6x2 para Opala ou coletor padrão para I4 */}
      {header6x2Geos.map((geo, idx) => (
        <mesh key={`hdr-${idx}`} geometry={geo}>
          <meshStandardMaterial {...mat.accentMetal} />
        </mesh>
      ))}

      {/* Câmbio longitudinal (5 marchas) */}
      <mesh position={[0, 0.36, transZ]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.085, 0.125, 0.44, 14]} />
        <meshStandardMaterial {...mat.castAluminum} />
      </mesh>

      {/* Transmissão FWD (semi-eixos na Belina) vs RWD (Cardan + Diferencial no Chevette/Opala) */}
      {preset.drivetrain === 'fwd' ? (
        <group position={[0, wheelY, preset.wheelBaseFrontZ]}>
          {[1, -1].map((side) => (
            <mesh
              key={`halfshaft-${side}`}
              position={[side * (preset.trackHalfWidth * 0.46), 0, 0]}
              rotation={[0, 0, Math.PI / 2]}
            >
              <cylinderGeometry args={[0.018, 0.018, preset.trackHalfWidth * 0.85, 10]} />
              <meshStandardMaterial {...mat.machinedSteel} />
            </mesh>
          ))}
        </group>
      ) : (
        <group>
          {/* Árvore Cardan até o eixo traseiro */}
          <mesh
            position={[0, 0.33, (transZ - 0.20 + rearAxleZ) / 2]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry
              args={[0.028, 0.028, Math.abs(transZ - 0.20 - rearAxleZ), 14]}
            />
            <meshStandardMaterial {...mat.machinedSteel} />
          </mesh>
          {/* Diferencial Braseixos/Dana + Eixo rígido traseiro */}
          <group position={[0, wheelY, rearAxleZ]}>
            <mesh>
              <sphereGeometry args={[0.11, 16, 14]} />
              <meshStandardMaterial {...mat.accentMetal} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.032, 0.032, preset.trackHalfWidth * 1.85, 14]} />
              <meshStandardMaterial {...mat.darkIron} />
            </mesh>
          </group>
        </group>
      )}

      {/* Linha de escapamento + Silenciador traseiro */}
      <mesh geometry={exhaustGeo}>
        <meshStandardMaterial {...mat.machinedSteel} />
      </mesh>
      <mesh
        position={[-0.25, 0.25, rearAxleZ - 0.55]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <cylinderGeometry args={[0.062, 0.062, 0.34, 14]} />
        <meshStandardMaterial {...mat.castAluminum} />
      </mesh>
    </group>
  );
}

import { useEffect, useMemo } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import { createTubeFromPoints } from './geometryUtils';
import { createSubsystemMaterials } from './materialUtils';

interface SubsystemMeshProps {
  isSelected: boolean;
  isHovered: boolean;
  isDimmed: boolean;
  accentColor: string;
  onSelect: () => void;
  onHoverChange: (hovered: boolean) => void;
}

/**
 * Subsistema 3D Detalhado: Painel metálico VW (porta-luvas, grelha central, botões),
 * Velocímetro VDO com aro e ponteiro, Multimídia 1-DIN, Caixa de fusíveis 12 vias,
 * Chicote roteado em curvas, Bateria 12V c/ regulador Bosch e Dínamo/Alternador c/ correia em V.
 */
export function FuscaElectricalSystem({
  isSelected,
  isHovered,
  isDimmed,
  accentColor,
  onSelect,
  onHoverChange,
}: SubsystemMeshProps) {
  const mat = createSubsystemMaterials(accentColor, isSelected, isHovered, isDimmed);

  const { mainHarnessGeo, batteryHarnessGeo, frontHarnessLGeo, frontHarnessRGeo, fanBeltGeo } =
    useMemo(() => {
      // Chicote tronco principal do painel pelo túnel até o cofre traseiro
      const main = createTubeFromPoints(
        [
          [0.36, 0.78, 0.66],
          [0.12, 0.62, 0.60],
          [0.05, 0.30, 0.30],
          [0.05, 0.30, -0.55],
          [0.04, 0.36, -1.18],
          [0.02, 0.64, -1.42],
        ],
        0.013,
        32,
        8,
      );

      // Ramal da bateria + regulador sob banco traseiro
      const batt = createTubeFromPoints(
        [
          [-0.26, 0.44, -0.52],
          [-0.10, 0.34, -0.52],
          [0.04, 0.31, -0.60],
        ],
        0.011,
        14,
        8,
      );

      // Ramais dianteiros até faróis
      const fLeft = createTubeFromPoints(
        [
          [0.39, 0.77, 0.70],
          [0.48, 0.64, 1.05],
          [0.57, 0.56, 1.66],
        ],
        0.0085,
        16,
        8,
      );
      const fRight = createTubeFromPoints(
        [
          [0.39, 0.77, 0.70],
          [-0.25, 0.72, 0.85],
          [-0.50, 0.62, 1.25],
          [-0.57, 0.56, 1.66],
        ],
        0.0085,
        18,
        8,
      );

      // Correia em V ligando polia do dínamo/alternador à polia inferior do motor
      const belt = createTubeFromPoints(
        [
          [-0.045, 0.73, -1.58],
          [-0.065, 0.56, -1.65],
          [-0.05, 0.40, -1.70],
          [0.0, 0.34, -1.71],
          [0.05, 0.40, -1.70],
          [0.065, 0.56, -1.65],
          [0.045, 0.73, -1.58],
          [0.0, 0.78, -1.58],
          [-0.045, 0.73, -1.58],
        ],
        0.009,
        28,
        8,
      );

      return {
        mainHarnessGeo: main,
        batteryHarnessGeo: batt,
        frontHarnessLGeo: fLeft,
        frontHarnessRGeo: fRight,
        fanBeltGeo: belt,
      };
    }, []);

  useEffect(() => {
    return () => {
      mainHarnessGeo.dispose();
      batteryHarnessGeo.dispose();
      frontHarnessLGeo.dispose();
      frontHarnessRGeo.dispose();
      fanBeltGeo.dispose();
    };
  }, [mainHarnessGeo, batteryHarnessGeo, frontHarnessLGeo, frontHarnessRGeo, fanBeltGeo]);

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

  const fuseColors = ['#ef4444', '#38bdf8', '#f59e0b', '#e2e8f0', '#ef4444', '#38bdf8'];

  return (
    <group
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      {/* Travessa estrutural do painel metálico VW */}
      <group position={[0, 0.89, 0.62]}>
        <mesh>
          <boxGeometry args={[1.06, 0.16, 0.065]} />
          <meshStandardMaterial {...mat.accentMetal} />
        </mesh>
        {/* Tampa do porta-luvas (lado direito -X) + botão cromado */}
        <mesh position={[-0.31, -0.01, -0.036]}>
          <boxGeometry args={[0.31, 0.115, 0.012]} />
          <meshStandardMaterial {...mat.castAluminum} />
        </mesh>
        <mesh position={[-0.19, 0.01, -0.046]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 0.014, 12]} />
          <meshStandardMaterial {...mat.machinedSteel} />
        </mesh>
        {/* Grelha clássica central + botões de farol/limpador */}
        <mesh position={[0, 0.025, -0.035]}>
          <boxGeometry args={[0.17, 0.075, 0.01]} />
          <meshStandardMaterial {...mat.darkIron} />
        </mesh>
        {[0.14, 0.19].map((xKnob) => (
          <mesh
            key={`knob-${xKnob}`}
            position={[xKnob, -0.04, -0.045]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[0.011, 0.009, 0.022, 12]} />
            <meshStandardMaterial {...mat.machinedSteel} />
          </mesh>
        ))}
      </group>

      {/* Velocímetro clássico VDO detalhado (aro cromado, mostrador, arco e ponteiro) */}
      <group position={[0.33, 0.92, 0.57]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.074, 0.074, 0.04, 24]} />
          <meshStandardMaterial {...mat.machinedSteel} />
        </mesh>
        <mesh position={[0, 0, -0.021]} rotation={[Math.PI, 0, 0]}>
          <circleGeometry args={[0.064, 24]} />
          <meshStandardMaterial {...mat.darkIron} />
        </mesh>
        {/* Arco luminoso do mostrador */}
        <mesh position={[0, 0, -0.023]} rotation={[0, Math.PI, -Math.PI * 0.25]}>
          <ringGeometry args={[0.046, 0.056, 24, 1, 0, Math.PI * 1.45]} />
          <meshStandardMaterial {...mat.glassScreen} />
        </mesh>
        {/* Ponteiro */}
        <mesh position={[0.016, 0.016, -0.024]} rotation={[0, 0, -0.75]}>
          <boxGeometry args={[0.006, 0.045, 0.004]} />
          <meshStandardMaterial
            color="#f43f5e"
            emissive="#f43f5e"
            emissiveIntensity={isDimmed ? 0.05 : 0.8}
            transparent={isDimmed}
            opacity={isDimmed ? 0.14 : 1}
          />
        </mesh>
      </group>

      {/* Comutador de ignição com chave na coluna */}
      <group position={[0.22, 0.83, 0.55]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.019, 0.019, 0.045, 14]} />
          <meshStandardMaterial {...mat.machinedSteel} />
        </mesh>
        <mesh position={[0, 0, -0.032]}>
          <boxGeometry args={[0.008, 0.028, 0.024]} />
          <meshStandardMaterial {...mat.copperBrass} />
        </mesh>
      </group>

      {/* Módulo Central Multimídia 1-DIN suspenso sob o painel */}
      <group position={[0, 0.79, 0.56]}>
        <mesh>
          <boxGeometry args={[0.20, 0.07, 0.14]} />
          <meshStandardMaterial {...mat.darkIron} />
        </mesh>
        <mesh position={[0, 0.025, -0.075]}>
          <boxGeometry args={[0.22, 0.125, 0.018]} />
          <meshStandardMaterial {...mat.castAluminum} />
        </mesh>
        <mesh position={[0, 0.025, -0.086]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[0.195, 0.102]} />
          <meshStandardMaterial {...mat.glassScreen} />
        </mesh>
      </group>

      {/* Caixa de fusíveis 12 vias sob o painel com fusíveis coloridos */}
      <group position={[0.40, 0.77, 0.68]}>
        <mesh>
          <boxGeometry args={[0.16, 0.045, 0.075]} />
          <meshStandardMaterial {...mat.darkIron} />
        </mesh>
        {fuseColors.map((fColor, idx) => (
          <mesh key={`fuse-${idx}`} position={[-0.055 + idx * 0.022, 0.026, 0]}>
            <boxGeometry args={[0.012, 0.012, 0.038]} />
            <meshStandardMaterial
              color={fColor}
              emissive={fColor}
              emissiveIntensity={isDimmed ? 0.05 : 0.35}
              transparent={isDimmed}
              opacity={isDimmed ? 0.14 : 1}
            />
          </mesh>
        ))}
      </group>

      {/* Chicotes roteados */}
      <mesh geometry={mainHarnessGeo}>
        <meshStandardMaterial {...mat.darkIron} />
      </mesh>
      <mesh geometry={batteryHarnessGeo}>
        <meshStandardMaterial {...mat.accentMetal} />
      </mesh>
      <mesh geometry={frontHarnessLGeo}>
        <meshStandardMaterial {...mat.accentMetal} />
      </mesh>
      <mesh geometry={frontHarnessRGeo}>
        <meshStandardMaterial {...mat.accentMetal} />
      </mesh>

      {/* Bateria 12V detalhada sob banco traseiro direito + Regulador de voltagem Bosch */}
      <group position={[-0.33, 0.36, -0.52]}>
        <mesh>
          <boxGeometry args={[0.24, 0.175, 0.175]} />
          <meshStandardMaterial {...mat.darkIron} />
        </mesh>
        {/* Tampa superior colorida */}
        <mesh position={[0, 0.092, 0]}>
          <boxGeometry args={[0.244, 0.016, 0.178]} />
          <meshStandardMaterial {...mat.accentMetal} />
        </mesh>
        {/* 6 tampas de vaso */}
        {[-0.08, -0.048, -0.016, 0.016, 0.048, 0.08].map((xCap, idx) => (
          <mesh key={`cap-${idx}`} position={[xCap, 0.104, -0.02]}>
            <cylinderGeometry args={[0.011, 0.011, 0.008, 10]} />
            <meshStandardMaterial {...mat.machinedSteel} />
          </mesh>
        ))}
        {/* Polos + e - em latão/cobre */}
        <mesh position={[0.075, 0.11, 0.048]}>
          <cylinderGeometry args={[0.013, 0.014, 0.026, 12]} />
          <meshStandardMaterial
            color="#f43f5e"
            emissive="#f43f5e"
            emissiveIntensity={isDimmed ? 0.05 : 0.65}
            transparent={isDimmed}
            opacity={isDimmed ? 0.14 : 1}
          />
        </mesh>
        <mesh position={[-0.075, 0.11, 0.048]}>
          <cylinderGeometry args={[0.013, 0.014, 0.026, 12]} />
          <meshStandardMaterial {...mat.copperBrass} />
        </mesh>
        {/* Regulador Bosch externo ao lado da bateria */}
        <mesh position={[0.19, -0.03, 0]}>
          <boxGeometry args={[0.075, 0.075, 0.075]} />
          <meshStandardMaterial {...mat.castAluminum} />
        </mesh>
      </group>

      {/* Dínamo / Alternador no cofre traseiro + Pedestal + Cinta + Polia + Correia em V */}
      <group position={[0, 0.73, -1.46]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.072, 0.072, 0.22, 20]} />
          <meshStandardMaterial {...mat.castAluminum} />
        </mesh>
        {/* Cinta metálica de fixação */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.076, 0.076, 0.035, 20]} />
          <meshStandardMaterial {...mat.accentMetal} />
        </mesh>
        {/* Polia bipartida com ventoinha frontal */}
        <mesh position={[0, 0, -0.125]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.056, 0.056, 0.024, 20]} />
          <meshStandardMaterial {...mat.machinedSteel} />
        </mesh>
        {/* Pedestal de alumínio */}
        <mesh position={[0, -0.09, 0]}>
          <boxGeometry args={[0.09, 0.09, 0.10]} />
          <meshStandardMaterial {...mat.castAluminum} />
        </mesh>
      </group>

      {/* Correia em V */}
      <mesh geometry={fanBeltGeo}>
        <meshStandardMaterial {...mat.darkIron} />
      </mesh>
    </group>
  );
}

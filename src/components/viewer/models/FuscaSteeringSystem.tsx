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
 * Subsistema 3D Detalhado: Volante clássico côncavo c/ aro de buzina, Coluna c/ alavanca de seta,
 * Bolachão com flanges, Caixa Rosca Sem-Fim com parafuso de regulagem, Eixo Dianteiro Duplo
 * VW com torres de amortecedor, amortecedores telescópicos, 4 braços oscilantes, pratos de freio
 * e barras de direção com amortecedor hidráulico.
 */
export function FuscaSteeringSystem({
  isSelected,
  isHovered,
  isDimmed,
  accentColor,
  onSelect,
  onHoverChange,
}: SubsystemMeshProps) {
  const mat = createSubsystemMaterials(accentColor, isSelected, isHovered, isDimmed);

  const { pitmanLinkGeo, spokeGeos } = useMemo(() => {
    // Braço Pitman com leve curvatura
    const pitman = createTubeFromPoints(
      [
        [0.31, 0.36, 1.13],
        [0.31, 0.31, 1.15],
        [0.33, 0.28, 1.18],
      ],
      0.015,
      10,
      8,
    );
    // 3 raios ligeiramente côncavos do volante clássico
    const leftSpoke = createTubeFromPoints(
      [
        [0.0, 0.0, 0.032],
        [-0.08, -0.015, 0.015],
        [-0.172, -0.03, 0.0],
      ],
      0.0085,
      10,
      8,
    );
    const rightSpoke = createTubeFromPoints(
      [
        [0.0, 0.0, 0.032],
        [0.08, -0.015, 0.015],
        [0.172, -0.03, 0.0],
      ],
      0.0085,
      10,
      8,
    );
    const bottomSpoke = createTubeFromPoints(
      [
        [0.0, 0.0, 0.032],
        [0.0, -0.085, 0.015],
        [0.0, -0.172, 0.0],
      ],
      0.0095,
      10,
      8,
    );
    return {
      pitmanLinkGeo: pitman,
      spokeGeos: [leftSpoke, rightSpoke, bottomSpoke],
    };
  }, []);

  useEffect(() => {
    return () => {
      pitmanLinkGeo.dispose();
      spokeGeos.forEach((g) => g.dispose());
    };
  }, [pitmanLinkGeo, spokeGeos]);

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
      {/* Volante clássico côncavo de 3 raios com aro da buzina */}
      <group position={[0.33, 0.94, 0.25]} rotation={[0.52, 0, 0]}>
        {/* Aro externo empunhadura */}
        <mesh>
          <torusGeometry args={[0.182, 0.015, 14, 32]} />
          <meshStandardMaterial {...mat.darkIron} />
        </mesh>
        {/* Meia-lua interna cromada da buzina */}
        <mesh position={[0, -0.01, 0.012]}>
          <torusGeometry args={[0.125, 0.006, 10, 26, Math.PI * 1.15]} />
          <meshStandardMaterial {...mat.machinedSteel} />
        </mesh>
        {/* Cubo central com emblema */}
        <mesh position={[0, 0, 0.025]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.042, 0.052, 0.055, 20]} />
          <meshStandardMaterial {...mat.accentMetal} />
        </mesh>
        <mesh position={[0, 0, -0.005]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.028, 0.028, 0.012, 16]} />
          <meshStandardMaterial {...mat.machinedSteel} />
        </mesh>
        {/* 3 Raios */}
        {spokeGeos.map((geo, idx) => (
          <mesh key={`spoke-${idx}`} geometry={geo}>
            <meshStandardMaterial {...mat.accentMetal} />
          </mesh>
        ))}
        {/* Alavanca de seta */}
        <mesh position={[0.095, 0.015, 0.055]} rotation={[0, 0, -0.22]}>
          <cylinderGeometry args={[0.0045, 0.0055, 0.14, 8]} />
          <meshStandardMaterial {...mat.machinedSteel} />
        </mesh>
      </group>

      {/* Tubo externo da coluna + eixo interno + suporte sob painel */}
      <mesh position={[0.33, 0.78, 0.48]} rotation={[1.0, 0, 0]}>
        <cylinderGeometry args={[0.028, 0.028, 0.46, 16]} />
        <meshStandardMaterial {...mat.darkIron} />
      </mesh>
      <mesh position={[0.33, 0.56, 0.80]} rotation={[1.0, 0, 0]}>
        <cylinderGeometry args={[0.014, 0.014, 0.44, 14]} />
        <meshStandardMaterial {...mat.machinedSteel} />
      </mesh>
      {/* Abraçadeira da coluna sob painel */}
      <mesh position={[0.33, 0.80, 0.56]}>
        <boxGeometry args={[0.08, 0.05, 0.045]} />
        <meshStandardMaterial {...mat.castAluminum} />
      </mesh>

      {/* Acoplamento flexível ("Bolachão") com 2 flanges metálicas */}
      <group position={[0.33, 0.42, 1.02]} rotation={[1.0, 0, 0]}>
        <mesh>
          <cylinderGeometry args={[0.046, 0.046, 0.024, 18]} />
          <meshStandardMaterial {...mat.accentMetal} />
        </mesh>
        <mesh position={[0, 0.018, 0]}>
          <cylinderGeometry args={[0.036, 0.022, 0.018, 12]} />
          <meshStandardMaterial {...mat.machinedSteel} />
        </mesh>
        <mesh position={[0, -0.018, 0]}>
          <cylinderGeometry args={[0.022, 0.036, 0.018, 12]} />
          <meshStandardMaterial {...mat.machinedSteel} />
        </mesh>
      </group>

      {/* Caixa de direção mecânica rosca sem-fim com parafuso de regulagem */}
      <group position={[0.31, 0.36, 1.13]}>
        <mesh>
          <boxGeometry args={[0.115, 0.105, 0.13]} />
          <meshStandardMaterial {...mat.accentMetal} />
        </mesh>
        {/* Tampa lateral e parafuso superior de ajuste de folga */}
        <mesh position={[0, 0.068, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 0.03, 8]} />
          <meshStandardMaterial {...mat.machinedSteel} />
        </mesh>
        <mesh position={[0, 0.086, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.02, 8]} />
          <meshStandardMaterial {...mat.copperBrass} />
        </mesh>
        {/* Abraçadeira de fixação no tubo do eixo */}
        <mesh position={[0.02, -0.02, 0.075]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.044, 0.044, 0.045, 14]} />
          <meshStandardMaterial {...mat.castAluminum} />
        </mesh>
      </group>

      {/* Braço Pitman */}
      <mesh geometry={pitmanLinkGeo}>
        <meshStandardMaterial {...mat.castAluminum} />
      </mesh>

      {/* Barras de direção (curta e longa) com terminais esféricos + Amortecedor hidráulico */}
      <mesh position={[0.45, 0.30, 1.19]} rotation={[0, 0.08, Math.PI / 2]}>
        <cylinderGeometry args={[0.012, 0.012, 0.28, 10]} />
        <meshStandardMaterial {...mat.machinedSteel} />
      </mesh>
      <mesh position={[-0.12, 0.30, 1.19]} rotation={[0, -0.03, Math.PI / 2]}>
        <cylinderGeometry args={[0.012, 0.012, 0.90, 10]} />
        <meshStandardMaterial {...mat.machinedSteel} />
      </mesh>
      {/* Amortecedor de direção hidráulico (corpo + haste cromada) */}
      <mesh position={[0.14, 0.33, 1.25]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.021, 0.021, 0.26, 14]} />
        <meshStandardMaterial {...mat.accentMetal} />
      </mesh>
      <mesh position={[-0.08, 0.33, 1.25]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.009, 0.009, 0.24, 10]} />
        <meshStandardMaterial {...mat.machinedSteel} />
      </mesh>

      {/* Eixo dianteiro tubular duplo VW com regulador central */}
      <mesh position={[0, 0.31, 1.20]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.032, 0.032, 1.06, 18]} />
        <meshStandardMaterial {...mat.accentMetal} />
      </mesh>
      <mesh position={[0, 0.42, 1.22]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.032, 0.032, 1.06, 18]} />
        <meshStandardMaterial {...mat.accentMetal} />
      </mesh>
      {/* Blocos centrais de ancoragem das barras de torção */}
      {[0.31, 0.42].map((yTube, idx) => (
        <mesh key={`center-boss-${idx}`} position={[0, yTube, 1.21]}>
          <boxGeometry args={[0.08, 0.075, 0.08]} />
          <meshStandardMaterial {...mat.castAluminum} />
        </mesh>
      ))}

      {/* Cabeçote central de fixação ao chassi */}
      <mesh position={[0, 0.34, 1.13]}>
        <boxGeometry args={[0.16, 0.14, 0.14]} />
        <meshStandardMaterial {...mat.darkIron} />
      </mesh>

      {/* Torres verticais, amortecedores dianteiros, braços oscilantes e cubos de freio */}
      {[1, -1].map((side) => (
        <group key={`front-corner-${side}`}>
          {/* Torre vertical do eixo + amortecedor telescópico */}
          <mesh position={[side * 0.49, 0.44, 1.21]} rotation={[0, 0, side * -0.08]}>
            <boxGeometry args={[0.048, 0.34, 0.072]} />
            <meshStandardMaterial {...mat.castAluminum} />
          </mesh>
          <mesh position={[side * 0.50, 0.46, 1.17]} rotation={[0.12, 0, side * 0.08]}>
            <cylinderGeometry args={[0.022, 0.022, 0.28, 12]} />
            <meshStandardMaterial {...mat.machinedSteel} />
          </mesh>

          {/* Braços oscilantes superior e inferior (trailing arms) */}
          <mesh position={[side * 0.535, 0.415, 1.16]} rotation={[0.05, 0, 0]}>
            <boxGeometry args={[0.036, 0.032, 0.16]} />
            <meshStandardMaterial {...mat.castAluminum} />
          </mesh>
          <mesh position={[side * 0.535, 0.305, 1.16]} rotation={[-0.04, 0, 0]}>
            <boxGeometry args={[0.036, 0.032, 0.16]} />
            <meshStandardMaterial {...mat.castAluminum} />
          </mesh>

          {/* Manga de eixo + Prato / Tambor ou Disco de freio com 4 parafusos */}
          <group position={[side * 0.56, 0.32, 1.19]}>
            <mesh>
              <boxGeometry args={[0.04, 0.15, 0.06]} />
              <meshStandardMaterial {...mat.darkIron} />
            </mesh>
            <mesh position={[side * 0.035, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.115, 0.115, 0.045, 20]} />
              <meshStandardMaterial {...mat.castAluminum} />
            </mesh>
            <mesh position={[side * 0.06, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.042, 0.05, 0.035, 16]} />
              <meshStandardMaterial {...mat.machinedSteel} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}

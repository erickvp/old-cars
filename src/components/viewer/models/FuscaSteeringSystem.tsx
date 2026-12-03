import type { ThreeEvent } from '@react-three/fiber';

interface SubsystemMeshProps {
  isSelected: boolean;
  isHovered: boolean;
  isDimmed: boolean;
  accentColor: string;
  onSelect: () => void;
  onHoverChange: (hovered: boolean) => void;
}

/**
 * Subsistema 3D: Sistema de Direção & Eixo Dianteiro (Volante, Coluna, Caixa Rosca Sem-Fim,
 * Barras de Direção e Feixe Tubular Duplo).
 */
export function FuscaSteeringSystem({
  isSelected,
  isHovered,
  isDimmed,
  accentColor,
  onSelect,
  onHoverChange,
}: SubsystemMeshProps) {
  const emissiveIntensity = isSelected ? 0.65 : isHovered ? 0.42 : 0.14;
  const opacity = isDimmed ? 0.16 : 1;
  const transparent = isDimmed;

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

  const primaryMatProps = {
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity,
    metalness: 0.45,
    roughness: 0.35,
    transparent,
    opacity,
  };

  const secondaryMatProps = {
    color: '#fbbf24',
    emissive: accentColor,
    emissiveIntensity: emissiveIntensity * 0.7,
    metalness: 0.65,
    roughness: 0.28,
    transparent,
    opacity,
  };

  return (
    <group
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      {/* Volante clássico de 3 raios (lado esquerdo motorista: x = +0.33) */}
      <group position={[0.33, 0.94, 0.26]} rotation={[0.52, 0, 0]}>
        <mesh>
          <torusGeometry args={[0.18, 0.017, 12, 28]} />
          <meshStandardMaterial {...primaryMatProps} />
        </mesh>
        {/* Cubo central */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.042, 0.048, 0.055, 16]} />
          <meshStandardMaterial {...secondaryMatProps} />
        </mesh>
        {/* 3 Raios clássicos */}
        <mesh position={[-0.085, -0.02, 0]} rotation={[0, 0, 0.22]}>
          <boxGeometry args={[0.16, 0.016, 0.012]} />
          <meshStandardMaterial {...secondaryMatProps} />
        </mesh>
        <mesh position={[0.085, -0.02, 0]} rotation={[0, 0, -0.22]}>
          <boxGeometry args={[0.16, 0.016, 0.012]} />
          <meshStandardMaterial {...secondaryMatProps} />
        </mesh>
        <mesh position={[0, -0.09, 0]}>
          <boxGeometry args={[0.018, 0.16, 0.012]} />
          <meshStandardMaterial {...secondaryMatProps} />
        </mesh>
      </group>

      {/* Coluna de direção inclinada até a caixa dianteira */}
      <mesh position={[0.33, 0.66, 0.66]} rotation={[0.98, 0, 0]}>
        <cylinderGeometry args={[0.024, 0.024, 0.92, 14]} />
        <meshStandardMaterial {...secondaryMatProps} />
      </mesh>

      {/* Acoplamento flexível ("Bolachão") */}
      <mesh position={[0.33, 0.42, 1.02]} rotation={[0.98, 0, 0]}>
        <cylinderGeometry args={[0.048, 0.048, 0.036, 16]} />
        <meshStandardMaterial {...primaryMatProps} />
      </mesh>

      {/* Caixa de direção mecânica rosca sem-fim */}
      <group position={[0.32, 0.36, 1.13]}>
        <mesh>
          <boxGeometry args={[0.13, 0.11, 0.14]} />
          <meshStandardMaterial {...primaryMatProps} />
        </mesh>
        {/* Braço Pitman */}
        <mesh position={[0, -0.08, 0.02]} rotation={[0.2, 0, 0]}>
          <boxGeometry args={[0.032, 0.12, 0.04]} />
          <meshStandardMaterial {...secondaryMatProps} />
        </mesh>
      </group>

      {/* Barras de direção (curta e longa) + Amortecedor de direção */}
      <mesh position={[0.45, 0.31, 1.18]} rotation={[0, 0.12, Math.PI / 2]}>
        <cylinderGeometry args={[0.014, 0.014, 0.32, 10]} />
        <meshStandardMaterial {...secondaryMatProps} />
      </mesh>
      <mesh position={[-0.14, 0.31, 1.18]} rotation={[0, -0.05, Math.PI / 2]}>
        <cylinderGeometry args={[0.014, 0.014, 0.92, 10]} />
        <meshStandardMaterial {...secondaryMatProps} />
      </mesh>
      {/* Amortecedor hidráulico de direção */}
      <mesh position={[0.04, 0.34, 1.24]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.022, 0.022, 0.42, 12]} />
        <meshStandardMaterial {...primaryMatProps} />
      </mesh>

      {/* Eixo dianteiro tubular duplo (feixe de torção clássico VW) */}
      <mesh position={[0, 0.31, 1.20]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.032, 0.032, 1.14, 16]} />
        <meshStandardMaterial {...primaryMatProps} />
      </mesh>
      <mesh position={[0, 0.42, 1.22]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.032, 0.032, 1.14, 16]} />
        <meshStandardMaterial {...primaryMatProps} />
      </mesh>

      {/* Torres laterais e mangas de eixo dianteiras */}
      {[0.57, -0.57].map((xPos) => (
        <group key={`knuckle-${xPos}`} position={[xPos, 0.36, 1.21]}>
          <mesh>
            <boxGeometry args={[0.055, 0.22, 0.08]} />
            <meshStandardMaterial {...secondaryMatProps} />
          </mesh>
          <mesh position={[xPos > 0 ? 0.05 : -0.05, -0.04, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.07, 0.07, 0.04, 16]} />
            <meshStandardMaterial {...primaryMatProps} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

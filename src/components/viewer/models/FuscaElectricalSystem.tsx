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
 * Subsistema 3D: Sistema Elétrico, Painel & Ignição (Painel VDO, Comutador,
 * Módulo Central Multimídia, Caixa de Fusíveis, Chicote, Bateria e Dínamo/Alternador).
 */
export function FuscaElectricalSystem({
  isSelected,
  isHovered,
  isDimmed,
  accentColor,
  onSelect,
  onHoverChange,
}: SubsystemMeshProps) {
  const emissiveIntensity = isSelected ? 0.65 : isHovered ? 0.42 : 0.16;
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
    metalness: 0.4,
    roughness: 0.35,
    transparent,
    opacity,
  };

  const secondaryMatProps = {
    color: '#c084fc',
    emissive: accentColor,
    emissiveIntensity: emissiveIntensity * 0.75,
    metalness: 0.55,
    roughness: 0.3,
    transparent,
    opacity,
  };

  return (
    <group
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      {/* Travessa metálica do painel de instrumentos */}
      <mesh position={[0, 0.89, 0.62]}>
        <boxGeometry args={[1.08, 0.16, 0.08]} />
        <meshStandardMaterial {...primaryMatProps} />
      </mesh>

      {/* Velocímetro VDO circular clássico (frente ao motorista) */}
      <group position={[0.33, 0.92, 0.56]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.068, 0.068, 0.04, 20]} />
          <meshStandardMaterial {...secondaryMatProps} />
        </mesh>
        <mesh position={[0, 0, -0.022]}>
          <circleGeometry args={[0.056, 20]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#38bdf8"
            emissiveIntensity={isDimmed ? 0.05 : 0.65}
            transparent
            opacity={opacity}
          />
        </mesh>
      </group>

      {/* Comutador de ignição */}
      <mesh position={[0.20, 0.84, 0.55]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.05, 12]} />
        <meshStandardMaterial {...secondaryMatProps} />
      </mesh>

      {/* Módulo Central / Slot Multimídia 1-DIN */}
      <group position={[0, 0.84, 0.56]}>
        <mesh>
          <boxGeometry args={[0.21, 0.12, 0.08]} />
          <meshStandardMaterial {...secondaryMatProps} />
        </mesh>
        <mesh position={[0, 0, -0.042]}>
          <planeGeometry args={[0.18, 0.095]} />
          <meshStandardMaterial
            color="#67e8f9"
            emissive="#22d3ee"
            emissiveIntensity={isDimmed ? 0.05 : 0.75}
            transparent
            opacity={opacity}
          />
        </mesh>
      </group>

      {/* Caixa de fusíveis sob o painel */}
      <mesh position={[0.42, 0.77, 0.68]}>
        <boxGeometry args={[0.14, 0.055, 0.07]} />
        <meshStandardMaterial {...secondaryMatProps} />
      </mesh>

      {/* Chicote elétrico principal pelo túnel central até o cofre traseiro */}
      <mesh position={[0.04, 0.76, 0.65]} rotation={[0.85, 0, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.65, 8]} />
        <meshStandardMaterial {...secondaryMatProps} />
      </mesh>
      <mesh position={[0.04, 0.30, -0.35]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.014, 0.014, 2.05, 10]} />
        <meshStandardMaterial {...primaryMatProps} />
      </mesh>

      {/* Bateria 12V sob o banco traseiro direito (x = -0.33, z = -0.52) */}
      <group position={[-0.33, 0.36, -0.52]}>
        <mesh>
          <boxGeometry args={[0.24, 0.19, 0.18]} />
          <meshStandardMaterial {...primaryMatProps} />
        </mesh>
        {/* Polos + e - */}
        <mesh position={[0.07, 0.11, 0.04]}>
          <cylinderGeometry args={[0.014, 0.014, 0.03, 10]} />
          <meshStandardMaterial
            color="#f43f5e"
            emissive="#f43f5e"
            emissiveIntensity={0.6}
            transparent
            opacity={opacity}
          />
        </mesh>
        <mesh position={[-0.07, 0.11, 0.04]}>
          <cylinderGeometry args={[0.014, 0.014, 0.03, 10]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#38bdf8"
            emissiveIntensity={0.4}
            transparent
            opacity={opacity}
          />
        </mesh>
      </group>

      {/* Dínamo / Alternador no cofre traseiro + Regulador de voltagem */}
      <group position={[0, 0.73, -1.46]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.072, 0.072, 0.22, 18]} />
          <meshStandardMaterial {...primaryMatProps} />
        </mesh>
        {/* Polia traseira */}
        <mesh position={[0, 0, -0.13]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.055, 0.055, 0.025, 16]} />
          <meshStandardMaterial {...secondaryMatProps} />
        </mesh>
        {/* Pedestal de apoio */}
        <mesh position={[0, -0.08, 0]}>
          <boxGeometry args={[0.09, 0.08, 0.11]} />
          <meshStandardMaterial {...secondaryMatProps} />
        </mesh>
      </group>
    </group>
  );
}

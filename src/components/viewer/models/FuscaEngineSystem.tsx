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
 * Subsistema 3D: Motor Boxer VW Refrigerado a Ar, Carburador Solex 30 PIC,
 * Distribuidor Bosch, Capela de Refrigeração e Escapamento Duplo.
 */
export function FuscaEngineSystem({
  isSelected,
  isHovered,
  isDimmed,
  accentColor,
  onSelect,
  onHoverChange,
}: SubsystemMeshProps) {
  const emissiveIntensity = isSelected ? 0.68 : isHovered ? 0.44 : 0.16;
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
    metalness: 0.48,
    roughness: 0.34,
    transparent,
    opacity,
  };

  const secondaryMatProps = {
    color: '#fb7185',
    emissive: accentColor,
    emissiveIntensity: emissiveIntensity * 0.72,
    metalness: 0.62,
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
      {/* Bloco central de alumínio do motor Boxer */}
      <mesh position={[0, 0.42, -1.52]}>
        <boxGeometry args={[0.26, 0.22, 0.34]} />
        <meshStandardMaterial {...primaryMatProps} />
      </mesh>

      {/* Bancos opostos de cilindros (Esquerdo +X / Direito -X) com aletas */}
      {[1, -1].map((side) => (
        <group key={`bank-${side}`} position={[side * 0.25, 0.42, -1.52]}>
          {/* Bloco de cilindros aletados */}
          {[-0.08, 0, 0.08].map((zOff, idx) => (
            <mesh key={`fin-${idx}`} position={[0, 0, zOff]}>
              <boxGeometry args={[0.19, 0.16, 0.055]} />
              <meshStandardMaterial {...secondaryMatProps} />
            </mesh>
          ))}
          {/* Tampa de válvulas lateral clássica */}
          <mesh position={[side * 0.12, 0, 0]}>
            <boxGeometry args={[0.045, 0.13, 0.26]} />
            <meshStandardMaterial {...primaryMatProps} />
          </mesh>
        </group>
      ))}

      {/* Capela de refrigeração da turbina ("Doghouse") */}
      <mesh position={[0, 0.62, -1.40]}>
        <boxGeometry args={[0.42, 0.23, 0.13]} />
        <meshStandardMaterial {...secondaryMatProps} />
      </mesh>
      <mesh position={[0, 0.67, -1.40]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.17, 0.17, 0.14, 18]} />
        <meshStandardMaterial {...secondaryMatProps} />
      </mesh>

      {/* Polia do virabrequim na traseira do bloco */}
      <mesh position={[0, 0.41, -1.72]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.085, 0.085, 0.03, 18]} />
        <meshStandardMaterial {...secondaryMatProps} />
      </mesh>

      {/* Coletor de admissão central + Carburador Solex 30 PIC + Filtro de ar */}
      <group position={[0, 0.72, -1.56]}>
        <mesh position={[0, -0.06, 0]}>
          <cylinderGeometry args={[0.024, 0.032, 0.16, 12]} />
          <meshStandardMaterial {...secondaryMatProps} />
        </mesh>
        {/* Corpo do Carburador Solex */}
        <mesh position={[0, 0.04, 0]}>
          <boxGeometry args={[0.085, 0.10, 0.085]} />
          <meshStandardMaterial {...primaryMatProps} />
        </mesh>
        {/* Filtro de ar redondo no topo */}
        <mesh position={[0, 0.13, 0]}>
          <cylinderGeometry args={[0.11, 0.11, 0.065, 18]} />
          <meshStandardMaterial {...secondaryMatProps} />
        </mesh>
      </group>

      {/* Distribuidor Bosch + Bobina */}
      <group position={[0.14, 0.56, -1.64]}>
        <mesh>
          <cylinderGeometry args={[0.032, 0.028, 0.13, 14]} />
          <meshStandardMaterial {...primaryMatProps} />
        </mesh>
        <mesh position={[0.09, 0.06, 0.12]}>
          <cylinderGeometry args={[0.028, 0.028, 0.11, 12]} />
          <meshStandardMaterial {...secondaryMatProps} />
        </mesh>
      </group>

      {/* Silenciador transversal e ponteiras duplas traseiras */}
      <mesh position={[0, 0.27, -1.78]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.055, 0.055, 0.56, 14]} />
        <meshStandardMaterial {...secondaryMatProps} />
      </mesh>
      {[-0.24, 0.24].map((xTip) => (
        <mesh
          key={`exhaust-${xTip}`}
          position={[xTip, 0.27, -1.89]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[0.024, 0.024, 0.18, 12]} />
          <meshStandardMaterial {...primaryMatProps} />
        </mesh>
      ))}
    </group>
  );
}

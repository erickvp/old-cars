import { useEffect, useMemo } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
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
 * Subsistema 3D Detalhado: Motor VW Boxer 4 cilindros opostos (defasados por bancada),
 * 7 aletas de refrigeração por cilindro, 8 capas de tucho, tampas de válvulas,
 * capela arredondada "Doghouse", coletor pescoço de cisne, carburador Solex 30 PIC c/ filtro snorkel,
 * distribuidor Bosch c/ cabos de vela curvos, bomba de combustível e escapamento duplo.
 */
export function FuscaEngineSystem({
  isSelected,
  isHovered,
  isDimmed,
  accentColor,
  onSelect,
  onHoverChange,
}: SubsystemMeshProps) {
  const mat = createSubsystemMaterials(accentColor, isSelected, isHovered, isDimmed);

  const {
    doghouseGeo,
    intakeLeftGeo,
    intakeRightGeo,
    sparkWireGeos,
    exhaustPipesGeo,
  } = useMemo(() => {
    // Capela arredondada "Doghouse" (ExtrudeGeometry com topo em arco)
    const shroudShape = new THREE.Shape();
    shroudShape.moveTo(-0.23, -0.11);
    shroudShape.lineTo(-0.23, 0.04);
    shroudShape.bezierCurveTo(-0.22, 0.19, -0.12, 0.24, 0, 0.24);
    shroudShape.bezierCurveTo(0.12, 0.24, 0.22, 0.19, 0.23, 0.04);
    shroudShape.lineTo(0.23, -0.11);
    shroudShape.closePath();

    const doghouse = new THREE.ExtrudeGeometry(shroudShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.012,
      bevelSegments: 2,
      curveSegments: 18,
    });
    doghouse.translate(0, 0, -0.06);

    // Coletor de admissão "pescoço de cisne" para os cabeçotes esquerdo (+X) e direito (-X)
    const intakeL = createTubeFromPoints(
      [
        [0, 0.72, -1.56],
        [0.10, 0.70, -1.54],
        [0.24, 0.62, -1.52],
        [0.29, 0.50, -1.50],
      ],
      0.018,
      16,
      10,
    );
    const intakeR = createTubeFromPoints(
      [
        [0, 0.72, -1.56],
        [-0.10, 0.70, -1.54],
        [-0.24, 0.62, -1.52],
        [-0.29, 0.50, -1.54],
      ],
      0.018,
      16,
      10,
    );

    // 4 Cabos de vela curvos saindo do distribuidor Bosch até os 4 cilindros
    const wire1 = createTubeFromPoints(
      [
        [0.14, 0.62, -1.64],
        [0.20, 0.61, -1.56],
        [0.29, 0.50, -1.45],
      ],
      0.0055,
      14,
      6,
    );
    const wire2 = createTubeFromPoints(
      [
        [0.14, 0.62, -1.64],
        [0.24, 0.58, -1.64],
        [0.29, 0.50, -1.60],
      ],
      0.0055,
      14,
      6,
    );
    const wire3 = createTubeFromPoints(
      [
        [0.14, 0.62, -1.64],
        [0.0, 0.62, -1.68],
        [-0.20, 0.56, -1.55],
        [-0.29, 0.50, -1.48],
      ],
      0.0055,
      16,
      6,
    );
    const wire4 = createTubeFromPoints(
      [
        [0.14, 0.62, -1.64],
        [-0.02, 0.60, -1.72],
        [-0.22, 0.55, -1.67],
        [-0.29, 0.50, -1.63],
      ],
      0.0055,
      16,
      6,
    );

    // Tubos coletores de escapamento dos cabeçotes ao silenciador traseiro
    const exhL = createTubeFromPoints(
      [
        [0.29, 0.36, -1.46],
        [0.26, 0.27, -1.58],
        [0.22, 0.27, -1.76],
      ],
      0.017,
      14,
      8,
    );
    const exhR = createTubeFromPoints(
      [
        [-0.29, 0.36, -1.49],
        [-0.26, 0.27, -1.60],
        [-0.22, 0.27, -1.76],
      ],
      0.017,
      14,
      8,
    );

    return {
      doghouseGeo: doghouse,
      intakeLeftGeo: intakeL,
      intakeRightGeo: intakeR,
      sparkWireGeos: [wire1, wire2, wire3, wire4],
      exhaustPipesGeo: [exhL, exhR],
    };
  }, []);

  useEffect(() => {
    return () => {
      doghouseGeo.dispose();
      intakeLeftGeo.dispose();
      intakeRightGeo.dispose();
      sparkWireGeos.forEach((g) => g.dispose());
      exhaustPipesGeo.forEach((g) => g.dispose());
    };
  }, [doghouseGeo, intakeLeftGeo, intakeRightGeo, sparkWireGeos, exhaustPipesGeo]);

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

  // Posição Z dos 2 cilindros em cada bancada (defasagem real do Boxer VW)
  const bankConfigs: Array<{ side: 1 | -1; cylZs: [number, number] }> = [
    { side: 1, cylZs: [-1.45, -1.60] },
    { side: -1, cylZs: [-1.48, -1.63] },
  ];

  return (
    <group
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      {/* Bloco central bipartido do motor Boxer em alumínio fundido */}
      <group position={[0, 0.42, -1.52]}>
        <mesh>
          <boxGeometry args={[0.25, 0.21, 0.33]} />
          <meshStandardMaterial {...mat.castAluminum} />
        </mesh>
        {/* Nervura da linha de junção das duas carcaças */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.015, 0.23, 0.345]} />
          <meshStandardMaterial {...mat.accentMetal} />
        </mesh>
        {/* Tampa circular inferior do cárter */}
        <mesh position={[0, -0.112, 0]}>
          <cylinderGeometry args={[0.075, 0.075, 0.015, 16]} />
          <meshStandardMaterial {...mat.machinedSteel} />
        </mesh>
        {/* Volante do motor + cremalheira na frente do bloco */}
        <mesh position={[0, 0, 0.185]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.145, 0.145, 0.032, 24]} />
          <meshStandardMaterial {...mat.darkIron} />
        </mesh>
      </group>

      {/* Bancos opostos: 4 cilindros com 7 aletas, cabeçotes, 8 capas de tucho e tampas de válvula */}
      {bankConfigs.map(({ side, cylZs }) => (
        <group key={`bank-${side}`}>
          {cylZs.map((zCyl, cIdx) => (
            <group key={`cyl-${side}-${cIdx}`} position={[side * 0.22, 0.42, zCyl]}>
              {/* Núcleo do cilindro */}
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.058, 0.058, 0.15, 16]} />
                <meshStandardMaterial {...mat.darkIron} />
              </mesh>
              {/* 7 aletas finas de refrigeração */}
              {Array.from({ length: 7 }).map((_, finIdx) => (
                <mesh
                  key={`fin-${finIdx}`}
                  position={[side * (-0.055 + finIdx * 0.018), 0, 0]}
                >
                  <boxGeometry args={[0.005, 0.138, 0.132]} />
                  <meshStandardMaterial {...mat.castAluminum} />
                </mesh>
              ))}
              {/* 2 Capas de tucho inclinadas abaixo do cilindro */}
              {[-0.028, 0.028].map((zPush, pIdx) => (
                <mesh
                  key={`pushrod-${pIdx}`}
                  position={[0, -0.078, zPush]}
                  rotation={[0, 0, side * 0.16 + Math.PI / 2]}
                >
                  <cylinderGeometry args={[0.011, 0.011, 0.19, 10]} />
                  <meshStandardMaterial {...mat.machinedSteel} />
                </mesh>
              ))}
            </group>
          ))}

          {/* Cabeçote em alumínio + Tampa de válvula estampada com presilha */}
          <group position={[side * 0.33, 0.42, (cylZs[0] + cylZs[1]) / 2]}>
            <mesh>
              <boxGeometry args={[0.085, 0.155, 0.29]} />
              <meshStandardMaterial {...mat.castAluminum} />
            </mesh>
            <mesh position={[side * 0.06, -0.005, 0]}>
              <boxGeometry args={[0.042, 0.125, 0.265]} />
              <meshStandardMaterial {...mat.accentMetal} />
            </mesh>
            {/* Presilha metálica da tampa de válvulas */}
            <mesh position={[side * 0.084, 0, 0]}>
              <boxGeometry args={[0.008, 0.13, 0.014]} />
              <meshStandardMaterial {...mat.machinedSteel} />
            </mesh>
          </group>
        </group>
      ))}

      {/* Capela de refrigeração arredondada ("Doghouse") */}
      <group position={[0, 0.62, -1.41]}>
        <mesh geometry={doghouseGeo}>
          <meshStandardMaterial {...mat.darkIron} />
        </mesh>
        {/* Anel traseiro de entrada da ventoinha */}
        <mesh position={[0, 0.06, -0.065]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.135, 0.012, 10, 24]} />
          <meshStandardMaterial {...mat.accentMetal} />
        </mesh>
        {/* Bobina de ignição Bosch montada na capela */}
        <mesh position={[0.16, 0.08, -0.08]} rotation={[0.25, 0, -0.2]}>
          <cylinderGeometry args={[0.028, 0.028, 0.115, 16]} />
          <meshStandardMaterial {...mat.accentMetal} />
        </mesh>
      </group>

      {/* Polia inferior graduada do virabrequim */}
      <mesh position={[0, 0.40, -1.71]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.088, 0.088, 0.028, 22]} />
        <meshStandardMaterial {...mat.machinedSteel} />
      </mesh>

      {/* Coletores de admissão "pescoço de cisne" */}
      <mesh geometry={intakeLeftGeo}>
        <meshStandardMaterial {...mat.castAluminum} />
      </mesh>
      <mesh geometry={intakeRightGeo}>
        <meshStandardMaterial {...mat.castAluminum} />
      </mesh>

      {/* Carburador Solex 30 PIC + Filtro de ar cilíndrico c/ bocal snorkel */}
      <group position={[0, 0.76, -1.56]}>
        {/* Corpo e cuba do carburador */}
        <mesh>
          <boxGeometry args={[0.075, 0.09, 0.085]} />
          <meshStandardMaterial {...mat.castAluminum} />
        </mesh>
        <mesh position={[0.045, -0.01, 0.01]}>
          <boxGeometry args={[0.032, 0.065, 0.055]} />
          <meshStandardMaterial {...mat.accentMetal} />
        </mesh>
        {/* Conexão latão de entrada de combustível */}
        <mesh position={[-0.045, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.008, 0.008, 0.025, 8]} />
          <meshStandardMaterial {...mat.copperBrass} />
        </mesh>
        {/* Filtro de ar clássico */}
        <mesh position={[0, 0.095, 0]}>
          <cylinderGeometry args={[0.115, 0.115, 0.072, 22]} />
          <meshStandardMaterial {...mat.accentMetal} />
        </mesh>
        {/* Snorkel do filtro de ar */}
        <mesh position={[0.135, 0.095, -0.02]} rotation={[0, 0.2, Math.PI / 2]}>
          <cylinderGeometry args={[0.024, 0.032, 0.13, 12]} />
          <meshStandardMaterial {...mat.darkIron} />
        </mesh>
      </group>

      {/* Distribuidor Bosch + cápsula a vácuo + Bomba mecânica de combustível + Cabos de vela */}
      <group position={[0.14, 0.55, -1.64]}>
        <mesh>
          <cylinderGeometry args={[0.024, 0.022, 0.095, 16]} />
          <meshStandardMaterial {...mat.castAluminum} />
        </mesh>
        {/* Tampa em baquelite */}
        <mesh position={[0, 0.065, 0]}>
          <cylinderGeometry args={[0.032, 0.03, 0.048, 16]} />
          <meshStandardMaterial {...mat.copperBrass} />
        </mesh>
        {/* Avanço a vácuo */}
        <mesh position={[0.045, 0.01, -0.01]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.022, 0.022, 0.018, 12]} />
          <meshStandardMaterial {...mat.machinedSteel} />
        </mesh>
      </group>
      {/* Bomba mecânica de combustível */}
      <mesh position={[-0.07, 0.56, -1.64]}>
        <cylinderGeometry args={[0.026, 0.022, 0.065, 14]} />
        <meshStandardMaterial {...mat.castAluminum} />
      </mesh>
      {sparkWireGeos.map((geo, idx) => (
        <mesh key={`wire-${idx}`} geometry={geo}>
          <meshStandardMaterial {...mat.accentMetal} />
        </mesh>
      ))}

      {/* Escapamento Boxer: tubos primários + silenciador transversal + ponteiras duplas */}
      {exhaustPipesGeo.map((geo, idx) => (
        <mesh key={`exh-pipe-${idx}`} geometry={geo}>
          <meshStandardMaterial {...mat.darkIron} />
        </mesh>
      ))}
      <mesh position={[0, 0.27, -1.78]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.056, 0.056, 0.56, 18]} />
        <meshStandardMaterial {...mat.darkIron} />
      </mesh>
      {[-0.24, 0.24].map((xTip) => (
        <mesh
          key={`exhaust-tip-${xTip}`}
          position={[xTip, 0.27, -1.89]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[0.022, 0.022, 0.18, 14]} />
          <meshStandardMaterial {...mat.machinedSteel} />
        </mesh>
      ))}
    </group>
  );
}

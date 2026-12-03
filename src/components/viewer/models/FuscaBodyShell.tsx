import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  NOOP_RAYCAST,
  createLoftedBodyGeometry,
  createSculptedFenderGeometry,
  createTireWheelGeometries,
  createTubeFromPoints,
  type BodyStation,
} from './geometryUtils';

interface FuscaBodyShellProps {
  wireframeOpacity: number; // 0..100
  visible: boolean;
  isHighlighted: boolean;
}

const FUSCA_BODY_STATIONS: BodyStation[] = [
  { z: 1.96, yBottom: 0.35, yBelt: 0.42, yTop: 0.45, wBottom: 0.16, wBelt: 0.22, wTop: 0.12 },
  { z: 1.88, yBottom: 0.30, yBelt: 0.50, yTop: 0.55, wBottom: 0.28, wBelt: 0.34, wTop: 0.24 },
  { z: 1.72, yBottom: 0.25, yBelt: 0.62, yTop: 0.68, wBottom: 0.38, wBelt: 0.43, wTop: 0.32 },
  { z: 1.46, yBottom: 0.22, yBelt: 0.74, yTop: 0.81, wBottom: 0.46, wBelt: 0.49, wTop: 0.39 },
  { z: 1.16, yBottom: 0.21, yBelt: 0.84, yTop: 0.90, wBottom: 0.51, wBelt: 0.52, wTop: 0.44 },
  { z: 0.84, yBottom: 0.21, yBelt: 0.91, yTop: 0.96, wBottom: 0.54, wBelt: 0.54, wTop: 0.47 },
  { z: 0.62, yBottom: 0.21, yBelt: 0.94, yTop: 1.14, wBottom: 0.55, wBelt: 0.56, wTop: 0.46 },
  { z: 0.42, yBottom: 0.21, yBelt: 0.95, yTop: 1.38, wBottom: 0.56, wBelt: 0.57, wTop: 0.43 },
  { z: 0.15, yBottom: 0.21, yBelt: 0.95, yTop: 1.46, wBottom: 0.57, wBelt: 0.58, wTop: 0.44 },
  { z: -0.18, yBottom: 0.21, yBelt: 0.95, yTop: 1.48, wBottom: 0.57, wBelt: 0.58, wTop: 0.44 },
  { z: -0.52, yBottom: 0.21, yBelt: 0.95, yTop: 1.44, wBottom: 0.57, wBelt: 0.58, wTop: 0.43 },
  { z: -0.82, yBottom: 0.21, yBelt: 0.94, yTop: 1.32, wBottom: 0.56, wBelt: 0.57, wTop: 0.42 },
  { z: -1.10, yBottom: 0.21, yBelt: 0.93, yTop: 1.16, wBottom: 0.55, wBelt: 0.56, wTop: 0.41 },
  { z: -1.35, yBottom: 0.23, yBelt: 0.90, yTop: 1.00, wBottom: 0.52, wBelt: 0.52, wTop: 0.37 },
  { z: -1.60, yBottom: 0.26, yBelt: 0.80, yTop: 0.85, wBottom: 0.48, wBelt: 0.48, wTop: 0.33 },
  { z: -1.80, yBottom: 0.31, yBelt: 0.64, yTop: 0.69, wBottom: 0.41, wBelt: 0.41, wTop: 0.28 },
  { z: -1.92, yBottom: 0.36, yBelt: 0.48, yTop: 0.52, wBottom: 0.30, wBelt: 0.30, wTop: 0.20 },
  { z: -1.97, yBottom: 0.39, yBelt: 0.42, yTop: 0.44, wBottom: 0.16, wBelt: 0.18, wTop: 0.12 },
];

function pushPolyline(positions: number[], pts: Array<[number, number, number]>, closed = false) {
  for (let i = 0; i < pts.length - 1; i++) {
    positions.push(...pts[i], ...pts[i + 1]);
  }
  if (closed && pts.length > 2) {
    positions.push(...pts[pts.length - 1], ...pts[0]);
  }
}

/**
 * Silhueta em dupla curvatura do VW Fusca (1970–1986) em estilo CAD / Raio-X.
 * Utiliza lofting limpo sem diagonais de triangulação e desativa raycasting para
 * permitir interação direta com os subsistemas mecânicos internos.
 */
export function FuscaBodyShell({
  wireframeOpacity,
  visible,
  isHighlighted,
}: FuscaBodyShellProps) {
  const {
    bodyLoft,
    fenderFL,
    fenderFR,
    fenderRL,
    fenderRR,
    wheelGeos,
    frontBumperGeo,
    rearBumperGeo,
    detailLinesGeo,
  } = useMemo(() => {
    const body = createLoftedBodyGeometry(FUSCA_BODY_STATIONS, 14);
    const fl = createSculptedFenderGeometry({ isFront: true, side: 1 });
    const fr = createSculptedFenderGeometry({ isFront: true, side: -1 });
    const rl = createSculptedFenderGeometry({ isFront: false, side: 1 });
    const rr = createSculptedFenderGeometry({ isFront: false, side: -1 });
    const wheels = createTireWheelGeometries();

    // Para-choques curvos envolventes dianteiro e traseiro
    const fBumper = createTubeFromPoints(
      [
        [0.70, 0.33, 1.94],
        [0.52, 0.33, 2.04],
        [0.0, 0.33, 2.08],
        [-0.52, 0.33, 2.04],
        [-0.70, 0.33, 1.94],
      ],
      0.028,
      26,
      10,
    );
    const rBumper = createTubeFromPoints(
      [
        [0.70, 0.33, -1.92],
        [0.52, 0.33, -2.02],
        [0.0, 0.33, -2.06],
        [-0.52, 0.33, -2.02],
        [-0.70, 0.33, -1.92],
      ],
      0.028,
      26,
      10,
    );

    // Linhas de corte CAD: para-brisa, janelas laterais c/ quebra-vento, vigia traseiro,
    // frisos de porta e venezianas de ventilação da tampa do motor
    const lines: number[] = [];

    // Para-brisa dianteiro
    pushPolyline(
      lines,
      [
        [0.42, 0.99, 0.72],
        [0.37, 1.34, 0.45],
        [-0.37, 1.34, 0.45],
        [-0.42, 0.99, 0.72],
      ],
      true,
    );

    // Vigia traseiro clássico
    pushPolyline(
      lines,
      [
        [0.36, 1.31, -0.78],
        [0.35, 1.12, -1.16],
        [-0.35, 1.12, -1.16],
        [-0.36, 1.31, -0.78],
      ],
      true,
    );

    // Janelas laterais + corte das portas (ambos os lados)
    for (const side of [1, -1]) {
      // Janela da porta + quebra-vento
      pushPolyline(
        lines,
        [
          [side * 0.51, 0.99, 0.56],
          [side * 0.44, 1.33, 0.36],
          [side * 0.43, 1.40, -0.14],
          [side * 0.53, 0.99, -0.14],
        ],
        true,
      );
      // Coluna do quebra-vento
      pushPolyline(lines, [
        [side * 0.50, 0.99, 0.34],
        [side * 0.44, 1.34, 0.30],
      ]);

      // Janela lateral traseira
      pushPolyline(
        lines,
        [
          [side * 0.53, 0.99, -0.22],
          [side * 0.43, 1.39, -0.22],
          [side * 0.43, 1.28, -0.72],
          [side * 0.53, 0.98, -0.68],
        ],
        true,
      );

      // Recorte da porta na carroceria
      pushPolyline(lines, [
        [side * 0.55, 0.95, 0.56],
        [side * 0.56, 0.25, 0.56],
        [side * 0.57, 0.25, -0.20],
        [side * 0.56, 0.96, -0.20],
      ]);
    }

    // Friso central do capô dianteiro
    pushPolyline(lines, [
      [0, 0.91, 0.86],
      [0, 0.81, 1.46],
      [0, 0.68, 1.72],
      [0, 0.55, 1.88],
    ]);

    // Venezianas (aletas de entrada de ar) abaixo do vidro traseiro
    for (let i = 0; i < 4; i++) {
      const y = 1.07 - i * 0.032;
      const z = -1.21 - i * 0.048;
      pushPolyline(lines, [
        [-0.26, y, z],
        [0.26, y, z],
      ]);
    }

    const dLinesGeo = new THREE.BufferGeometry();
    dLinesGeo.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3));

    return {
      bodyLoft: body,
      fenderFL: fl,
      fenderFR: fr,
      fenderRL: rl,
      fenderRR: rr,
      wheelGeos: wheels,
      frontBumperGeo: fBumper,
      rearBumperGeo: rBumper,
      detailLinesGeo: dLinesGeo,
    };
  }, []);

  useEffect(() => {
    return () => {
      bodyLoft.surfaceGeo.dispose();
      bodyLoft.contourGeo.dispose();
      fenderFL.surfaceGeo.dispose();
      fenderFL.contourGeo.dispose();
      fenderFR.surfaceGeo.dispose();
      fenderFR.contourGeo.dispose();
      fenderRL.surfaceGeo.dispose();
      fenderRL.contourGeo.dispose();
      fenderRR.surfaceGeo.dispose();
      fenderRR.contourGeo.dispose();
      wheelGeos.tireGeo.dispose();
      wheelGeos.rimGeo.dispose();
      wheelGeos.hubcapGeo.dispose();
      frontBumperGeo.dispose();
      rearBumperGeo.dispose();
      detailLinesGeo.dispose();
    };
  }, [
    bodyLoft,
    fenderFL,
    fenderFR,
    fenderRL,
    fenderRR,
    wheelGeos,
    frontBumperGeo,
    rearBumperGeo,
    detailLinesGeo,
  ]);

  if (!visible || wireframeOpacity <= 1) return null;

  const normOpacity = wireframeOpacity / 100;
  const shellOpacity = normOpacity * (isHighlighted ? 0.22 : 0.09);
  const lineOpacity = Math.min(1, normOpacity * (isHighlighted ? 0.95 : 0.68));
  const lineColor = isHighlighted ? '#7dd3fc' : '#38bdf8';

  const wheelConfigs: Array<{ pos: [number, number, number]; side: 1 | -1 }> = [
    { pos: [0.65, 0.316, 1.2], side: 1 },
    { pos: [-0.65, 0.316, 1.2], side: -1 },
    { pos: [0.65, 0.316, -1.2], side: 1 },
    { pos: [-0.65, 0.316, -1.2], side: -1 },
  ];

  const fenders = [fenderFL, fenderFR, fenderRL, fenderRR];

  return (
    <group>
      {/* Casco principal lofted em dupla curvatura */}
      <mesh geometry={bodyLoft.surfaceGeo} raycast={NOOP_RAYCAST}>
        <meshStandardMaterial
          color="#0284c7"
          emissive="#0ea5e9"
          emissiveIntensity={0.22}
          roughness={0.35}
          metalness={0.2}
          transparent
          opacity={shellOpacity}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <lineSegments geometry={bodyLoft.contourGeo} raycast={NOOP_RAYCAST}>
        <lineBasicMaterial
          color={lineColor}
          transparent
          opacity={lineOpacity * 0.72}
          depthWrite={false}
        />
      </lineSegments>

      {/* Detalhes de janelas, portas e venezianas */}
      <lineSegments geometry={detailLinesGeo} raycast={NOOP_RAYCAST}>
        <lineBasicMaterial
          color="#bae6fd"
          transparent
          opacity={lineOpacity * 0.85}
          depthWrite={false}
        />
      </lineSegments>

      {/* 4 Para-lamas esculpidos em dupla curvatura */}
      {fenders.map((fender, idx) => (
        <group key={`fender-${idx}`}>
          <mesh geometry={fender.surfaceGeo} raycast={NOOP_RAYCAST}>
            <meshStandardMaterial
              color="#0284c7"
              emissive="#0ea5e9"
              emissiveIntensity={0.18}
              transparent
              opacity={shellOpacity * 1.15}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
          <lineSegments geometry={fender.contourGeo} raycast={NOOP_RAYCAST}>
            <lineBasicMaterial
              color={lineColor}
              transparent
              opacity={lineOpacity * 0.78}
              depthWrite={false}
            />
          </lineSegments>
        </group>
      ))}

      {/* Estribos laterais conectando para-lamas */}
      {[0.63, -0.63].map((xPos) => (
        <mesh key={`step-${xPos}`} position={[xPos, 0.22, -0.02]} raycast={NOOP_RAYCAST}>
          <boxGeometry args={[0.17, 0.032, 1.44]} />
          <meshStandardMaterial
            color="#0ea5e9"
            wireframe
            transparent
            opacity={lineOpacity * 0.55}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* Plataforma de assoalho e túnel central */}
      <mesh position={[0, 0.20, 0]} raycast={NOOP_RAYCAST}>
        <boxGeometry args={[1.08, 0.025, 3.05]} />
        <meshBasicMaterial
          color="#0284c7"
          wireframe
          transparent
          opacity={lineOpacity * 0.35}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 0.255, -0.05]} raycast={NOOP_RAYCAST}>
        <boxGeometry args={[0.15, 0.095, 2.5]} />
        <meshBasicMaterial
          color="#38bdf8"
          wireframe
          transparent
          opacity={lineOpacity * 0.5}
          depthWrite={false}
        />
      </mesh>

      {/* Retrovisor externo esquerdo e maçanetas */}
      <group position={[0.57, 1.03, 0.44]}>
        <mesh rotation={[0, 0, -0.4]} raycast={NOOP_RAYCAST}>
          <cylinderGeometry args={[0.008, 0.008, 0.08, 8]} />
          <meshBasicMaterial
            color="#bae6fd"
            transparent
            opacity={lineOpacity * 0.85}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0.04, 0.03, -0.01]} rotation={[0, Math.PI / 2, 0]} raycast={NOOP_RAYCAST}>
          <cylinderGeometry args={[0.048, 0.044, 0.022, 14]} />
          <meshBasicMaterial
            color="#bae6fd"
            wireframe
            transparent
            opacity={lineOpacity * 0.75}
            depthWrite={false}
          />
        </mesh>
      </group>
      {[0.57, -0.57].map((xPos) => (
        <mesh key={`handle-${xPos}`} position={[xPos, 0.91, -0.10]} raycast={NOOP_RAYCAST}>
          <boxGeometry args={[0.02, 0.022, 0.11]} />
          <meshBasicMaterial
            color="#bae6fd"
            transparent
            opacity={lineOpacity * 0.8}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* Para-choques curvos com garras (over-riders) */}
      <mesh geometry={frontBumperGeo} raycast={NOOP_RAYCAST}>
        <meshBasicMaterial
          color="#7dd3fc"
          wireframe
          transparent
          opacity={lineOpacity * 0.65}
          depthWrite={false}
        />
      </mesh>
      <mesh geometry={rearBumperGeo} raycast={NOOP_RAYCAST}>
        <meshBasicMaterial
          color="#7dd3fc"
          wireframe
          transparent
          opacity={lineOpacity * 0.65}
          depthWrite={false}
        />
      </mesh>
      {[2.05, -2.03].map((zB) =>
        [-0.38, 0.38].map((xG) => (
          <mesh key={`overrider-${zB}-${xG}`} position={[xG, 0.36, zB]} raycast={NOOP_RAYCAST}>
            <boxGeometry args={[0.04, 0.15, 0.055]} />
            <meshBasicMaterial
              color="#bae6fd"
              wireframe
              transparent
              opacity={lineOpacity * 0.7}
              depthWrite={false}
            />
          </mesh>
        )),
      )}

      {/* Faróis redondos 7" embutidos nos para-lamas dianteiros */}
      {[0.61, -0.61].map((xPos) => (
        <group
          key={`headlight-${xPos}`}
          position={[xPos, 0.56, 1.73]}
          rotation={[0.24, 0, 0]}
        >
          <mesh rotation={[Math.PI / 2, 0, 0]} raycast={NOOP_RAYCAST}>
            <cylinderGeometry args={[0.095, 0.105, 0.09, 20]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#7dd3fc"
              emissiveIntensity={0.45}
              wireframe
              transparent
              opacity={lineOpacity * 0.85}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, 0, 0.045]} raycast={NOOP_RAYCAST}>
            <ringGeometry args={[0.072, 0.092, 24]} />
            <meshBasicMaterial
              color="#e0f2fe"
              transparent
              opacity={lineOpacity * 0.9}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}

      {/* Lanternas traseiras nos para-lamas traseiros */}
      {[0.61, -0.61].map((xPos) => (
        <mesh
          key={`taillight-${xPos}`}
          position={[xPos, 0.52, -1.69]}
          rotation={[-0.35, 0, 0]}
          raycast={NOOP_RAYCAST}
        >
          <capsuleGeometry args={[0.036, 0.075, 6, 12]} />
          <meshBasicMaterial
            color="#38bdf8"
            wireframe
            transparent
            opacity={lineOpacity * 0.8}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* 4 Rodas detalhadas (Pneu 165/80 R15 + Roda + Calota VW abobadada) */}
      {wheelConfigs.map(({ pos, side }, idx) => (
        <group
          key={`wheel-${idx}`}
          position={pos}
          rotation={[0, 0, side === 1 ? -Math.PI / 2 : Math.PI / 2]}
        >
          <mesh geometry={wheelGeos.tireGeo} raycast={NOOP_RAYCAST}>
            <meshStandardMaterial
              color="#0284c7"
              wireframe
              transparent
              opacity={lineOpacity * 0.42}
              depthWrite={false}
            />
          </mesh>
          <mesh geometry={wheelGeos.rimGeo} raycast={NOOP_RAYCAST}>
            <meshBasicMaterial
              color="#38bdf8"
              wireframe
              transparent
              opacity={lineOpacity * 0.6}
              depthWrite={false}
            />
          </mesh>
          <mesh geometry={wheelGeos.hubcapGeo} raycast={NOOP_RAYCAST}>
            <meshStandardMaterial
              color="#7dd3fc"
              emissive="#38bdf8"
              emissiveIntensity={0.25}
              transparent
              opacity={shellOpacity * 1.4}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

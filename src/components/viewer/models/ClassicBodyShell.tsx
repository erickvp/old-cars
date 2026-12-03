import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  NOOP_RAYCAST,
  createLoftedBodyGeometry,
  createTireWheelGeometries,
  createTubeFromPoints,
} from './geometryUtils';
import type { FrontEngineCarPreset } from './frontEnginePresets';

interface ClassicBodyShellProps {
  preset: FrontEngineCarPreset;
  wireframeOpacity: number;
  visible: boolean;
  isHighlighted: boolean;
}

function pushPolyline(
  positions: number[],
  pts: Array<[number, number, number]>,
  closed = false,
) {
  for (let i = 0; i < pts.length - 1; i++) {
    positions.push(...pts[i], ...pts[i + 1]);
  }
  if (closed && pts.length > 2) {
    positions.push(...pts[pts.length - 1], ...pts[0]);
  }
}

/**
 * Carroceria CAD em dupla curvatura para clássicos brasileiros de motor dianteiro
 * (Belina perua, Chevette cupê e Opala sedã longo) em modo Wireframe / Raio-X.
 */
export function ClassicBodyShell({
  preset,
  wireframeOpacity,
  visible,
  isHighlighted,
}: ClassicBodyShellProps) {
  const { bodyLoft, wheelGeos, frontBumperGeo, rearBumperGeo, detailLinesGeo } =
    useMemo(() => {
      const body = createLoftedBodyGeometry(preset.stations, 14);
      const wheels = createTireWheelGeometries();

      const bw = preset.bumperHalfWidth;
      const fz = preset.frontBumperZ;
      const rz = preset.rearBumperZ;

      const fBumper = createTubeFromPoints(
        [
          [bw, 0.34, fz - 0.14],
          [bw * 0.72, 0.34, fz],
          [0, 0.34, fz + 0.03],
          [-bw * 0.72, 0.34, fz],
          [-bw, 0.34, fz - 0.14],
        ],
        0.03,
        24,
        10,
      );
      const rBumper = createTubeFromPoints(
        [
          [bw, 0.35, rz + 0.14],
          [bw * 0.72, 0.35, rz],
          [0, 0.35, rz - 0.03],
          [-bw * 0.72, 0.35, rz],
          [-bw, 0.35, rz + 0.14],
        ],
        0.03,
        24,
        10,
      );

      const lines: number[] = [];
      pushPolyline(lines, preset.windshieldFrame, true);
      pushPolyline(lines, preset.rearWindowFrame, true);

      for (const side of [1, -1] as const) {
        for (const winPts of preset.sideWindows) {
          pushPolyline(
            lines,
            winPts.map(([x, y, z]) => [x * side, y, z]),
            true,
          );
        }
        // Recortes laterais das portas
        const beltY = 0.90;
        const sillY = 0.25;
        const doorX = preset.trackHalfWidth + 0.09;
        pushPolyline(lines, [
          [side * doorX, beltY, preset.doorSeamZ[0]],
          [side * doorX, sillY, preset.doorSeamZ[0]],
          [side * doorX, sillY, preset.doorSeamZ[1]],
          [side * doorX, beltY, preset.doorSeamZ[1]],
        ]);
      }

      // Grade frontal horizontal clássica
      const gz = preset.grilleZ;
      const gy = preset.grilleY;
      const gw = preset.grilleHalfWidth;
      pushPolyline(
        lines,
        [
          [gw, gy + 0.08, gz],
          [gw, gy - 0.08, gz],
          [-gw, gy - 0.08, gz],
          [-gw, gy + 0.08, gz],
        ],
        true,
      );
      for (const yOff of [-0.035, 0, 0.035]) {
        pushPolyline(lines, [
          [-gw + 0.02, gy + yOff, gz],
          [gw - 0.02, gy + yOff, gz],
        ]);
      }

      // Vincos do capô dianteiro
      pushPolyline(lines, [
        [0, gy + 0.14, gz - 0.05],
        [0, 0.90, preset.doorSeamZ[0] + 0.15],
      ]);

      const dGeo = new THREE.BufferGeometry();
      dGeo.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3));

      return {
        bodyLoft: body,
        wheelGeos: wheels,
        frontBumperGeo: fBumper,
        rearBumperGeo: rBumper,
        detailLinesGeo: dGeo,
      };
    }, [preset]);

  useEffect(() => {
    return () => {
      bodyLoft.surfaceGeo.dispose();
      bodyLoft.contourGeo.dispose();
      wheelGeos.tireGeo.dispose();
      wheelGeos.rimGeo.dispose();
      wheelGeos.hubcapGeo.dispose();
      frontBumperGeo.dispose();
      rearBumperGeo.dispose();
      detailLinesGeo.dispose();
    };
  }, [bodyLoft, wheelGeos, frontBumperGeo, rearBumperGeo, detailLinesGeo]);

  if (!visible || wireframeOpacity <= 1) return null;

  const normOpacity = wireframeOpacity / 100;
  const shellOpacity = normOpacity * (isHighlighted ? 0.22 : 0.09);
  const lineOpacity = Math.min(1, normOpacity * (isHighlighted ? 0.95 : 0.68));
  const lineColor = isHighlighted ? '#7dd3fc' : '#38bdf8';

  const wheelY = 0.316 * preset.wheelScale;
  const wheelConfigs: Array<{ pos: [number, number, number]; side: 1 | -1 }> = [
    { pos: [preset.trackHalfWidth, wheelY, preset.wheelBaseFrontZ], side: 1 },
    { pos: [-preset.trackHalfWidth, wheelY, preset.wheelBaseFrontZ], side: -1 },
    { pos: [preset.trackHalfWidth, wheelY, preset.wheelBaseRearZ], side: 1 },
    { pos: [-preset.trackHalfWidth, wheelY, preset.wheelBaseRearZ], side: -1 },
  ];

  return (
    <group>
      {/* Casco lofted principal */}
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

      {/* Vidros, portas, grade e vincos */}
      <lineSegments geometry={detailLinesGeo} raycast={NOOP_RAYCAST}>
        <lineBasicMaterial
          color="#bae6fd"
          transparent
          opacity={lineOpacity * 0.86}
          depthWrite={false}
        />
      </lineSegments>

      {/* Para-choques envolventes */}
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

      {/* Faróis dianteiros (retangulares na Belina/Chevette ou 4 redondos no Opala) */}
      {[1, -1].map((side) =>
        preset.headlightStyle === 'round_quad' ? (
          <group
            key={`hl-quad-${side}`}
            position={[side * (preset.grilleHalfWidth + 0.16), preset.grilleY, preset.grilleZ - 0.04]}
          >
            {[-0.08, 0.08].map((xOff, idx) => (
              <mesh key={idx} position={[side * xOff, 0, 0]} raycast={NOOP_RAYCAST}>
                <ringGeometry args={[0.045, 0.066, 20]} />
                <meshBasicMaterial
                  color="#e0f2fe"
                  transparent
                  opacity={lineOpacity * 0.9}
                  side={THREE.DoubleSide}
                  depthWrite={false}
                />
              </mesh>
            ))}
          </group>
        ) : (
          <mesh
            key={`hl-rect-${side}`}
            position={[side * (preset.grilleHalfWidth + 0.16), preset.grilleY, preset.grilleZ - 0.03]}
            raycast={NOOP_RAYCAST}
          >
            <boxGeometry args={[0.22, 0.13, 0.04]} />
            <meshBasicMaterial
              color="#bae6fd"
              wireframe
              transparent
              opacity={lineOpacity * 0.85}
              depthWrite={false}
            />
          </mesh>
        ),
      )}

      {/* Lanternas traseiras */}
      {[1, -1].map((side) => (
        <mesh
          key={`tl-${side}`}
          position={[side * (preset.bumperHalfWidth - 0.16), 0.66, preset.rearBumperZ + 0.08]}
          raycast={NOOP_RAYCAST}
        >
          <boxGeometry args={[0.24, 0.11, 0.045]} />
          <meshBasicMaterial
            color="#38bdf8"
            wireframe
            transparent
            opacity={lineOpacity * 0.82}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* 4 Rodas */}
      {wheelConfigs.map(({ pos, side }, idx) => (
        <group
          key={`wheel-${idx}`}
          position={pos}
          scale={[preset.wheelScale, preset.wheelScale, preset.wheelScale]}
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
              opacity={lineOpacity * 0.62}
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

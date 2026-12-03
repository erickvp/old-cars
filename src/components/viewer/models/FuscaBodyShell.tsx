import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

interface FuscaBodyShellProps {
  wireframeOpacity: number; // 0..100
  visible: boolean;
  isHighlighted: boolean;
}

const NOOP_RAYCAST: THREE.Object3D['raycast'] = () => {};

/**
 * Silhueta clássica do VW Fusca (Tipo 1) renderizada em Wireframe / Raio-X blueprint.
 * Todas as malhas desativam raycast para não bloquear a seleção dos subsistemas internos.
 */
export function FuscaBodyShell({
  wireframeOpacity,
  visible,
  isHighlighted,
}: FuscaBodyShellProps) {
  const { bodyGeo, frontFenderGeo, rearFenderGeo, windowCutoutGeo } = useMemo(() => {
    // Perfil lateral do Fusca (sx = longitudinal -Z traseira .. +Z frente; sy = altura Y)
    const bodyShape = new THREE.Shape();
    bodyShape.moveTo(-1.95, 0.34);
    bodyShape.lineTo(1.88, 0.34);
    // Nariz e capô dianteiro inclinado característico
    bodyShape.bezierCurveTo(2.02, 0.42, 2.02, 0.58, 1.88, 0.68);
    bodyShape.bezierCurveTo(1.60, 0.84, 1.15, 0.94, 0.72, 0.96);
    // Para-brisa inclinado até o topo da cabine
    bodyShape.lineTo(0.42, 1.38);
    // Teto abobadado clássico + vidro traseiro fastback
    bodyShape.bezierCurveTo(0.08, 1.50, -0.52, 1.48, -0.96, 1.24);
    bodyShape.bezierCurveTo(-1.35, 1.04, -1.68, 0.84, -1.92, 0.60);
    bodyShape.bezierCurveTo(-2.02, 0.48, -2.02, 0.38, -1.95, 0.34);

    const extrudedBody = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 1.06,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.05,
      bevelSegments: 2,
      curveSegments: 22,
    });
    extrudedBody.translate(0, 0, -0.53);

    // Recorte visual das janelas laterais (wireframe de contorno das áreas envidraçadas)
    const winShape = new THREE.Shape();
    winShape.moveTo(-0.88, 1.18);
    winShape.bezierCurveTo(-0.52, 1.38, 0.04, 1.40, 0.35, 1.30);
    winShape.lineTo(0.56, 0.99);
    winShape.lineTo(-0.88, 0.99);
    winShape.closePath();

    const extrudedWin = new THREE.ExtrudeGeometry(winShape, {
      depth: 1.18,
      bevelEnabled: false,
      curveSegments: 14,
    });
    extrudedWin.translate(0, 0, -0.59);

    // Para-lama dianteiro abaulado (centrado ao redor de z = +1.20)
    const fFender = new THREE.Shape();
    fFender.moveTo(-0.46, 0.24);
    fFender.bezierCurveTo(-0.44, 0.62, -0.18, 0.74, 0.05, 0.74);
    fFender.bezierCurveTo(0.32, 0.74, 0.56, 0.60, 0.62, 0.30);
    fFender.lineTo(0.38, 0.28);
    fFender.absarc(0.0, 0.32, 0.34, 0, Math.PI, false);
    fFender.closePath();

    const fFenderGeo = new THREE.ExtrudeGeometry(fFender, {
      depth: 0.26,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 2,
      curveSegments: 18,
    });
    fFenderGeo.translate(0, 0, -0.13);

    // Para-lama traseiro abaulado (centrado ao redor de z = -1.20)
    const rFender = new THREE.Shape();
    rFender.moveTo(-0.56, 0.26);
    rFender.bezierCurveTo(-0.52, 0.64, -0.24, 0.76, 0.02, 0.76);
    rFender.bezierCurveTo(0.30, 0.76, 0.44, 0.58, 0.45, 0.24);
    rFender.lineTo(0.34, 0.26);
    rFender.absarc(0.0, 0.32, 0.34, 0, Math.PI, false);
    rFender.closePath();

    const rFenderGeo = new THREE.ExtrudeGeometry(rFender, {
      depth: 0.26,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 2,
      curveSegments: 18,
    });
    rFenderGeo.translate(0, 0, -0.13);

    return {
      bodyGeo: extrudedBody,
      frontFenderGeo: fFenderGeo,
      rearFenderGeo: rFenderGeo,
      windowCutoutGeo: extrudedWin,
    };
  }, []);

  useEffect(() => {
    return () => {
      bodyGeo.dispose();
      frontFenderGeo.dispose();
      rearFenderGeo.dispose();
      windowCutoutGeo.dispose();
    };
  }, [bodyGeo, frontFenderGeo, rearFenderGeo, windowCutoutGeo]);

  if (!visible || wireframeOpacity <= 1) return null;

  const normOpacity = wireframeOpacity / 100;
  const shellOpacity = normOpacity * (isHighlighted ? 0.24 : 0.11);
  const wireOpacity = Math.min(1, normOpacity * (isHighlighted ? 0.95 : 0.62));
  const wireColor = isHighlighted ? '#7dd3fc' : '#38bdf8';

  const wheelPositions: Array<[number, number, number]> = [
    [0.66, 0.32, 1.2],
    [-0.66, 0.32, 1.2],
    [0.66, 0.32, -1.2],
    [-0.66, 0.32, -1.2],
  ];

  return (
    <group>
      {/* Corpo central principal (rotacionado -90deg em Y para mapear +sx -> +Z frente) */}
      <group rotation={[0, -Math.PI / 2, 0]}>
        <mesh geometry={bodyGeo} raycast={NOOP_RAYCAST}>
          <meshStandardMaterial
            color="#0ea5e9"
            emissive="#0284c7"
            emissiveIntensity={0.2}
            transparent
            opacity={shellOpacity}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh geometry={bodyGeo} raycast={NOOP_RAYCAST}>
          <meshBasicMaterial
            color={wireColor}
            wireframe
            transparent
            opacity={wireOpacity * 0.55}
            depthWrite={false}
          />
        </mesh>

        {/* Contorno das janelas laterais */}
        <mesh geometry={windowCutoutGeo} raycast={NOOP_RAYCAST}>
          <meshBasicMaterial
            color="#bae6fd"
            wireframe
            transparent
            opacity={wireOpacity * 0.4}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* 4 Para-lamas abaulados */}
      {[0.65, -0.65].map((xPos) => (
        <group key={`fenders-${xPos}`}>
          <group position={[xPos, 0, 1.2]} rotation={[0, -Math.PI / 2, 0]}>
            <mesh geometry={frontFenderGeo} raycast={NOOP_RAYCAST}>
              <meshStandardMaterial
                color="#0ea5e9"
                transparent
                opacity={shellOpacity * 1.1}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh geometry={frontFenderGeo} raycast={NOOP_RAYCAST}>
              <meshBasicMaterial
                color={wireColor}
                wireframe
                transparent
                opacity={wireOpacity * 0.68}
                depthWrite={false}
              />
            </mesh>
          </group>

          <group position={[xPos, 0, -1.2]} rotation={[0, -Math.PI / 2, 0]}>
            <mesh geometry={rearFenderGeo} raycast={NOOP_RAYCAST}>
              <meshStandardMaterial
                color="#0ea5e9"
                transparent
                opacity={shellOpacity * 1.1}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh geometry={rearFenderGeo} raycast={NOOP_RAYCAST}>
              <meshBasicMaterial
                color={wireColor}
                wireframe
                transparent
                opacity={wireOpacity * 0.68}
                depthWrite={false}
              />
            </mesh>
          </group>
        </group>
      ))}

      {/* Plataforma de assoalho e túnel central */}
      <mesh position={[0, 0.21, 0]} raycast={NOOP_RAYCAST}>
        <boxGeometry args={[1.18, 0.04, 3.1]} />
        <meshBasicMaterial
          color="#0284c7"
          wireframe
          transparent
          opacity={wireOpacity * 0.45}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 0.27, 0]} raycast={NOOP_RAYCAST}>
        <boxGeometry args={[0.16, 0.11, 2.55]} />
        <meshBasicMaterial
          color="#38bdf8"
          wireframe
          transparent
          opacity={wireOpacity * 0.6}
          depthWrite={false}
        />
      </mesh>

      {/* Estribos laterais (Running boards) */}
      {[0.67, -0.67].map((xPos) => (
        <mesh key={`step-${xPos}`} position={[xPos, 0.23, 0]} raycast={NOOP_RAYCAST}>
          <boxGeometry args={[0.18, 0.04, 1.48]} />
          <meshBasicMaterial
            color={wireColor}
            wireframe
            transparent
            opacity={wireOpacity * 0.7}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* Para-choques dianteiro e traseiro */}
      {[2.05, -2.05].map((zPos) => (
        <group key={`bumper-${zPos}`} position={[0, 0.33, zPos]}>
          <mesh raycast={NOOP_RAYCAST}>
            <boxGeometry args={[1.44, 0.07, 0.06]} />
            <meshBasicMaterial
              color="#7dd3fc"
              wireframe
              transparent
              opacity={wireOpacity * 0.85}
              depthWrite={false}
            />
          </mesh>
          {/* Garras do para-choque */}
          {[-0.38, 0.38].map((xG) => (
            <mesh key={`guard-${xG}`} position={[xG, 0.04, 0]} raycast={NOOP_RAYCAST}>
              <boxGeometry args={[0.045, 0.14, 0.07]} />
              <meshBasicMaterial
                color="#7dd3fc"
                wireframe
                transparent
                opacity={wireOpacity * 0.8}
                depthWrite={false}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Faróis redondos dianteiros 7" */}
      {[0.57, -0.57].map((xPos) => (
        <group key={`headlight-${xPos}`} position={[xPos, 0.61, 1.72]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} raycast={NOOP_RAYCAST}>
            <cylinderGeometry args={[0.095, 0.095, 0.05, 16]} />
            <meshBasicMaterial
              color="#bae6fd"
              wireframe
              transparent
              opacity={wireOpacity * 0.9}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, 0, 0.03]} raycast={NOOP_RAYCAST}>
            <ringGeometry args={[0.068, 0.088, 20]} />
            <meshBasicMaterial
              color="#7dd3fc"
              transparent
              opacity={wireOpacity * 0.75}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}

      {/* Lanternas traseiras ("Fafá" / clássicas) */}
      {[0.57, -0.57].map((xPos) => (
        <mesh
          key={`taillight-${xPos}`}
          position={[xPos, 0.56, -1.78]}
          rotation={[0.25, 0, 0]}
          raycast={NOOP_RAYCAST}
        >
          <boxGeometry args={[0.09, 0.14, 0.06]} />
          <meshBasicMaterial
            color="#38bdf8"
            wireframe
            transparent
            opacity={wireOpacity * 0.75}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* 4 Rodas + Calotas em Wireframe */}
      {wheelPositions.map(([wx, wy, wz], idx) => (
        <group key={`wheel-${idx}`} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]}>
          <mesh raycast={NOOP_RAYCAST}>
            <cylinderGeometry args={[0.31, 0.31, 0.17, 20]} />
            <meshBasicMaterial
              color="#38bdf8"
              wireframe
              transparent
              opacity={wireOpacity * 0.55}
              depthWrite={false}
            />
          </mesh>
          <mesh raycast={NOOP_RAYCAST}>
            <cylinderGeometry args={[0.16, 0.16, 0.19, 14]} />
            <meshBasicMaterial
              color="#7dd3fc"
              wireframe
              transparent
              opacity={wireOpacity * 0.7}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

import * as THREE from 'three';

export const NOOP_RAYCAST: THREE.Object3D['raycast'] = () => {};

export interface BodyStation {
  z: number;
  yBottom: number;
  yBelt: number;
  yTop: number;
  wBottom: number;
  wBelt: number;
  wTop: number;
}

export interface LoftedGeometryResult {
  surfaceGeo: THREE.BufferGeometry;
  contourGeo: THREE.BufferGeometry;
}

/**
 * Gera a carroceria em dupla curvatura por lofting de estações longitudinais,
 * retornando a superfície indexada e um wireframe de contornos limpos (sem diagonais).
 */
export function createLoftedBodyGeometry(
  stations: BodyStation[],
  halfSplineSamples = 14,
): LoftedGeometryResult {
  const rings: THREE.Vector3[][] = [];

  for (const s of stations) {
    // Meia seção direita (topo -> linha de cintura -> assoalho)
    const rightControlPts = [
      new THREE.Vector2(0, s.yTop),
      new THREE.Vector2(s.wTop * 0.68, s.yTop - (s.yTop - s.yBelt) * 0.08),
      new THREE.Vector2(s.wTop + (s.wBelt - s.wTop) * 0.42, s.yBelt + (s.yTop - s.yBelt) * 0.48),
      new THREE.Vector2(s.wBelt, s.yBelt),
      new THREE.Vector2(s.wBottom, s.yBottom + (s.yBelt - s.yBottom) * 0.14),
      new THREE.Vector2(s.wBottom * 0.82, s.yBottom),
      new THREE.Vector2(0, s.yBottom),
    ];

    const spline = new THREE.SplineCurve(rightControlPts);
    const rightPts = spline.getPoints(halfSplineSamples);

    const ring: THREE.Vector3[] = [];
    // Lado direito (+X) do topo até o fundo
    for (let i = 0; i < rightPts.length; i++) {
      ring.push(new THREE.Vector3(rightPts[i].x, rightPts[i].y, s.z));
    }
    // Lado esquerdo (-X) espelhado do fundo até o topo (sem duplicar fundo/topo)
    for (let i = rightPts.length - 2; i >= 1; i--) {
      ring.push(new THREE.Vector3(-rightPts[i].x, rightPts[i].y, s.z));
    }
    rings.push(ring);
  }

  const ringCount = rings[0].length;
  const positions: number[] = [];
  const indices: number[] = [];

  for (const ring of rings) {
    for (const p of ring) {
      positions.push(p.x, p.y, p.z);
    }
  }

  for (let s = 0; s < rings.length - 1; s++) {
    const rowA = s * ringCount;
    const rowB = (s + 1) * ringCount;
    for (let i = 0; i < ringCount; i++) {
      const next = (i + 1) % ringCount;
      const a = rowA + i;
      const b = rowA + next;
      const c = rowB + i;
      const d = rowB + next;
      indices.push(a, b, c);
      indices.push(b, d, c);
    }
  }

  const surfaceGeo = new THREE.BufferGeometry();
  surfaceGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  surfaceGeo.setIndex(indices);
  surfaceGeo.computeVertexNormals();

  // Contorno limpo (nervuras transversais + linhas longitudinais de fluxo)
  const linePositions: number[] = [];

  // Nervuras transversais
  for (let s = 0; s < rings.length; s++) {
    const ring = rings[s];
    for (let i = 0; i < ringCount; i++) {
      const p1 = ring[i];
      const p2 = ring[(i + 1) % ringCount];
      linePositions.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
    }
  }

  // Linhas longitudinais selecionadas (espinha superior, teto, cintura, base)
  const longitudinalIndices = [
    0,
    Math.round(halfSplineSamples * 0.28),
    Math.round(halfSplineSamples * 0.54),
    Math.round(halfSplineSamples * 0.8),
    halfSplineSamples,
    ringCount - Math.round(halfSplineSamples * 0.8),
    ringCount - Math.round(halfSplineSamples * 0.54),
    ringCount - Math.round(halfSplineSamples * 0.28),
  ];

  for (const idx of longitudinalIndices) {
    for (let s = 0; s < rings.length - 1; s++) {
      const p1 = rings[s][idx];
      const p2 = rings[s + 1][idx];
      linePositions.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
    }
  }

  const contourGeo = new THREE.BufferGeometry();
  contourGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(linePositions, 3),
  );

  return { surfaceGeo, contourGeo };
}

export interface FenderOptions {
  isFront: boolean;
  side: 1 | -1;
}

/**
 * Gera para-lama abaulado clássico do Fusca em dupla curvatura, com contorno CAD limpo.
 */
export function createSculptedFenderGeometry({
  isFront,
  side,
}: FenderOptions): LoftedGeometryResult {
  // Pontos ao longo do arco (z, yExterno/coroa, yRecorteInternoRoda)
  const archProfile: Array<[number, number, number]> = isFront
    ? [
        [0.68, 0.23, 0.23],
        [0.74, 0.44, 0.25],
        [0.86, 0.62, 0.43],
        [1.03, 0.72, 0.59],
        [1.20, 0.75, 0.64],
        [1.38, 0.73, 0.60],
        [1.56, 0.68, 0.49],
        [1.72, 0.59, 0.35],
        [1.82, 0.47, 0.28],
        [1.86, 0.34, 0.27],
      ]
    : [
        [-0.72, 0.23, 0.23],
        [-0.77, 0.46, 0.26],
        [-0.89, 0.64, 0.45],
        [-1.04, 0.74, 0.60],
        [-1.20, 0.77, 0.64],
        [-1.37, 0.74, 0.59],
        [-1.53, 0.66, 0.46],
        [-1.67, 0.54, 0.31],
        [-1.75, 0.38, 0.26],
        [-1.78, 0.28, 0.25],
      ];

  const xInner = 0.51;
  const fenderWidth = 0.27;
  const crossPtsCount = 7;

  const grid: THREE.Vector3[][] = [];

  for (let u = 0; u < archProfile.length; u++) {
    const [z, yTop, yLip] = archProfile[u];
    const row: THREE.Vector3[] = [];
    // Taper suave nas pontas dianteira/traseira do para-lama
    const endTaper =
      u === 0 || u === archProfile.length - 1
        ? 0.78
        : u === 1 || u === archProfile.length - 2
          ? 0.92
          : 1.0;

    for (let v = 0; v < crossPtsCount; v++) {
      const t = v / (crossPtsCount - 1); // 0 = junção carroceria, 1 = lábio roda
      // Curva transversal abaulada
      const xFrac = Math.sin(t * Math.PI * 0.62);
      const x = side * (xInner + fenderWidth * endTaper * xFrac);
      const y =
        t < 0.45
          ? yTop + Math.sin((t / 0.45) * Math.PI * 0.5) * 0.025
          : THREE.MathUtils.lerp(yTop + 0.025, yLip, Math.pow((t - 0.45) / 0.55, 1.35));
      row.push(new THREE.Vector3(x, y, z));
    }
    grid.push(row);
  }

  const positions: number[] = [];
  const indices: number[] = [];

  for (const row of grid) {
    for (const p of row) {
      positions.push(p.x, p.y, p.z);
    }
  }

  for (let u = 0; u < grid.length - 1; u++) {
    for (let v = 0; v < crossPtsCount - 1; v++) {
      const a = u * crossPtsCount + v;
      const b = a + 1;
      const c = (u + 1) * crossPtsCount + v;
      const d = c + 1;
      if (side === 1) {
        indices.push(a, c, b);
        indices.push(b, c, d);
      } else {
        indices.push(a, b, c);
        indices.push(b, d, c);
      }
    }
  }

  const surfaceGeo = new THREE.BufferGeometry();
  surfaceGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  surfaceGeo.setIndex(indices);
  surfaceGeo.computeVertexNormals();

  // Contorno limpo sem diagonais
  const linePositions: number[] = [];
  // Linhas longitudinais ao longo do arco
  for (const v of [0, 2, 4, 6]) {
    for (let u = 0; u < grid.length - 1; u++) {
      const p1 = grid[u][v];
      const p2 = grid[u + 1][v];
      linePositions.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
    }
  }
  // Nervuras transversais a cada passo
  for (let u = 0; u < grid.length; u += 1) {
    for (let v = 0; v < crossPtsCount - 1; v++) {
      const p1 = grid[u][v];
      const p2 = grid[u][v + 1];
      linePositions.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
    }
  }

  const contourGeo = new THREE.BufferGeometry();
  contourGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(linePositions, 3),
  );

  return { surfaceGeo, contourGeo };
}

/**
 * Gera geometrias detalhadas (LatheGeometry) de pneu 165/80 R15, roda de aço e calota abobadada VW.
 */
export function createTireWheelGeometries() {
  // Perfil do pneu em coordenadas (raio, largura axial Y)
  const tirePts = [
    new THREE.Vector2(0.188, -0.072),
    new THREE.Vector2(0.245, -0.088),
    new THREE.Vector2(0.296, -0.082),
    new THREE.Vector2(0.314, -0.056),
    new THREE.Vector2(0.316, 0.0),
    new THREE.Vector2(0.314, 0.056),
    new THREE.Vector2(0.296, 0.082),
    new THREE.Vector2(0.245, 0.088),
    new THREE.Vector2(0.188, 0.072),
  ];
  const tireGeo = new THREE.LatheGeometry(tirePts, 28);

  // Roda de aço estampada côncava
  const rimPts = [
    new THREE.Vector2(0.035, -0.03),
    new THREE.Vector2(0.125, -0.032),
    new THREE.Vector2(0.16, 0.025),
    new THREE.Vector2(0.19, 0.068),
    new THREE.Vector2(0.192, -0.068),
    new THREE.Vector2(0.155, -0.055),
  ];
  const rimGeo = new THREE.LatheGeometry(rimPts, 24);

  // Calota clássica VW abobadada (lado externo +Y da Lathe)
  const hubPts = [
    new THREE.Vector2(0.0, 0.078),
    new THREE.Vector2(0.055, 0.075),
    new THREE.Vector2(0.10, 0.058),
    new THREE.Vector2(0.124, 0.026),
    new THREE.Vector2(0.124, 0.014),
  ];
  const hubcapGeo = new THREE.LatheGeometry(hubPts, 22);

  return { tireGeo, rimGeo, hubcapGeo };
}

/**
 * Cria geometria tubular curva a partir de pontos 3D.
 */
export function createTubeFromPoints(
  points: Array<[number, number, number]>,
  radius: number,
  tubularSegments = 24,
  radialSegments = 8,
): THREE.TubeGeometry {
  const vectors = points.map(([x, y, z]) => new THREE.Vector3(x, y, z));
  const curve = new THREE.CatmullRomCurve3(vectors);
  return new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, false);
}

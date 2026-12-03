import type { BodyStation } from './geometryUtils';

export type FrontEngineDrivetrain = 'fwd' | 'rwd';
export type FrontEngineType = 'i4_cht' | 'i4_ohc' | 'i6_250';
export type FrontSteeringType = 'rack' | 'box';
export type HeadlightStyle = 'rect' | 'round_quad';

export interface FrontEngineCarPreset {
  id: string;
  stations: BodyStation[];
  wheelBaseFrontZ: number;
  wheelBaseRearZ: number;
  trackHalfWidth: number;
  wheelScale: number;
  drivetrain: FrontEngineDrivetrain;
  engineType: FrontEngineType;
  steeringType: FrontSteeringType;
  headlightStyle: HeadlightStyle;
  grilleZ: number;
  grilleY: number;
  grilleHalfWidth: number;
  frontBumperZ: number;
  rearBumperZ: number;
  bumperHalfWidth: number;
  hoodCenterZ: number;
  dashZ: number;
  dashY: number;
  dashHalfWidth: number;
  steeringWheelPos: [number, number, number];
  engineCenterZ: number;
  radiatorZ: number;
  footprint: {
    halfWidth: number;
    halfLength: number;
  };
  /** Janelas e portas laterais (lado +X, espelhadas automaticamente para -X) */
  sideWindows: Array<Array<[number, number, number]>>;
  windshieldFrame: Array<[number, number, number]>;
  rearWindowFrame: Array<[number, number, number]>;
  doorSeamZ: [number, number];
}

export const FRONT_ENGINE_PRESETS: Record<string, FrontEngineCarPreset> = {
  'ford-belina-1970-1991': {
    id: 'ford-belina-1970-1991',
    stations: [
      { z: 2.20, yBottom: 0.34, yBelt: 0.62, yTop: 0.65, wBottom: 0.56, wBelt: 0.64, wTop: 0.52 },
      { z: 2.08, yBottom: 0.28, yBelt: 0.72, yTop: 0.76, wBottom: 0.70, wBelt: 0.74, wTop: 0.64 },
      { z: 1.72, yBottom: 0.24, yBelt: 0.79, yTop: 0.84, wBottom: 0.76, wBelt: 0.78, wTop: 0.68 },
      { z: 1.32, yBottom: 0.22, yBelt: 0.84, yTop: 0.88, wBottom: 0.77, wBelt: 0.79, wTop: 0.70 },
      { z: 0.82, yBottom: 0.21, yBelt: 0.88, yTop: 0.92, wBottom: 0.78, wBelt: 0.80, wTop: 0.71 },
      { z: 0.36, yBottom: 0.21, yBelt: 0.90, yTop: 1.36, wBottom: 0.78, wBelt: 0.80, wTop: 0.58 },
      { z: -0.25, yBottom: 0.21, yBelt: 0.91, yTop: 1.39, wBottom: 0.78, wBelt: 0.80, wTop: 0.59 },
      { z: -0.95, yBottom: 0.21, yBelt: 0.91, yTop: 1.38, wBottom: 0.78, wBelt: 0.80, wTop: 0.59 },
      { z: -1.68, yBottom: 0.24, yBelt: 0.90, yTop: 1.34, wBottom: 0.76, wBelt: 0.78, wTop: 0.57 },
      { z: -2.06, yBottom: 0.29, yBelt: 0.86, yTop: 0.96, wBottom: 0.72, wBelt: 0.74, wTop: 0.60 },
      { z: -2.18, yBottom: 0.35, yBelt: 0.66, yTop: 0.72, wBottom: 0.60, wBelt: 0.66, wTop: 0.54 },
    ],
    wheelBaseFrontZ: 1.32,
    wheelBaseRearZ: -1.12,
    trackHalfWidth: 0.68,
    wheelScale: 0.96,
    drivetrain: 'fwd',
    engineType: 'i4_cht',
    steeringType: 'rack',
    headlightStyle: 'rect',
    grilleZ: 2.21,
    grilleY: 0.57,
    grilleHalfWidth: 0.34,
    frontBumperZ: 2.26,
    rearBumperZ: -2.24,
    bumperHalfWidth: 0.76,
    hoodCenterZ: 1.48,
    dashZ: 0.60,
    dashY: 0.84,
    dashHalfWidth: 0.66,
    steeringWheelPos: [0.35, 0.92, 0.28],
    engineCenterZ: 1.38,
    radiatorZ: 1.88,
    footprint: { halfWidth: 0.84, halfLength: 2.26 },
    windshieldFrame: [
      [0.64, 0.94, 0.78],
      [0.54, 1.33, 0.38],
      [-0.54, 1.33, 0.38],
      [-0.64, 0.94, 0.78],
    ],
    rearWindowFrame: [
      [0.54, 1.31, -1.72],
      [0.60, 0.95, -2.02],
      [-0.60, 0.95, -2.02],
      [-0.54, 1.31, -1.72],
    ],
    sideWindows: [
      // Janela porta dianteira
      [
        [0.72, 0.93, 0.62],
        [0.60, 1.31, 0.34],
        [0.60, 1.34, -0.34],
        [0.74, 0.94, -0.34],
      ],
      // Janela lateral central
      [
        [0.74, 0.94, -0.42],
        [0.60, 1.34, -0.42],
        [0.60, 1.33, -1.04],
        [0.74, 0.94, -1.04],
      ],
      // Janela longa do bagageiro da perua
      [
        [0.74, 0.94, -1.12],
        [0.60, 1.33, -1.12],
        [0.59, 1.29, -1.70],
        [0.71, 0.93, -1.84],
      ],
    ],
    doorSeamZ: [0.68, -0.38],
  },

  'gm-chevette-1973-1993': {
    id: 'gm-chevette-1973-1993',
    stations: [
      { z: 2.06, yBottom: 0.32, yBelt: 0.58, yTop: 0.61, wBottom: 0.56, wBelt: 0.64, wTop: 0.50 },
      { z: 1.94, yBottom: 0.26, yBelt: 0.69, yTop: 0.73, wBottom: 0.68, wBelt: 0.72, wTop: 0.62 },
      { z: 1.56, yBottom: 0.22, yBelt: 0.76, yTop: 0.80, wBottom: 0.73, wBelt: 0.75, wTop: 0.66 },
      { z: 1.18, yBottom: 0.21, yBelt: 0.81, yTop: 0.85, wBottom: 0.75, wBelt: 0.76, wTop: 0.67 },
      { z: 0.72, yBottom: 0.20, yBelt: 0.85, yTop: 0.89, wBottom: 0.76, wBelt: 0.77, wTop: 0.68 },
      { z: 0.28, yBottom: 0.20, yBelt: 0.87, yTop: 1.31, wBottom: 0.76, wBelt: 0.78, wTop: 0.56 },
      { z: -0.45, yBottom: 0.20, yBelt: 0.88, yTop: 1.31, wBottom: 0.76, wBelt: 0.78, wTop: 0.56 },
      { z: -1.04, yBottom: 0.22, yBelt: 0.88, yTop: 0.94, wBottom: 0.75, wBelt: 0.76, wTop: 0.66 },
      { z: -1.58, yBottom: 0.26, yBelt: 0.85, yTop: 0.89, wBottom: 0.72, wBelt: 0.73, wTop: 0.64 },
      { z: -1.96, yBottom: 0.31, yBelt: 0.78, yTop: 0.82, wBottom: 0.66, wBelt: 0.68, wTop: 0.58 },
      { z: -2.05, yBottom: 0.35, yBelt: 0.64, yTop: 0.69, wBottom: 0.56, wBelt: 0.62, wTop: 0.52 },
    ],
    wheelBaseFrontZ: 1.24,
    wheelBaseRearZ: -1.16,
    trackHalfWidth: 0.66,
    wheelScale: 0.94,
    drivetrain: 'rwd',
    engineType: 'i4_ohc',
    steeringType: 'rack',
    headlightStyle: 'rect',
    grilleZ: 2.07,
    grilleY: 0.54,
    grilleHalfWidth: 0.34,
    frontBumperZ: 2.12,
    rearBumperZ: -2.11,
    bumperHalfWidth: 0.73,
    hoodCenterZ: 1.36,
    dashZ: 0.54,
    dashY: 0.81,
    dashHalfWidth: 0.64,
    steeringWheelPos: [0.33, 0.89, 0.22],
    engineCenterZ: 1.26,
    radiatorZ: 1.76,
    footprint: { halfWidth: 0.81, halfLength: 2.12 },
    windshieldFrame: [
      [0.62, 0.91, 0.68],
      [0.52, 1.28, 0.30],
      [-0.52, 1.28, 0.30],
      [-0.62, 0.91, 0.68],
    ],
    rearWindowFrame: [
      [0.52, 1.27, -0.50],
      [0.61, 0.93, -1.00],
      [-0.61, 0.93, -1.00],
      [-0.52, 1.27, -0.50],
    ],
    sideWindows: [
      [
        [0.70, 0.90, 0.54],
        [0.58, 1.26, 0.26],
        [0.58, 1.27, -0.34],
        [0.72, 0.91, -0.34],
      ],
      [
        [0.72, 0.91, -0.40],
        [0.58, 1.27, -0.40],
        [0.58, 1.24, -0.58],
        [0.70, 0.91, -0.88],
      ],
    ],
    doorSeamZ: [0.58, -0.36],
  },

  'gm-opala-1968-1992': {
    id: 'gm-opala-1968-1992',
    stations: [
      { z: 2.36, yBottom: 0.34, yBelt: 0.66, yTop: 0.69, wBottom: 0.64, wBelt: 0.74, wTop: 0.60 },
      { z: 2.22, yBottom: 0.28, yBelt: 0.77, yTop: 0.81, wBottom: 0.78, wBelt: 0.82, wTop: 0.71 },
      { z: 1.80, yBottom: 0.24, yBelt: 0.83, yTop: 0.88, wBottom: 0.82, wBelt: 0.85, wTop: 0.74 },
      { z: 1.38, yBottom: 0.22, yBelt: 0.87, yTop: 0.92, wBottom: 0.84, wBelt: 0.86, wTop: 0.76 },
      { z: 0.84, yBottom: 0.21, yBelt: 0.90, yTop: 0.95, wBottom: 0.85, wBelt: 0.87, wTop: 0.76 },
      { z: 0.36, yBottom: 0.21, yBelt: 0.92, yTop: 1.37, wBottom: 0.85, wBelt: 0.87, wTop: 0.64 },
      { z: -0.62, yBottom: 0.21, yBelt: 0.93, yTop: 1.36, wBottom: 0.85, wBelt: 0.87, wTop: 0.64 },
      { z: -1.16, yBottom: 0.23, yBelt: 0.93, yTop: 0.98, wBottom: 0.84, wBelt: 0.86, wTop: 0.74 },
      { z: -1.78, yBottom: 0.27, yBelt: 0.89, yTop: 0.93, wBottom: 0.81, wBelt: 0.83, wTop: 0.72 },
      { z: -2.24, yBottom: 0.32, yBelt: 0.81, yTop: 0.85, wBottom: 0.74, wBelt: 0.77, wTop: 0.66 },
      { z: -2.35, yBottom: 0.36, yBelt: 0.68, yTop: 0.72, wBottom: 0.64, wBelt: 0.70, wTop: 0.58 },
    ],
    wheelBaseFrontZ: 1.42,
    wheelBaseRearZ: -1.25,
    trackHalfWidth: 0.73,
    wheelScale: 1.03,
    drivetrain: 'rwd',
    engineType: 'i6_250',
    steeringType: 'box',
    headlightStyle: 'round_quad',
    grilleZ: 2.37,
    grilleY: 0.61,
    grilleHalfWidth: 0.36,
    frontBumperZ: 2.42,
    rearBumperZ: -2.41,
    bumperHalfWidth: 0.83,
    hoodCenterZ: 1.56,
    dashZ: 0.64,
    dashY: 0.88,
    dashHalfWidth: 0.72,
    steeringWheelPos: [0.38, 0.95, 0.30],
    engineCenterZ: 1.42,
    radiatorZ: 2.02,
    footprint: { halfWidth: 0.90, halfLength: 2.42 },
    windshieldFrame: [
      [0.69, 0.96, 0.80],
      [0.60, 1.33, 0.40],
      [-0.60, 1.33, 0.40],
      [-0.69, 0.96, 0.80],
    ],
    rearWindowFrame: [
      [0.60, 1.32, -0.68],
      [0.68, 0.98, -1.14],
      [-0.68, 0.98, -1.14],
      [-0.60, 1.32, -0.68],
    ],
    sideWindows: [
      // Porta dianteira
      [
        [0.78, 0.96, 0.66],
        [0.66, 1.32, 0.36],
        [0.66, 1.33, -0.14],
        [0.80, 0.96, -0.14],
      ],
      // Porta traseira
      [
        [0.80, 0.96, -0.22],
        [0.66, 1.33, -0.22],
        [0.66, 1.31, -0.68],
        [0.79, 0.96, -0.98],
      ],
    ],
    doorSeamZ: [0.70, -0.18],
  },
};

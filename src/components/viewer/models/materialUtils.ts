export interface SubsystemMaterialPalette {
  accentMetal: {
    color: string;
    emissive: string;
    emissiveIntensity: number;
    metalness: number;
    roughness: number;
    transparent: boolean;
    opacity: number;
  };
  castAluminum: {
    color: string;
    emissive: string;
    emissiveIntensity: number;
    metalness: number;
    roughness: number;
    transparent: boolean;
    opacity: number;
  };
  machinedSteel: {
    color: string;
    emissive: string;
    emissiveIntensity: number;
    metalness: number;
    roughness: number;
    transparent: boolean;
    opacity: number;
  };
  darkIron: {
    color: string;
    emissive: string;
    emissiveIntensity: number;
    metalness: number;
    roughness: number;
    transparent: boolean;
    opacity: number;
  };
  copperBrass: {
    color: string;
    emissive: string;
    emissiveIntensity: number;
    metalness: number;
    roughness: number;
    transparent: boolean;
    opacity: number;
  };
  glassScreen: {
    color: string;
    emissive: string;
    emissiveIntensity: number;
    metalness: number;
    roughness: number;
    transparent: boolean;
    opacity: number;
  };
}

/**
 * Paleta de materiais técnicos CAD para diferenciar alumínio fundido, aço usinado,
 * ferro/borracha e elementos de destaque sem perder a leitura por cor do subsistema.
 */
export function createSubsystemMaterials(
  accentColor: string,
  isSelected: boolean,
  isHovered: boolean,
  isDimmed: boolean,
): SubsystemMaterialPalette {
  const baseGlow = isSelected ? 0.55 : isHovered ? 0.34 : 0.12;
  const opacity = isDimmed ? 0.14 : 1;
  const transparent = isDimmed;

  return {
    accentMetal: {
      color: accentColor,
      emissive: accentColor,
      emissiveIntensity: baseGlow,
      metalness: 0.45,
      roughness: 0.32,
      transparent,
      opacity,
    },
    castAluminum: {
      color: '#94a3b8',
      emissive: accentColor,
      emissiveIntensity: isSelected ? 0.24 : isHovered ? 0.16 : 0.04,
      metalness: 0.72,
      roughness: 0.42,
      transparent,
      opacity,
    },
    machinedSteel: {
      color: '#cbd5e1',
      emissive: accentColor,
      emissiveIntensity: isSelected ? 0.22 : isHovered ? 0.14 : 0.03,
      metalness: 0.86,
      roughness: 0.22,
      transparent,
      opacity,
    },
    darkIron: {
      color: '#1e293b',
      emissive: accentColor,
      emissiveIntensity: isSelected ? 0.18 : isHovered ? 0.1 : 0.02,
      metalness: 0.35,
      roughness: 0.62,
      transparent,
      opacity,
    },
    copperBrass: {
      color: '#d97706',
      emissive: '#f59e0b',
      emissiveIntensity: isSelected ? 0.28 : isHovered ? 0.18 : 0.05,
      metalness: 0.78,
      roughness: 0.28,
      transparent,
      opacity,
    },
    glassScreen: {
      color: '#67e8f9',
      emissive: '#22d3ee',
      emissiveIntensity: isDimmed ? 0.05 : isSelected ? 0.95 : 0.65,
      metalness: 0.1,
      roughness: 0.15,
      transparent,
      opacity,
    },
  };
}

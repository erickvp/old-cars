import type { CarModel } from '../../types/car';
import { fuscaModel } from './fusca';

/**
 * Catálogo central de veículos do RetroCAD BR.
 * Novos modelos (ex: Belina, Chevette, Opala) devem ser criados em arquivos
 * separados em `src/data/cars/` e registrados neste array.
 */
export const CARS_CATALOG: CarModel[] = [
  fuscaModel,
  {
    id: 'ford-belina-1970-1991',
    brand: 'Ford',
    name: 'Belina / Corcel (I e II)',
    years: '1970–1991',
    chassisCode: 'Plataforma CHT / Renault 12 (BR)',
    status: 'coming_soon',
    description:
      'Perua nacional clássica com motor longitudinal dianteiro CHT/AP e tração dianteira. Em preparação para catalogação 3D.',
    modelAsset: { type: 'procedural' },
    baseSpecs: [],
    subsystems: [],
  },
  {
    id: 'gm-chevette-1973-1993',
    brand: 'Chevrolet',
    name: 'Chevette (1.4 / 1.6 OHC)',
    years: '1973–1993',
    chassisCode: 'Plataforma T-Car (RWD)',
    status: 'coming_soon',
    description:
      'Cupê/sedã compacto de tração traseira muito visado para projetos drift e restomod com swaps modernos. Em breve.',
    modelAsset: { type: 'procedural' },
    baseSpecs: [],
    subsystems: [],
  },
  {
    id: 'gm-opala-1968-1992',
    brand: 'Chevrolet',
    name: 'Opala / Caravan (4L e 6L)',
    years: '1968–1992',
    chassisCode: 'Plataforma V-Body / Rekord C',
    status: 'coming_soon',
    description:
      'Ícone de grande porte com motores 151 e 250 6-cilindros e ampla oferta de upgrades de freio, direção e injeção. Em breve.',
    modelAsset: { type: 'procedural' },
    baseSpecs: [],
    subsystems: [],
  },
];

export function getCarById(carId: string): CarModel {
  return CARS_CATALOG.find((car) => car.id === carId) ?? fuscaModel;
}

import type { CarModel } from '../../types/car';
import { fuscaModel } from './fusca';
import { belinaModel } from './belina';
import { chevetteModel } from './chevette';
import { opalaModel } from './opala';

/**
 * Catálogo central de veículos do RetroCAD BR.
 * Todos os 4 clássicos nacionais estão ativos com modelo 3D CAD,
 * catálogo técnico OEM/Restomod e links de compra atualizados.
 */
export const CARS_CATALOG: CarModel[] = [
  fuscaModel,
  belinaModel,
  chevetteModel,
  opalaModel,
];

export function getCarById(carId: string): CarModel {
  return CARS_CATALOG.find((car) => car.id === carId) ?? fuscaModel;
}

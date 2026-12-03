import type { PurchaseOption, SubsystemId } from '../../types/car';
import catalogPricesData from './catalog-prices.json';

interface VehiclePriceBucket {
  oem: Partial<Record<SubsystemId, PurchaseOption[]>>;
  upgrades: Record<string, PurchaseOption[]>;
}

interface CatalogPricesPayload {
  scrapedAt: string;
  currency: 'BRL';
  vehicles: Record<string, VehiclePriceBucket>;
}

const payload = catalogPricesData as CatalogPricesPayload;

export const CATALOG_PRICES_SCRAPED_AT = payload.scrapedAt;

export function getOemPurchaseOptions(
  vehicleId: string,
  subsystemId: SubsystemId,
): PurchaseOption[] {
  return payload.vehicles[vehicleId]?.oem?.[subsystemId] ?? [];
}

export function getUpgradePurchaseOptions(
  vehicleId: string,
  upgradeId: string,
): PurchaseOption[] {
  return payload.vehicles[vehicleId]?.upgrades?.[upgradeId] ?? [];
}

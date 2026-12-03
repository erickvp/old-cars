import type { PurchaseOption, SubsystemId } from '../../types/car';
import fuscaPricesData from './fusca-prices.json';

interface FuscaPricesPayload {
  scrapedAt: string;
  currency: 'BRL';
  vehicleId: string;
  oem: Partial<Record<SubsystemId, PurchaseOption[]>>;
  upgrades: Record<string, PurchaseOption[]>;
}

const payload = fuscaPricesData as FuscaPricesPayload;

export const FUSCA_PRICES_SCRAPED_AT = payload.scrapedAt;

export function getOemPurchaseOptions(subsystemId: SubsystemId): PurchaseOption[] {
  return payload.oem[subsystemId] ?? [];
}

export function getUpgradePurchaseOptions(upgradeId: string): PurchaseOption[] {
  return payload.upgrades[upgradeId] ?? [];
}

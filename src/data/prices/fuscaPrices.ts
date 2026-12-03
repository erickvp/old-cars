import type { PurchaseOption, SubsystemId } from '../../types/car';
import {
  CATALOG_PRICES_SCRAPED_AT,
  getOemPurchaseOptions as getCatalogOemPurchaseOptions,
  getUpgradePurchaseOptions as getCatalogUpgradePurchaseOptions,
} from './catalogPrices';

export const FUSCA_PRICES_SCRAPED_AT = CATALOG_PRICES_SCRAPED_AT;

export function getOemPurchaseOptions(subsystemId: SubsystemId): PurchaseOption[] {
  return getCatalogOemPurchaseOptions('vw-fusca-1970-1986', subsystemId);
}

export function getUpgradePurchaseOptions(upgradeId: string): PurchaseOption[] {
  return getCatalogUpgradePurchaseOptions('vw-fusca-1970-1986', upgradeId);
}

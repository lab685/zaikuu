// ==================================================================
// DEAL PRICING (pure helpers — no RN imports)
// ==================================================================

/** The deal that wins for one product: the lowest active special_price. */
export interface ActiveDealInfo {
  deal_id: string;
  deal_title: string;
  special_price: number;
  end_date: string;
}

/** One row of the products embed:
 *  deal_products(special_price, special_deals(...)) */
export interface DealProductEmbedRow {
  special_price: number;
  special_deals: {
    id: string;
    store_id: string;
    deal_title: string;
    is_active: boolean;
    start_date: string;
    end_date: string;
  } | null;
}

/**
 * Pick the active deal row with the LOWEST special_price.
 * Guards: deal must exist, be active, belong to `storeId`
 * (cross-store guard) and be inside [start_date, end_date).
 */
export function getActiveDealInfo(
  rows: DealProductEmbedRow[] | null | undefined,
  storeId: string,
  now: Date = new Date()
): ActiveDealInfo | null {
  const timestamp = now.getTime();
  let best: ActiveDealInfo | null = null;

  for (const row of rows ?? []) {
    const deal = row.special_deals;
    if (!deal || !deal.is_active || deal.store_id !== storeId) continue;

    const start = new Date(deal.start_date).getTime();
    const end = new Date(deal.end_date).getTime();
    if (!(start <= timestamp && timestamp < end)) continue;

    if (!best || row.special_price < best.special_price) {
      best = {
        deal_id: deal.id,
        deal_title: deal.deal_title,
        special_price: row.special_price,
        end_date: deal.end_date,
      };
    }
  }

  return best;
}

/**
 * Lowest price wins: never above the base price, never above the
 * permanent discounted price (a deal can only lower, never raise).
 */
export function getEffectivePrice(
  basePrice: number,
  discountedPrice: number | null | undefined,
  deal: ActiveDealInfo | null
): number {
  return Math.min(
    basePrice,
    discountedPrice ?? basePrice,
    deal?.special_price ?? Infinity
  );
}

/** Combined % off the ORIGINAL price, rounded; 0 when basePrice <= 0. */
export function getEffectiveDiscountPercent(
  basePrice: number,
  effectivePrice: number
): number {
  if (basePrice <= 0) return 0;
  return Math.round(((basePrice - effectivePrice) / basePrice) * 100);
}

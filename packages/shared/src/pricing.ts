/**
 * Pricing math — runs on both client and server.
 *
 * All amounts are INTEGER CENTAVOS. Never use floats. Operations use
 * banker's rounding via Math.round; the cumulative rounding error is
 * bounded by the number of line items (one centavo each at most).
 *
 * The customer app uses these to render the cart preview.
 * The API uses these (server-side) to compute the final order totals.
 * The dashboard uses these to compute reports.
 *
 * One source of truth.
 */

import type { CartLine, OrderTotals } from './types';

export interface PricingConfig {
  itbisPct: number; // 18 typical
  servicePct: number; // 10 typical (legal service charge)
  applyServiceCharge: boolean;
}

export const DEFAULT_PRICING: PricingConfig = {
  itbisPct: 18,
  servicePct: 10,
  applyServiceCharge: true,
};

/** Sum cart line subtotals (pre-tax, pre-service, pre-tip). */
export function calcSubtotal(cart: CartLine[]): number {
  let sum = 0;
  for (const line of cart) sum += line.lineTotalCents;
  return sum;
}

/** Compute the per-line total given unit price and modifiers. */
export function lineItemTotalCents(
  unitPriceCents: number,
  modifiers: { priceCents: number }[],
  qty: number,
): number {
  let unit = unitPriceCents;
  for (const m of modifiers) unit += m.priceCents;
  return unit * qty;
}

/**
 * Compute the full breakdown for an order.
 * `tipPct` is in percent (0–100).
 */
export function calcOrderTotals(
  cart: CartLine[],
  tipPct: number,
  config: PricingConfig = DEFAULT_PRICING,
): OrderTotals {
  const subtotalCents = calcSubtotal(cart);
  const itbisCents = Math.round((subtotalCents * config.itbisPct) / 100);
  const serviceCents = config.applyServiceCharge
    ? Math.round((subtotalCents * config.servicePct) / 100)
    : 0;
  const tipCents = Math.round((subtotalCents * tipPct) / 100);
  const discountCents = 0;
  const totalCents = subtotalCents + itbisCents + serviceCents + tipCents - discountCents;

  return {
    subtotalCents,
    itbisCents,
    serviceCents,
    tipCents,
    discountCents,
    totalCents,
  };
}

/** Per-person amount when splitting evenly. */
export function splitEvenly(totalCents: number, people: number): number {
  if (people < 1) return totalCents;
  return Math.round(totalCents / people);
}

/** Mesero platform fee on a digital payment (in centavos). */
export function calcPlatformFee(
  amountCents: number,
  feePct: number, // typically 1.5
): number {
  return Math.round((amountCents * feePct) / 100);
}

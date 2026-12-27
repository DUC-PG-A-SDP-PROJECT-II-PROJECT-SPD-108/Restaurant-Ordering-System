/**
 * AURA BISTRO — ORDER PRICING MATH (pure functions)
 *
 * Extracted from orderController so the money rules can be unit-tested without
 * Express, HTTP or SQLite. No side effects, no imports, no database access.
 *
 * Business rules:
 *   - Tax        : 10% of the discounted subtotal
 *   - Service fee:  5% of the discounted subtotal
 *   - Delivery   : flat fee, added after tax and service
 *   - Discount   : percentage of the raw subtotal (voucher), rounded to 2dp
 */

export const TAX_RATE = 0.10;
export const SERVICE_RATE = 0.05;
export const MAX_ITEM_QUANTITY = 99;

/** Rounds a number to 2 decimal places and returns it as a Number. */
export function round2(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Number(n.toFixed(2));
}

/**
 * Normalises a requested quantity into 1..99.
 * Invalid / missing / zero values become 1.
 */
export function clampQuantity(value) {
  const qty = parseInt(value, 10);
  if (!Number.isFinite(qty)) return 1;
  return Math.min(MAX_ITEM_QUANTITY, Math.max(1, qty));
}

/**
 * Sums line items. Prices are trusted only because the caller resolved them
 * from the database — this function never looks at client-supplied prices.
 *
 * @param {Array<{unitPrice:number, quantity:number}>} lines
 * @returns {number} raw (unrounded) subtotal
 */
export function sumLineItems(lines = []) {
  return lines.reduce(
    (sum, line) => sum + (Number(line?.unitPrice) || 0) * (Number(line?.quantity) || 0),
    0
  );
}

/**
 * Discount amount for a percentage voucher, rounded to 2 decimal places.
 * Returns 0 for a missing or non-positive percentage.
 */
export function computePercentDiscount(subtotal, discountPercent) {
  const percent = Number(discountPercent) || 0;
  const base = Number(subtotal) || 0;
  if (percent <= 0 || base <= 0) return 0;
  return round2((base * percent) / 100);
}

/**
 * Final monetary breakdown for an order.
 *
 * @param {object} input
 * @param {number} input.subtotal       raw subtotal of all line items
 * @param {number} [input.discountAmount=0]
 * @param {number} [input.deliveryFee=0]
 * @returns {{subtotal:number, discountAmount:number, discountedSubtotal:number,
 *            tax:number, serviceFee:number, totalAmount:number}}
 */
export function computeTotals({ subtotal = 0, discountAmount = 0, deliveryFee = 0 } = {}) {
  const rawSubtotal = Number(subtotal) || 0;
  const discount = Number(discountAmount) || 0;

  // A discount can never push the payable subtotal below zero.
  const discountedSubtotal = Math.max(0, rawSubtotal - discount);

  const tax = round2(discountedSubtotal * TAX_RATE);
  const serviceFee = round2(discountedSubtotal * SERVICE_RATE);
  const delivery = Number(deliveryFee) || 0;
  const totalAmount = round2(discountedSubtotal + tax + serviceFee + delivery);

  return {
    subtotal: round2(rawSubtotal),
    discountAmount: round2(discount),
    discountedSubtotal: round2(discountedSubtotal),
    tax,
    serviceFee,
    totalAmount
  };
}

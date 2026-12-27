/**
 * UNIT TESTS — backend order pricing math
 *
 * These functions were extracted from orderController.js specifically so the
 * money rules (tax, service fee, discount, delivery) can be verified without
 * spinning up Express or SQLite. Run with: npm run test:unit
 */
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import {
  TAX_RATE,
  SERVICE_RATE,
  MAX_ITEM_QUANTITY,
  round2,
  clampQuantity,
  sumLineItems,
  computePercentDiscount,
  computeTotals
} from '../../backend/src/lib/orderMath.js';

describe('constants', () => {
  test('tax is 10% and service is 5%', () => {
    assert.equal(TAX_RATE, 0.10);
    assert.equal(SERVICE_RATE, 0.05);
    assert.equal(MAX_ITEM_QUANTITY, 99);
  });
});

describe('round2()', () => {
  test('rounds to two decimals', () => {
    assert.equal(round2(1.234), 1.23);
    assert.equal(round2(1.236), 1.24);
  });

  test('cleans up floating point noise', () => {
    assert.equal(round2(0.1 + 0.2), 0.3);
  });

  test('returns 0 for non-numeric input instead of NaN', () => {
    assert.equal(round2('abc'), 0);
    assert.equal(round2(null), 0);
    assert.equal(round2(undefined), 0);
  });
});

describe('clampQuantity()', () => {
  test('keeps valid quantities', () => {
    assert.equal(clampQuantity(1), 1);
    assert.equal(clampQuantity(5), 5);
    assert.equal(clampQuantity('3'), 3);
  });

  test('caps at the maximum', () => {
    assert.equal(clampQuantity(100), MAX_ITEM_QUANTITY);
    assert.equal(clampQuantity(9999), MAX_ITEM_QUANTITY);
  });

  test('floors invalid, zero and negative values to 1', () => {
    assert.equal(clampQuantity(0), 1);
    assert.equal(clampQuantity(-5), 1);
    assert.equal(clampQuantity('abc'), 1);
    assert.equal(clampQuantity(undefined), 1);
  });

  test('truncates decimals', () => {
    assert.equal(clampQuantity(2.7), 2);
  });
});

describe('sumLineItems()', () => {
  test('returns 0 for an empty order', () => {
    assert.equal(sumLineItems([]), 0);
  });

  test('multiplies unit price by quantity', () => {
    assert.equal(sumLineItems([{ unitPrice: 10, quantity: 2 }]), 20);
  });

  test('sums multiple lines', () => {
    const lines = [
      { unitPrice: 38.5, quantity: 1 },
      { unitPrice: 24, quantity: 2 }
    ];
    assert.equal(sumLineItems(lines), 86.5);
  });

  test('ignores malformed lines instead of producing NaN', () => {
    assert.equal(sumLineItems([{ quantity: 2 }, { unitPrice: 5 }]), 0);
  });
});

describe('computePercentDiscount()', () => {
  test('applies a percentage to the subtotal', () => {
    assert.equal(computePercentDiscount(200, 15), 30);
    assert.equal(computePercentDiscount(50, 20), 10);
  });

  test('matches the seed voucher AURAVIP15 on a real order', () => {
    assert.equal(computePercentDiscount(86.5, 15), 12.97);
  });

  test('returns 0 for zero, negative or missing percentages', () => {
    assert.equal(computePercentDiscount(100, 0), 0);
    assert.equal(computePercentDiscount(100, -5), 0);
    assert.equal(computePercentDiscount(100, undefined), 0);
  });

  test('returns 0 when the subtotal is zero', () => {
    assert.equal(computePercentDiscount(0, 15), 0);
  });
});

describe('computeTotals()', () => {
  test('adds 10% tax and 5% service on a clean order', () => {
    const t = computeTotals({ subtotal: 100 });
    assert.equal(t.subtotal, 100);
    assert.equal(t.tax, 10);
    assert.equal(t.serviceFee, 5);
    assert.equal(t.totalAmount, 115);
  });

  test('reproduces the documented 86.50 order (99.48 total)', () => {
    const t = computeTotals({ subtotal: 86.5 });
    assert.equal(t.tax, 8.65);
    assert.equal(t.serviceFee, 4.33);
    assert.equal(t.totalAmount, 99.48);
  });

  test('taxes the discounted subtotal, not the gross subtotal', () => {
    const t = computeTotals({ subtotal: 86.5, discountAmount: 17.3 });
    assert.equal(t.discountedSubtotal, 69.2);
    assert.equal(t.tax, 6.92);
    assert.equal(t.serviceFee, 3.46);
    assert.equal(t.totalAmount, 79.58);
  });

  test('adds the delivery fee after tax and service', () => {
    const t = computeTotals({ subtotal: 100, discountAmount: 20, deliveryFee: 2.5 });
    assert.equal(t.discountedSubtotal, 80);
    assert.equal(t.tax, 8);
    assert.equal(t.serviceFee, 4);
    assert.equal(t.totalAmount, 94.5);
  });

  test('never lets a discount push the payable amount below zero', () => {
    const t = computeTotals({ subtotal: 10, discountAmount: 50 });
    assert.equal(t.discountedSubtotal, 0);
    assert.equal(t.tax, 0);
    assert.equal(t.serviceFee, 0);
    assert.equal(t.totalAmount, 0);
  });

  test('handles an empty order safely', () => {
    const t = computeTotals({});
    assert.equal(t.totalAmount, 0);
  });

  test('is idempotent for already-rounded input', () => {
    const a = computeTotals({ subtotal: 100, discountAmount: 20 });
    const b = computeTotals({ subtotal: a.subtotal, discountAmount: a.discountAmount });
    assert.deepEqual(a, b);
  });
});

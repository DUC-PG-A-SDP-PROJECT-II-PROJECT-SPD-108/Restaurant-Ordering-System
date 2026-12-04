/**
 * TEST SUITE 4: CUSTOMER ORDERS & KITCHEN KDS LIFECYCLE TESTS
 *
 * Uses authoritative prices fetched from /menu (no hardcoded dish IDs or prices)
 * and authenticates every KDS status transition.
 */
import {
  logHeader,
  logPass,
  logFail,
  logInfo,
  apiRequest,
  getKitchenAuth,
  assert
} from './test-utils.js';

export async function runOrderTests() {
  logHeader('4. CUSTOMER ORDERS & KITCHEN KDS 4-STAGE LIFECYCLE TESTS');
  let passed = 0;
  let failed = 0;

  const testOrderCode = `ORD-${Date.now().toString().slice(-6)}`;

  let kitchenAuth = null;
  try {
    kitchenAuth = await getKitchenAuth();
  } catch (err) {
    logFail('Failed to obtain kitchen token for KDS tests', err);
    return { passed: 0, failed: 1 };
  }

  // Resolve real, in-stock dishes and their authoritative prices
  let dishA = null;
  let dishB = null;
  let expectedSubtotal = 0;
  let expectedTax = 0;
  let expectedService = 0;
  let expectedTotal = 0;

  try {
    const menuRes = await apiRequest('/menu');
    assert.strictEqual(menuRes.status, 200, 'Menu should return 200');
    const inStock = (menuRes.data || []).filter(d => d.inStock);
    assert(inStock.length >= 2, 'Need at least 2 in-stock dishes to place an order');

    dishA = inStock[0];
    dishB = inStock[1];

    expectedSubtotal = dishA.price * 1 + dishB.price * 2;
    expectedTax = Number((expectedSubtotal * 0.10).toFixed(2));
    expectedService = Number((expectedSubtotal * 0.05).toFixed(2));
    expectedTotal = Number((expectedSubtotal + expectedTax + expectedService).toFixed(2));

    logInfo(`Using ${dishA.id} ($${dishA.price}) x1 and ${dishB.id} ($${dishB.price}) x2 -> expected $${expectedTotal}`);
  } catch (err) {
    logFail('Could not resolve menu prices for order tests', err);
    return { passed: 0, failed: 1 };
  }

  // Test 1: Place Customer Order with real dish IDs
  try {
    const res = await apiRequest('/orders', {
      method: 'POST',
      body: {
        orderCode: testOrderCode,
        diningMode: 'dine-in',
        tableNumber: '04',
        customerName: 'Sophea Tester',
        customerPhone: '012 345 678',
        paymentMethod: 'khqr',
        paymentStatus: 'Paid',
        items: [
          { id: dishA.id, quantity: 1, price: dishA.price },
          { id: dishB.id, quantity: 2, price: dishB.price }
        ]
      }
    });

    assert.strictEqual(res.status, 201, 'Should return 201 Created');
    assert.strictEqual(res.data.orderCode, testOrderCode);
    assert.strictEqual(res.data.status, 'pending');

    // Exact financial assertion (tax 10% + service 5%)
    assert.strictEqual(res.data.subtotal, Number(expectedSubtotal.toFixed(2)), 'Subtotal must match menu prices');
    assert.strictEqual(res.data.tax, expectedTax, 'Tax must be exactly 10%');
    assert.strictEqual(res.data.serviceFee, expectedService, 'Service fee must be exactly 5%');
    assert.strictEqual(res.data.totalAmount, expectedTotal, 'Total must equal subtotal + tax + service');

    logPass(`Order placed: ${testOrderCode} ($${res.data.totalAmount}) at Table #04 with exact pricing`);
    passed++;
  } catch (err) {
    logFail('Place customer order failed', err);
    failed++;
  }

  // Test 2: Fetch Orders & Verify Table Number Formatting
  try {
    const res = await apiRequest('/orders');
    assert.strictEqual(res.status, 200, 'Should return 200');
    assert(Array.isArray(res.data), 'Orders should be array');

    const found = res.data.find(o => o.orderCode === testOrderCode || o.id === testOrderCode);
    assert(found, `Order ${testOrderCode} must exist in active orders list`);
    assert.strictEqual(found.tableNumber, '04', 'Table number must be padded to "04"');
    assert.strictEqual(found.status, 'pending', 'Initial status must be "pending"');

    logPass(`Verified order in KDS queue with Table #${found.tableNumber} and status "${found.status}"`);
    passed++;
  } catch (err) {
    logFail('Fetch and verify order failed', err);
    failed++;
  }

  // Test 3: Status Transition: pending -> cooking (authenticated kitchen staff)
  try {
    const res = await apiRequest(`/orders/${testOrderCode}/status`, {
      method: 'PATCH',
      headers: kitchenAuth.authHeader,
      body: { status: 'cooking' }
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.status, 'cooking');
    logPass(`Stage 2: Order ${testOrderCode} transitioned to "COOKING" in kitchen`);
    passed++;
  } catch (err) {
    logFail('Transition to cooking failed', err);
    failed++;
  }

  // Test 4: Status Transition: cooking -> ready
  try {
    const res = await apiRequest(`/orders/${testOrderCode}/status`, {
      method: 'PATCH',
      headers: kitchenAuth.authHeader,
      body: { status: 'ready' }
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.status, 'ready');
    logPass(`Stage 3: Order ${testOrderCode} transitioned to "READY" on pass counter`);
    passed++;
  } catch (err) {
    logFail('Transition to ready failed', err);
    failed++;
  }

  // Test 5: Status Transition: ready -> served
  try {
    const res = await apiRequest(`/orders/${testOrderCode}/status`, {
      method: 'PATCH',
      headers: kitchenAuth.authHeader,
      body: { status: 'served' }
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.status, 'served');
    logPass(`Stage 4: Order ${testOrderCode} transitioned to "SERVED" (Completed)`);
    passed++;
  } catch (err) {
    logFail('Transition to served failed', err);
    failed++;
  }

  // Test 6: Invalid status payload must be rejected
  try {
    const res = await apiRequest(`/orders/${testOrderCode}/status`, {
      method: 'PATCH',
      headers: kitchenAuth.authHeader,
      body: { status: 'teleported' }
    });
    assert.strictEqual(res.status, 400, 'Invalid status must return 400');
    logPass('Invalid status "teleported" rejected with 400');
    passed++;
  } catch (err) {
    logFail('Invalid status validation failed', err);
    failed++;
  }

  // Test 7: Order with an empty item list must be rejected
  try {
    const res = await apiRequest('/orders', {
      method: 'POST',
      body: { orderCode: `${testOrderCode}-EMPTY`, items: [] }
    });
    assert.strictEqual(res.status, 400, 'Empty order must return 400');
    logPass('Order with zero items rejected with 400');
    passed++;
  } catch (err) {
    logFail('Empty order validation failed', err);
    failed++;
  }

  return { passed, failed };
}

if (process.argv[1]?.endsWith('04_orders_kds.test.js')) {
  runOrderTests().then(r => process.exit(r.failed > 0 ? 1 : 0));
}

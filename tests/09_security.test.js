/**
 * TEST SUITE 9: SECURITY & DATA INTEGRITY TESTS
 *
 * Covers the gaps found during the test review:
 *  - Unauthenticated access to KDS status updates and the staff roster
 *  - Role-based restrictions on the staff roster
 *  - Server-side pricing (client-supplied prices must be ignored)
 *  - PII redaction for guest order listings
 *  - Unknown menu items and duplicate order codes
 */
import {
  logHeader,
  logPass,
  logFail,
  logInfo,
  apiRequest,
  getAdminAuth,
  getStaffAuth,
  assert
} from './test-utils.js';

export async function runSecurityTests() {
  logHeader('9. SECURITY, AUTHORIZATION & DATA INTEGRITY TESTS');
  let passed = 0;
  let failed = 0;

  let adminAuth = null;
  let staffAuth = null;

  try {
    adminAuth = await getAdminAuth();
    staffAuth = await getStaffAuth();
  } catch (err) {
    logFail('Failed to obtain auth tokens for security tests', err);
    return { passed: 0, failed: 1 };
  }

  // Pick a real in-stock dish to build orders from
  let dish = null;
  try {
    const menuRes = await apiRequest('/menu');
    dish = (menuRes.data || []).find(d => d.inStock);
    assert(dish, 'An in-stock dish is required for security tests');
  } catch (err) {
    logFail('Could not resolve a dish for security tests', err);
    return { passed: 0, failed: 1 };
  }

  // Test 1: KDS status update must require authentication
  try {
    const res = await apiRequest('/orders/ANY-ORDER-CODE/status', {
      method: 'PATCH',
      body: { status: 'cancelled' }
    });
    assert.strictEqual(res.status, 401, 'Status update without a token must return 401');
    logPass('Order status update without token rejected with 401');
    passed++;
  } catch (err) {
    logFail('Unauthenticated status update was not blocked', err);
    failed++;
  }

  // Test 2: KDS status update with an invalid token must be rejected
  try {
    const res = await apiRequest('/orders/ANY-ORDER-CODE/status', {
      method: 'PATCH',
      headers: { Authorization: 'Bearer not-a-real-token' },
      body: { status: 'cancelled' }
    });
    assert.strictEqual(res.status, 403, 'Invalid token must return 403');
    logPass('Order status update with a forged token rejected with 403');
    passed++;
  } catch (err) {
    logFail('Forged token was not rejected', err);
    failed++;
  }

  // Test 3: Staff roster must not be readable without a token (payroll PII)
  try {
    const res = await apiRequest('/staff');
    assert.strictEqual(res.status, 401, 'Staff roster without token must return 401');
    logPass('Staff roster without token rejected with 401');
    passed++;
  } catch (err) {
    logFail('Staff roster leaked to anonymous callers', err);
    failed++;
  }

  // Test 4: Staff role must not be allowed to read the payroll roster
  try {
    const res = await apiRequest('/staff', { headers: staffAuth.authHeader });
    assert.strictEqual(res.status, 403, 'Staff role must be forbidden from the roster (403)');
    logPass('Staff role forbidden from reading the roster (403)');
    passed++;
  } catch (err) {
    logFail('Staff role was allowed to read the roster', err);
    failed++;
  }

  // Test 5: Admin can read the roster and payroll data
  try {
    const res = await apiRequest('/staff', { headers: adminAuth.authHeader });
    assert.strictEqual(res.status, 200, 'Admin should receive 200');
    assert(Array.isArray(res.data) && res.data.length > 0, 'Roster should contain staff members');
    assert(typeof res.data[0].hourlyRate === 'number', 'Admin view should include hourlyRate');
    logPass(`Admin read ${res.data.length} staff records including payroll data`);
    passed++;
  } catch (err) {
    logFail('Admin could not read the staff roster', err);
    failed++;
  }

  // Test 6: Client-supplied prices must be ignored (price tampering)
  const tamperCode = `SEC-TAMPER-${Date.now()}`;
  try {
    const res = await apiRequest('/orders', {
      method: 'POST',
      body: {
        orderCode: tamperCode,
        diningMode: 'takeaway',
        customerName: 'Security Tester',
        customerPhone: '012 777 000',
        items: [{ id: dish.id, quantity: 3, price: 0.01, unitPrice: 0.01 }]
      }
    });

    const expectedSubtotal = Number((dish.price * 3).toFixed(2));
    assert.strictEqual(res.status, 201, 'Order should still be created');
    assert.strictEqual(res.data.subtotal, expectedSubtotal, 'Server must charge the database price, not the client price');
    assert(res.data.totalAmount > expectedSubtotal, 'Total must include tax and service on the real price');

    logInfo(`Tampered price 0.01 ignored: charged $${res.data.subtotal} instead of $0.03`);
    logPass(`Price tampering blocked (${dish.id} x3 = $${res.data.subtotal} at the real price)`);
    passed++;
  } catch (err) {
    logFail('Price tampering was not blocked', err);
    failed++;
  }

  // Test 7: Guest order listing must redact phone & address
  try {
    const guestRes = await apiRequest('/orders');
    assert.strictEqual(guestRes.status, 200, 'Guest order listing should still work');

    const guestOrder = guestRes.data.find(o => o.orderCode === tamperCode);
    assert(guestOrder, 'The tamper-test order must be visible');
    assert.strictEqual(guestOrder.phone, '', 'Guest view must not expose the customer phone');
    assert.strictEqual(guestOrder.address, '', 'Guest view must not expose the delivery address');

    logPass('Guest order listing redacts phone and address');
    passed++;
  } catch (err) {
    logFail('Guest order listing leaked PII', err);
    failed++;
  }

  // Test 8: Authenticated staff still receives the full order record
  try {
    const staffRes = await apiRequest('/orders', { headers: adminAuth.authHeader });
    const staffOrder = staffRes.data.find(o => o.orderCode === tamperCode);
    assert(staffOrder, 'The tamper-test order must be visible to staff');
    assert.strictEqual(staffOrder.phone, '012 777 000', 'Staff view must include the customer phone');

    logPass('Authenticated staff receives full order details (phone intact)');
    passed++;
  } catch (err) {
    logFail('Authenticated staff could not see full order details', err);
    failed++;
  }

  // Test 9: Orders referencing a non-existent dish must be rejected
  try {
    const res = await apiRequest('/orders', {
      method: 'POST',
      body: {
        orderCode: `SEC-GHOST-${Date.now()}`,
        diningMode: 'takeaway',
        items: [{ id: 'dish-999999', quantity: 1, price: 0.01 }]
      }
    });
    assert.strictEqual(res.status, 400, 'Unknown dish must return 400');
    assert(Array.isArray(res.data.invalidItems), 'Response should list the invalid items');
    logPass('Order with a non-existent dish rejected with 400');
    passed++;
  } catch (err) {
    logFail('Ghost dish order was not rejected', err);
    failed++;
  }

  // Test 10: Duplicate order codes must be de-duplicated, never overwritten
  try {
    const dupCode = `SEC-DUP-${Date.now()}`;
    const first = await apiRequest('/orders', {
      method: 'POST',
      body: { orderCode: dupCode, diningMode: 'takeaway', items: [{ id: dish.id, quantity: 1 }] }
    });
    assert.strictEqual(first.status, 201);
    assert.strictEqual(first.data.orderCode, dupCode);

    const second = await apiRequest('/orders', {
      method: 'POST',
      body: { orderCode: dupCode, diningMode: 'takeaway', items: [{ id: dish.id, quantity: 1 }] }
    });
    assert.strictEqual(second.status, 201, 'Second order should still be created');
    assert.notStrictEqual(second.data.orderCode, dupCode, 'Duplicate orderCode must be made unique');

    logPass(`Duplicate order code "${dupCode}" safely de-duplicated to "${second.data.orderCode}"`);
    passed++;
  } catch (err) {
    logFail('Duplicate order code handling failed', err);
    failed++;
  }

  return { passed, failed };
}

if (process.argv[1]?.endsWith('09_security.test.js')) {
  runSecurityTests().then(r => process.exit(r.failed > 0 ? 1 : 0));
}

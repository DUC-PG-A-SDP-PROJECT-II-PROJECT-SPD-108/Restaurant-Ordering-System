/**
 * TEST SUITE 8: COMBINED END-TO-END (E2E) WORKFLOW TESTS
 * Tests the full cross-module restaurant ordering lifecycle:
 * Admin (Category, Dish, Voucher) -> Customer (Verify Voucher, Place Order)
 * -> Kitchen KDS (pending -> cooking -> ready -> served) -> Analytics & Cleanup
 */
import {
  logHeader,
  logPass,
  logFail,
  apiRequest,
  getAdminAuth,
  getKitchenAuth,
  assert
} from './test-utils.js';

export async function runE2EWorkflowTests() {
  logHeader('8. COMBINED END-TO-END (E2E) WORKFLOW TESTS');
  let passed = 0;
  let failed = 0;

  let adminAuth;
  let kitchenAuth;
  let createdCatId = null;
  let createdDishId = null;
  let createdVoucherId = null;
  let seedCategoryDbId = null;
  const voucherCode = `E2E${Math.floor(100 + Math.random() * 900)}`;
  const orderCode = `E2E-${Math.floor(1000 + Math.random() * 9000)}`;

  let baselineCompleted = 0;
  let baselineRevenue = 0;

  try {
    adminAuth = await getAdminAuth();
    kitchenAuth = await getKitchenAuth();

    // Remember a permanent seed category so the temporary one can be cleaned up later.
    const catsRes = await apiRequest('/categories');
    const seedCat = (catsRes.data || []).find(c => c.id === 'mains') || (catsRes.data || [])[0];
    seedCategoryDbId = seedCat?.dbId ?? null;
  } catch (err) {
    logFail('Failed to authenticate admin/kitchen for E2E workflow', err);
    return { passed: 0, failed: 1 };
  }

  // Step 1: Capture baseline analytics before E2E order
  try {
    const res = await apiRequest('/stats/summary');
    assert.strictEqual(res.status, 200, 'Stats summary should return 200');
    baselineCompleted = res.data.completedOrders;
    baselineRevenue = res.data.totalRevenue;
    logPass(`Baseline stats captured (Completed: ${baselineCompleted}, Revenue: $${baselineRevenue})`);
    passed++;
  } catch (err) {
    logFail('Step 1: Baseline stats snapshot failed', err);
    failed++;
  }

  // Step 2: Admin creates Category + Dish + Promo Voucher
  try {
    const catRes = await apiRequest('/categories', {
      method: 'POST',
      headers: adminAuth.authHeader,
      body: { name: `E2E Specials ${Date.now()}`, icon: '🍽️', displayOrder: 98 }
    });
    assert.strictEqual(catRes.status, 201, 'Category creation should return 201');
    createdCatId = catRes.data.id;

    const dishRes = await apiRequest('/menu', {
      method: 'POST',
      headers: adminAuth.authHeader,
      body: {
        name: 'E2E Grilled Salmon',
        categoryId: createdCatId,
        price: 20.00,
        description: 'Automated E2E test dish',
        isAvailable: true
      }
    });
    assert.strictEqual(dishRes.status, 201, 'Dish creation should return 201');
    createdDishId = dishRes.data.id;

    const voucherRes = await apiRequest('/vouchers', {
      method: 'POST',
      headers: adminAuth.authHeader,
      body: {
        code: voucherCode,
        discountPercent: 20,
        description: 'E2E 20% Off',
        isActive: true
      }
    });
    assert.strictEqual(voucherRes.status, 201, 'Voucher creation should return 201');
    createdVoucherId = voucherRes.data.id;

    logPass(`Admin setup complete: Category #${createdCatId}, Dish ${createdDishId}, Voucher ${voucherCode}`);
    passed++;
  } catch (err) {
    logFail('Step 2: Admin setup (Category + Dish + Voucher) failed', err);
    failed++;
  }

  // Step 3: Customer verifies voucher, checks Bakong validation, and places order
  try {
    const verifyRes = await apiRequest('/vouchers/verify', {
      method: 'POST',
      body: { code: voucherCode }
    });
    assert.strictEqual(verifyRes.status, 200, 'Voucher verify should return 200');
    assert.strictEqual(verifyRes.data.discountPercent, 20);

    // Offline-safe Bakong input validation check
    const bakongInvalid = await apiRequest('/bakong/generate', {
      method: 'POST',
      body: { amount: 0 }
    });
    assert.strictEqual(bakongInvalid.status, 400, 'Bakong should reject zero amount with 400');

    const orderRes = await apiRequest('/orders', {
      method: 'POST',
      body: {
        orderCode,
        diningMode: 'dine-in',
        tableNumber: '02',
        customerName: 'E2E Customer',
        customerPhone: '012 999 888',
        paymentMethod: 'cash',
        paymentStatus: 'Paid',
        voucherCode,
        items: [{ id: createdDishId, quantity: 2, price: 20.00 }]
      }
    });
    assert.strictEqual(orderRes.status, 201, 'Order placement should return 201');
    assert.strictEqual(orderRes.data.orderCode, orderCode);
    assert.strictEqual(orderRes.data.status, 'pending');

    logPass(`Customer verified ${voucherCode} and placed order ${orderCode} ($${orderRes.data.totalAmount})`);
    passed++;
  } catch (err) {
    logFail('Step 3: Customer voucher verification & order placement failed', err);
    failed++;
  }

  // Step 4: Kitchen KDS transitions order through all stages & Customer tracks it
  try {
    for (const nextStatus of ['cooking', 'ready', 'served']) {
      const patchRes = await apiRequest(`/orders/${orderCode}/status`, {
        method: 'PATCH',
        headers: kitchenAuth.authHeader,
        body: { status: nextStatus }
      });
      assert.strictEqual(patchRes.status, 200, `Transition to ${nextStatus} should return 200`);
      assert.strictEqual(patchRes.data.status, nextStatus);
    }

    const ordersRes = await apiRequest('/orders');
    const tracked = ordersRes.data.find(o => o.orderCode === orderCode);
    assert(tracked && tracked.status === 'served', 'Tracked order should show served status');

    logPass(`Kitchen KDS completed order ${orderCode} (pending -> cooking -> ready -> served)`);
    passed++;
  } catch (err) {
    logFail('Step 4: Kitchen KDS lifecycle & tracking failed', err);
    failed++;
  }

  // Step 5: Verify Analytics & Revenue increased after E2E order
  try {
    const statsRes = await apiRequest('/stats/summary');
    assert.strictEqual(statsRes.status, 200);
    assert(statsRes.data.completedOrders >= baselineCompleted + 1, 'Completed orders should increment');
    assert(statsRes.data.totalRevenue > baselineRevenue, 'Total revenue should increase');

    logPass(`Analytics updated: Completed ${baselineCompleted} -> ${statsRes.data.completedOrders}, Revenue $${baselineRevenue} -> $${statsRes.data.totalRevenue}`);
    passed++;
  } catch (err) {
    logFail('Step 5: Analytics verification failed', err);
    failed++;
  }

  // Step 6: Referential integrity check & full cleanup
  try {
    if (createdDishId) {
      // Ordered dish is protected by foreign key / referential integrity (409 Conflict)
      const dDel = await apiRequest(`/menu/${createdDishId}`, {
        method: 'DELETE',
        headers: adminAuth.authHeader
      });
      assert.strictEqual(dDel.status, 409, 'Ordered dish deletion should be blocked with 409');

      // Move the dish back to a permanent seed category so the temporary one can be removed,
      // and mark it unavailable so it never appears on the live menu.
      const dMove = await apiRequest(`/menu/${createdDishId}`, {
        method: 'PUT',
        headers: adminAuth.authHeader,
        body: {
          ...(seedCategoryDbId ? { categoryId: seedCategoryDbId } : {}),
          isAvailable: false
        }
      });
      assert.strictEqual(dMove.status, 200, 'Reassigning & disabling the test dish should return 200');
    }

    // Remove the temporary category created in Step 2 (prevents database pollution)
    if (createdCatId) {
      const cDel = await apiRequest(`/categories/${createdCatId}`, {
        method: 'DELETE',
        headers: adminAuth.authHeader
      });
      assert.strictEqual(cDel.status, 200, 'Temporary E2E category should be deleted');
    }

    if (createdVoucherId) {
      const vDel = await apiRequest(`/vouchers/${createdVoucherId}`, {
        method: 'DELETE',
        headers: adminAuth.authHeader
      });
      assert.strictEqual(vDel.status, 200, 'Voucher cleanup should return 200');
    }

    logPass('Referential integrity (409 on ordered dish) verified & all temporary data cleaned up');
    passed++;
  } catch (err) {
    logFail('Step 6: Referential integrity & cleanup failed', err);
    failed++;
  }

  return { passed, failed };
}

if (process.argv[1]?.endsWith('08_e2e_workflow.test.js')) {
  runE2EWorkflowTests().then(r => process.exit(r.failed > 0 ? 1 : 0));
}

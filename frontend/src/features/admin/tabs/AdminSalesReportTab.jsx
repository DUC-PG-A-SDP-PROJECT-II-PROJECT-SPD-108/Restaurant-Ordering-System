import React, { useState, useEffect } from 'react';
import { parseUtcDate } from '../../../utils/date';
import { exportSalesReportToExcel } from '../utils/salesExcelExport';

const FALLBACK_DISH_IMG = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80';

function getLedgerStatusStyle(status) {
  if (['served', 'ready', 'completed', 'delivered'].includes(status)) {
    return { background: 'rgba(59, 130, 246, 0.12)', color: '#1d4ed8' };
  }
  if (['cooking', 'preparing'].includes(status)) {
    return { background: 'rgba(245, 158, 11, 0.16)', color: '#b45309' };
  }
  if (status === 'cancelled') {
    return { background: 'rgba(100, 116, 139, 0.14)', color: '#64748b', textDecoration: 'line-through' };
  }
  return { background: 'var(--bg-subtle)', color: 'var(--text-muted)' };
}

export default function AdminSalesReportTab({
  orders,
  dishes,
  onPrintSalesReport,
  onSelectReceiptOrder,
  onShowToast
}) {
  const [salesDateFilter, setSalesDateFilter] = useState('all');
  const [salesSearchQuery, setSalesSearchQuery] = useState('');
  const [isLedgerFullscreen, setIsLedgerFullscreen] = useState(false);
  const [expandedLedgerOrderIds, setExpandedLedgerOrderIds] = useState({});

  useEffect(() => {
    if (!isLedgerFullscreen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsLedgerFullscreen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isLedgerFullscreen]);

  const toggleLedgerItemsExpand = (orderId) => {
    setExpandedLedgerOrderIds((prev) => ({ ...prev, [orderId]: !prev[orderId] }));
  };

  const filteredSalesOrders = orders
    .filter((o) => {
      if (!o.timestamp) return true;
      const orderDate = parseUtcDate(o.timestamp);
      const now = new Date();
      if (salesDateFilter === 'today') {
        return (
          orderDate.getDate() === now.getDate() &&
          orderDate.getMonth() === now.getMonth() &&
          orderDate.getFullYear() === now.getFullYear()
        );
      }
      if (salesDateFilter === '7days') {
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return orderDate >= sevenDaysAgo;
      }
      if (salesDateFilter === 'month') {
        return (
          orderDate.getMonth() === now.getMonth() &&
          orderDate.getFullYear() === now.getFullYear()
        );
      }
      return true;
    })
    .filter((o) => {
      if (!salesSearchQuery) return true;
      const q = salesSearchQuery.toLowerCase();
      return (
        (o.id || '').toLowerCase().includes(q) ||
        (o.customerName || '').toLowerCase().includes(q) ||
        (o.phone || '').includes(q)
      );
    });

  const activeSalesOrders = filteredSalesOrders.filter((o) => o.status !== 'cancelled');
  const salesGross = activeSalesOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);
  const salesCount = activeSalesOrders.length;
  const salesAOV = salesCount > 0 ? salesGross / salesCount : 0;
  const salesDiscounts = activeSalesOrders.reduce((sum, o) => sum + Number(o.discount || 0), 0);

  const salesKhqr = activeSalesOrders.filter((o) => o.paymentMethod === 'khqr');
  const salesKhqrAmount = salesKhqr.reduce((sum, o) => sum + Number(o.total || 0), 0);
  const salesCash = activeSalesOrders.filter((o) => o.paymentMethod === 'cash');
  const salesCashAmount = salesCash.reduce((sum, o) => sum + Number(o.total || 0), 0);
  const salesCard = activeSalesOrders.filter((o) => o.paymentMethod !== 'khqr' && o.paymentMethod !== 'cash');
  const salesCardAmount = salesCard.reduce((sum, o) => sum + Number(o.total || 0), 0);

  const dishSalesMap = {};
  activeSalesOrders.forEach((o) => {
    (o.items || []).forEach((item) => {
      const name = item.name || 'Unknown Item';
      if (!dishSalesMap[name]) {
        const matchedDish = dishes.find(
          (d) =>
            (item.menuItemId && (d.dbId === item.menuItemId || d.id === item.menuItemId)) ||
            (d.name && d.name.toLowerCase() === name.toLowerCase())
        );
        dishSalesMap[name] = {
          name,
          count: 0,
          revenue: 0,
          price: item.price,
          image: item.image || matchedDish?.image || FALLBACK_DISH_IMG
        };
      }
      dishSalesMap[name].count += Number(item.quantity || 1);
      dishSalesMap[name].revenue += Number(item.price || 0) * Number(item.quantity || 1);
    });
  });
  const topDishes = Object.values(dishSalesMap).sort((a, b) => b.count - a.count);

  return (
    <div className="sales-report-printable">
      {/* Header Strip with Date Filter Pills & Print Report Button */}
      <div
        className="no-print"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.25rem'
        }}
      >
        <div>
          <h3 style={{ margin: 0 }}>Sales &amp; Financial Performance</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Audited revenue metrics, payment channel breakdown, and transaction ledger.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', background: 'var(--bg-subtle)', padding: '3px', borderRadius: 'var(--radius-full)', border: '1px solid var(--border-color)' }}>
            {[
              { id: 'today', label: 'Today' },
              { id: '7days', label: '7 Days' },
              { id: 'month', label: 'This Month' },
              { id: 'all', label: 'All Time' }
            ].map((tf) => (
              <button
                key={tf.id}
                type="button"
                onClick={() => setSalesDateFilter(tf.id)}
                style={{
                  padding: '0.4rem 0.85rem',
                  borderRadius: 'var(--radius-full)',
                  border: 'none',
                  background: salesDateFilter === tf.id ? 'var(--primary)' : 'transparent',
                  color: salesDateFilter === tf.id ? '#fff' : 'var(--text-muted)',
                  fontWeight: 700,
                  fontSize: '0.78rem',
                  cursor: 'pointer',
                  transition: 'all 0.15s'
                }}
              >
                {tf.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={onPrintSalesReport}
            style={{ gap: '0.4rem' }}
          >
            <i className="fa-solid fa-print"></i> Print Sales Report
          </button>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => exportSalesReportToExcel(filteredSalesOrders, salesDateFilter, onShowToast)}
            style={{ gap: '0.4rem' }}
            title="Download full audited order ledger as Excel (.xlsx)"
          >
            <i className="fa-solid fa-file-excel"></i> Export Excel (.xlsx)
          </button>
        </div>
      </div>

      {/* Print Title Only Visible on Paper */}
      <div style={{ display: 'none' }} className="print-header-block">
        <div style={{ textAlign: 'center', marginBottom: '1.5rem', borderBottom: '2px solid #000', paddingBottom: '1rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.5rem', letterSpacing: '2px' }}>BISTRO &bull; FINANCIAL SALES REPORT</h2>
          <div style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>
            Period: {salesDateFilter.toUpperCase()} &bull; Generated: {new Date().toLocaleString()}
          </div>
        </div>
      </div>

      {/* 4 Financial KPI Cards */}
      <div
        className="sales-kpi-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1.25rem',
          marginBottom: '1.5rem'
        }}
      >
        <div
          style={{
            background: 'var(--bg-surface)',
            padding: '1.25rem',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>GROSS SALES</span>
            <span style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <i className="fa-solid fa-dollar-sign"></i>
            </span>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)', margin: '0.4rem 0 0.2rem' }}>
            ${salesGross.toFixed(2)}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Total sales volume for selected range
          </div>
        </div>

        <div
          style={{
            background: 'var(--bg-surface)',
            padding: '1.25rem',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>ORDER VOLUME</span>
            <span style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <i className="fa-solid fa-receipt"></i>
            </span>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-main)', margin: '0.4rem 0 0.2rem' }}>
            {salesCount} Orders
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Avg. Ticket: <strong>${salesAOV.toFixed(2)}</strong>
          </div>
        </div>

        <div
          style={{
            background: 'var(--bg-surface)',
            padding: '1.25rem',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>BAKONG KHQR</span>
            <span style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(217, 119, 6, 0.14)', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <i className="fa-solid fa-qrcode"></i>
            </span>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#d97706', margin: '0.4rem 0 0.2rem' }}>
            ${salesKhqrAmount.toFixed(2)}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {salesGross > 0 ? Math.round((salesKhqrAmount / salesGross) * 100) : 0}% of revenue &bull; {salesKhqr.length} orders
          </div>
        </div>

        <div
          style={{
            background: 'var(--bg-surface)',
            padding: '1.25rem',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>CASH COLLECTED</span>
            <span style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(71, 85, 105, 0.14)', color: '#475569', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <i className="fa-solid fa-money-bill-wave"></i>
            </span>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-main)', margin: '0.4rem 0 0.2rem' }}>
            ${salesCashAmount.toFixed(2)}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {salesGross > 0 ? Math.round((salesCashAmount / salesGross) * 100) : 0}% of revenue &bull; {salesCash.length} orders
          </div>
        </div>
      </div>

      {/* Split: Payment Methods Breakdown & Top Selling Dishes */}
      <div
        className="sales-split-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: '1.5rem',
          marginBottom: '1.5rem'
        }}
      >
        <div
          style={{
            background: 'var(--bg-surface)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            padding: '1.5rem'
          }}
        >
          <h4 style={{ margin: '0 0 1rem', fontSize: '1rem', fontWeight: 800 }}>
            <i className="fa-solid fa-wallet" style={{ color: 'var(--primary)', marginRight: '0.4rem' }}></i>
            Payment Channel Distribution
          </h4>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                <span>
                  <i className="fa-solid fa-qrcode" style={{ color: '#d97706', marginRight: '0.3rem' }}></i>
                  Bakong KHQR (NBC Settled)
                </span>
                <span>${salesKhqrAmount.toFixed(2)} ({salesGross > 0 ? Math.round((salesKhqrAmount / salesGross) * 100) : 0}%)</span>
              </div>
              <div style={{ height: '8px', background: 'var(--bg-subtle)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${salesGross > 0 ? (salesKhqrAmount / salesGross) * 100 : 0}%`, height: '100%', background: '#d97706', borderRadius: '4px' }}></div>
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                <span>
                  <i className="fa-solid fa-money-bill-wave" style={{ color: '#475569', marginRight: '0.3rem' }}></i>
                  Cash at Register
                </span>
                <span>${salesCashAmount.toFixed(2)} ({salesGross > 0 ? Math.round((salesCashAmount / salesGross) * 100) : 0}%)</span>
              </div>
              <div style={{ height: '8px', background: 'var(--bg-subtle)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${salesGross > 0 ? (salesCashAmount / salesGross) * 100 : 0}%`, height: '100%', background: '#475569', borderRadius: '4px' }}></div>
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                <span>
                  <i className="fa-solid fa-credit-card" style={{ color: '#3b82f6', marginRight: '0.3rem' }}></i>
                  Credit / Debit Cards
                </span>
                <span>${salesCardAmount.toFixed(2)} ({salesGross > 0 ? Math.round((salesCardAmount / salesGross) * 100) : 0}%)</span>
              </div>
              <div style={{ height: '8px', background: 'var(--bg-subtle)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${salesGross > 0 ? (salesCardAmount / salesGross) * 100 : 0}%`, height: '100%', background: '#3b82f6', borderRadius: '4px' }}></div>
              </div>
            </div>

            <div
              style={{
                marginTop: '0.5rem',
                padding: '0.75rem',
                borderRadius: '8px',
                background: 'rgba(245, 158, 11, 0.1)',
                border: '1px solid rgba(245, 158, 11, 0.25)',
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.85rem'
              }}
            >
              <span>
                <i className="fa-solid fa-tags" style={{ color: 'var(--primary)', marginRight: '0.35rem' }}></i>
                Voucher Discounts Given:
              </span>
              <strong style={{ color: 'var(--primary)' }}>-${salesDiscounts.toFixed(2)}</strong>
            </div>
          </div>
        </div>

        <div
          style={{
            background: 'var(--bg-surface)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            padding: '1.5rem'
          }}
        >
          <h4 style={{ margin: '0 0 1rem', fontSize: '1rem', fontWeight: 800 }}>
            <i className="fa-solid fa-fire" style={{ color: 'var(--primary)', marginRight: '0.4rem' }}></i>
            Top Selling Dishes (Ranked by Quantity)
          </h4>

          {topDishes.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '2rem 0' }}>
              No dish order data for this range.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {topDishes.slice(0, 5).map((dish, idx) => (
                <div
                  key={dish.name}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.5rem 0.6rem',
                    borderBottom: '1px solid var(--border-color)',
                    fontSize: '0.85rem'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                    <span
                      style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        background: idx === 0 ? 'var(--primary)' : 'var(--bg-subtle)',
                        color: idx === 0 ? '#fff' : 'var(--text-muted)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.72rem',
                        fontWeight: 800,
                        flexShrink: 0
                      }}
                    >
                      {idx + 1}
                    </span>
                    <img
                      src={dish.image}
                      alt={dish.name}
                      style={{
                        width: '34px',
                        height: '34px',
                        borderRadius: '8px',
                        objectFit: 'cover',
                        flexShrink: 0,
                        border: '1px solid var(--border-color)'
                      }}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = FALLBACK_DISH_IMG;
                      }}
                    />
                    <strong>{dish.name}</strong>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div>
                      <strong>{dish.count} sold</strong>
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      ${dish.revenue.toFixed(2)} total
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Full Transactions Ledger Table */}
      <div
        className={`sales-ledger-card ${isLedgerFullscreen ? 'sales-ledger-fullscreen' : ''}`}
        style={{
          background: 'var(--bg-surface)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-color)',
          overflow: 'hidden'
        }}
      >
        <div
          style={{
            padding: '1.25rem 1.5rem',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
            flexShrink: 0
          }}
        >
          <div>
            <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 800 }}>
              <i className="fa-solid fa-list-check" style={{ color: 'var(--primary)', marginRight: '0.4rem' }}></i>
              Order Transactions Ledger ({filteredSalesOrders.length} records)
            </h4>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Detailed transaction log with instant 80mm receipt reprint
            </span>
          </div>

          <div className="no-print" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <input
              type="text"
              placeholder="Filter by Order ID or guest..."
              value={salesSearchQuery}
              onChange={(e) => setSalesSearchQuery(e.target.value)}
              style={{
                padding: '0.45rem 0.85rem',
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.8rem',
                color: 'var(--text-main)',
                width: '220px'
              }}
            />
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => setIsLedgerFullscreen((prev) => !prev)}
              title={isLedgerFullscreen ? 'Exit Full Screen (Esc)' : 'View Table in Full Screen'}
              style={{ gap: '0.4rem', whiteSpace: 'nowrap' }}
            >
              <i className={`fa-solid ${isLedgerFullscreen ? 'fa-compress' : 'fa-expand'}`}></i>
              <span>{isLedgerFullscreen ? 'Exit Full Screen' : 'Full Screen'}</span>
            </button>
          </div>
        </div>

        <div className="sales-ledger-scroll" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                <th style={{ padding: '0.75rem 1rem' }}>Order ID</th>
                <th style={{ padding: '0.75rem 1rem' }}>Date &amp; Time</th>
                <th style={{ padding: '0.75rem 1rem' }}>Guest</th>
                <th style={{ padding: '0.75rem 1rem' }}>Mode</th>
                <th style={{ padding: '0.75rem 1rem' }}>Items</th>
                <th style={{ padding: '0.75rem 1rem' }}>Payment</th>
                <th style={{ padding: '0.75rem 1rem' }}>Total</th>
                <th style={{ padding: '0.75rem 1rem' }}>Status</th>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }} className="no-print">Receipt</th>
              </tr>
            </thead>
            <tbody>
              {filteredSalesOrders.length === 0 ? (
                <tr>
                  <td colSpan="9" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No orders found for the selected time filter.
                  </td>
                </tr>
              ) : (
                filteredSalesOrders.map((o) => (
                  <tr key={o.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '0.75rem 1rem', fontWeight: 800, fontFamily: 'monospace', color: 'var(--primary)', whiteSpace: 'nowrap' }}>
                      {o.id}
                    </td>
                    <td style={{ padding: '0.75rem 1rem', fontSize: '0.78rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      <div>{parseUtcDate(o.timestamp).toLocaleDateString()}</div>
                      <div style={{ fontSize: '0.72rem', opacity: 0.85 }}>
                        {parseUtcDate(o.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </td>
                    <td style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>
                      {o.customerName || 'Walk-in'}
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <span
                        style={{
                          fontSize: '0.72rem',
                          padding: '2px 8px',
                          borderRadius: 'var(--radius-full)',
                          background: o.diningMode === 'dine-in' ? 'rgba(59, 130, 246, 0.12)' : 'rgba(245, 158, 11, 0.12)',
                          color: o.diningMode === 'dine-in' ? '#2563eb' : 'var(--primary)',
                          fontWeight: 700
                        }}
                      >
                        {o.diningMode === 'dine-in' ? `Table ${o.tableNumber || '01'}` : 'Takeaway'}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem 1rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {(() => {
                        const orderItemsList = o.items || [];
                        const itemsText = orderItemsList.map((i) => `${i.quantity}x ${i.name}`).join(', ') || 'N/A';
                        const isExpanded = !!expandedLedgerOrderIds[o.id];
                        return (
                          <div
                            onClick={() => toggleLedgerItemsExpand(o.id)}
                            title={itemsText}
                            style={{
                              maxWidth: isLedgerFullscreen ? '480px' : '280px',
                              cursor: 'pointer'
                            }}
                          >
                            {!isExpanded && (
                              <div
                                className="ledger-items-collapsed"
                                style={{
                                  whiteSpace: 'nowrap',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis'
                                }}
                              >
                                {itemsText}
                              </div>
                            )}
                            <div
                              className="ledger-items-lines"
                              style={{ display: isExpanded ? 'block' : 'none', lineHeight: 1.4 }}
                            >
                              {orderItemsList.length === 0
                                ? 'N/A'
                                : orderItemsList.map((item, idx) => (
                                    <div key={idx}>
                                      {item.quantity}x {item.name}
                                      {idx < orderItemsList.length - 1 ? ',' : ''}
                                    </div>
                                  ))}
                            </div>
                          </div>
                        );
                      })()}
                    </td>
                    <td style={{ padding: '0.75rem 1rem', whiteSpace: 'nowrap' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.78rem' }}>
                        {o.paymentMethod === 'khqr' ? 'Bakong KHQR' : String(o.paymentMethod || 'CASH').toUpperCase()}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem 1rem', fontWeight: 800, color: 'var(--primary)' }}>
                      ${Number(o.total || 0).toFixed(2)}
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <span
                        style={{
                          fontSize: '0.7rem',
                          fontWeight: 800,
                          textTransform: 'uppercase',
                          padding: '2px 7px',
                          borderRadius: '4px',
                          ...getLedgerStatusStyle(o.status)
                        }}
                      >
                        {o.status}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }} className="no-print">
                      <button
                        type="button"
                        className="btn btn-sm btn-secondary"
                        onClick={() => onSelectReceiptOrder(o)}
                        title="Print 80mm Guest Bill / Receipt"
                        style={{ gap: '0.35rem', padding: '3px 8px', fontSize: '0.75rem' }}
                      >
                        <i className="fa-solid fa-receipt"></i> Print
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

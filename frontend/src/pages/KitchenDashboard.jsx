import React, { useState, useEffect } from 'react';
import { useOrders } from '../context/OrderContext';
import { useMenu } from '../context/MenuContext';
import { playAudioAlert } from '../utils/audio';
import { formatTimeAgo, getElapsedMinutes } from '../utils/date';
import OrderReceiptModal from '../components/OrderReceiptModal';

export default function KitchenDashboard({ onShowToast }) {
  const { orders, kdsStats, updateOrderStatus, simulateDemoOrder } = useOrders();
  const { dishes } = useMenu();
  const [filterStatus, setFilterStatus] = useState('all');

  const FALLBACK_DISH_IMAGE = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80';

  const resolveItemImage = (item) => {
    if (item.image) return item.image;
    const matched = dishes.find(
      (d) =>
        (item.menuItemId && (d.dbId === item.menuItemId || d.id === item.menuItemId)) ||
        (item.name && d.name?.toLowerCase() === item.name.toLowerCase())
    );
    return matched?.image || FALLBACK_DISH_IMAGE;
  };
  const [printingOrder, setPrintingOrder] = useState(null);
  const [, setTick] = useState(0);

  // Live timer tick every 15s to update ticket timers in real-time
  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 15000);
    return () => clearInterval(timer);
  }, []);

  const filteredOrders = orders.filter((o) => {
    if (filterStatus === 'all') return ['pending', 'cooking', 'preparing', 'ready'].includes(o.status);
    if (filterStatus === 'cooking') return ['cooking', 'preparing'].includes(o.status);
    if (filterStatus === 'completed') return ['served', 'completed', 'delivered', 'cancelled'].includes(o.status);
    return o.status === filterStatus;
  });

  const handleSimulate = () => {
    const newOrd = simulateDemoOrder();
    playAudioAlert('order-placed');
    if (onShowToast) {
      onShowToast(`Simulated new incoming order #${newOrd.id}!`, 'success');
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    const ok = await updateOrderStatus(orderId, newStatus);
    if (onShowToast) {
      if (ok) {
        onShowToast(`Order #${orderId} moved to "${newStatus.toUpperCase()}"`, 'info');
      } else {
        onShowToast(`Failed to update Order #${orderId}. Please check your sign-in session.`, 'error');
      }
    }
  };

  const handleTestSound = () => {
    playAudioAlert('order-placed');
    if (onShowToast) onShowToast('Tested KDS order chime alert', 'info');
  };

  return (
    <section className="app-view active-view" id="kitchen-view">
      {/* Header */}
      <div className="kitchen-header">
        <div className="kds-title-wrap">
          <h2>Kitchen Order Management Station</h2>
        </div>
        <div className="kds-stats-strip">
          <div className="stat-pill">
            <span className="stat-num" id="kds-total-orders">
              {kdsStats.totalActive}
            </span>{' '}
            Active Orders
          </div>
          <div className="stat-pill">
            <span className="stat-num text-warning" id="kds-prep-orders">
              {kdsStats.cooking}
            </span>{' '}
            In Preparation
          </div>
          <div className="stat-pill">
            <span className="stat-num text-success" id="kds-ready-orders">
              {kdsStats.ready}
            </span>{' '}
            Ready to Serve
          </div>
          <div className="stat-pill">
            <span className="stat-num text-accent" id="kds-total-revenue">
              ${kdsStats.totalRevenue.toFixed(2)}
            </span>{' '}
            Today's Sales
          </div>
        </div>
      </div>

      {/* Filter Tabs & Simulate Action */}
      <div className="kds-filter-bar">
        <div className="kds-tabs">
          <button
            type="button"
            className={`kds-tab-btn ${filterStatus === 'all' ? 'active' : ''}`}
            onClick={() => setFilterStatus('all')}
          >
            All Active (<span>{kdsStats.totalActive}</span>)
          </button>
          <button
            type="button"
            className={`kds-tab-btn ${filterStatus === 'pending' ? 'active' : ''}`}
            onClick={() => setFilterStatus('pending')}
          >
            New Orders (<span>{kdsStats.pending}</span>)
          </button>
          <button
            type="button"
            className={`kds-tab-btn ${filterStatus === 'cooking' ? 'active' : ''}`}
            onClick={() => setFilterStatus('cooking')}
          >
            Cooking (<span>{kdsStats.cooking}</span>)
          </button>
          <button
            type="button"
            className={`kds-tab-btn ${filterStatus === 'ready' ? 'active' : ''}`}
            onClick={() => setFilterStatus('ready')}
          >
            Ready to Serve (<span>{kdsStats.ready}</span>)
          </button>
          <button
            type="button"
            className={`kds-tab-btn ${filterStatus === 'completed' ? 'active' : ''}`}
            onClick={() => setFilterStatus('completed')}
          >
            Completed History
          </button>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={handleTestSound}
            title="Test audio chime alert"
          >
            <i className="fa-solid fa-bell"></i> Audio Chime
          </button>
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            id="kds-seed-demo-btn"
            title="Simulate incoming order for testing"
            onClick={handleSimulate}
          >
            <i className="fa-solid fa-plus"></i> Simulate New Order
          </button>
        </div>
      </div>

      {/* Orders Grid */}
      <div className="kds-grid" id="kds-orders-grid">
        {filteredOrders.length === 0 ? (
          <div
            style={{
              gridColumn: '1 / -1',
              textAlign: 'center',
              padding: '4rem 1rem',
              color: 'var(--text-light)'
            }}
          >
            <i
              className="fa-solid fa-check-circle"
              style={{ fontSize: '3rem', marginBottom: '0.75rem' }}
            ></i>
            <h3>No orders in this station</h3>
            <p>Click "Simulate New Order" to generate test tickets.</p>
          </div>
        ) : (
          filteredOrders.map((order) => (
            <div
              key={order.id}
              className={`kds-ticket-card status-${order.status}`}
            >
              <div className="kds-ticket-header">
                {/* Top Row: Order ID + Status (left) | Print (right) */}
                <div className="kds-ticket-header-row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexShrink: 0 }}>
                    <span className="kds-order-num">{order.id}</span>
                    <span className={`order-status-badge status-${order.status}`}>
                      {order.status.toUpperCase()}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPrintingOrder(order)}
                    style={{
                      background: 'rgba(255, 255, 255, 0.15)',
                      border: '1px solid rgba(255, 255, 255, 0.25)',
                      borderRadius: '6px',
                      padding: '2px 8px',
                      color: 'inherit',
                      cursor: 'pointer',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      whiteSpace: 'nowrap'
                    }}
                    title="Print 80mm Kitchen Chit / Receipt"
                  >
                    <i className="fa-solid fa-print"></i> Print
                  </button>
                </div>

                {/* Bottom Row: OVERDUE (left) | Time (right) */}
                <div className="kds-ticket-header-row">
                  <div>
                    {getElapsedMinutes(order.timestamp) >= 15 && order.status !== 'ready' && (
                      <span
                        style={{
                          padding: '2px 6px',
                          background: 'var(--danger)',
                          color: '#fff',
                          borderRadius: 'var(--radius-sm)',
                          fontSize: '0.7rem',
                          fontWeight: 800
                        }}
                        title="Prep time exceeded 15 minutes"
                      >
                        <i className="fa-solid fa-triangle-exclamation"></i> OVERDUE
                      </span>
                    )}
                  </div>
                  <div className="kds-timer-pill" style={{ marginLeft: 'auto' }}>
                    <i className="fa-solid fa-stopwatch"></i> {formatTimeAgo(order.timestamp)}
                  </div>
                </div>
              </div>

              <div className="kds-ticket-body">
                <div className="kds-customer-row">
                  <span>
                    <strong>Guest:</strong> {order.customerName}
                  </span>
                  <span>
                    <strong>
                      {order.diningMode === 'dine-in'
                        ? `Table #${order.tableNumber}`
                        : 'Takeaway'}
                    </strong>
                  </span>
                </div>

                <ul className="kds-items-list">
                  {order.items.map((item, idx) => (
                    <li key={idx} className="kds-item-entry">
                      <img
                        src={resolveItemImage(item)}
                        alt={item.name}
                        className="kds-item-thumb"
                        loading="lazy"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = FALLBACK_DISH_IMAGE;
                        }}
                      />
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ lineHeight: 1.3 }}>
                          <span className="kds-item-qty">{item.quantity}x</span>
                          <span style={{ fontWeight: 600 }}>{item.name}</span>
                        </div>
                        <span className="kds-item-note">
                          &bull; {item.spiceLevel || 'Standard'}{' '}
                          {item.addOns && item.addOns.length > 0
                            ? `[+${item.addOns.join(', ')}]`
                            : ''}
                        </span>
                        {item.note && (
                          <span className="kds-item-note text-warning">
                            Note: &ldquo;{item.note}&rdquo;
                          </span>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>

                {order.specialNotes && (
                  <div className="kds-special-alert">
                    <strong>
                      <i className="fa-solid fa-circle-exclamation"></i> Kitchen Note:
                    </strong>{' '}
                    {order.specialNotes}
                  </div>
                )}
              </div>

              <div className="kds-ticket-footer">
                {order.status === 'pending' && (
                  <button
                    type="button"
                    className="btn btn-primary btn-block btn-sm"
                    onClick={() => handleStatusChange(order.id, 'cooking')}
                  >
                    <i className="fa-solid fa-fire-burner"></i> Start Cooking
                  </button>
                )}

                {order.status === 'cooking' && (
                  <button
                    type="button"
                    className="btn btn-accent btn-block btn-sm"
                    onClick={() => handleStatusChange(order.id, 'ready')}
                  >
                    <i className="fa-solid fa-bell-concierge"></i> Mark Ready
                  </button>
                )}

                {order.status === 'ready' && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-block btn-sm"
                    onClick={() => handleStatusChange(order.id, 'served')}
                  >
                    <i className="fa-solid fa-circle-check"></i> Complete &amp; Serve
                  </button>
                )}

                {['served', 'cancelled'].includes(order.status) && (
                  <span
                    style={{
                      fontSize: '0.8rem',
                      color: 'var(--text-light)',
                      fontWeight: 700
                    }}
                  >
                    ORDER CLOSED
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Printable Receipt / Kitchen Ticket Modal */}
      <OrderReceiptModal
        order={printingOrder}
        isOpen={Boolean(printingOrder)}
        onClose={() => setPrintingOrder(null)}
      />
    </section>
  );
}

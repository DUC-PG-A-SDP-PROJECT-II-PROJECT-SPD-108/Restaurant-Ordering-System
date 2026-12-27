import React from 'react';

export default function AdminDashboardTab({
  user,
  permissions,
  orders,
  dishes,
  kdsStats,
  dineInCount,
  takeoutCount,
  totalOrdersCount,
  occupiedTablesCount,
  restaurantTables,
  getTableStatus,
  setActiveStation,
  setSelectedReceiptOrder,
  handleOpenAddModal
}) {
  return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* Welcome Hero Banner */}
              <div
                style={{
                  padding: '1.5rem 1.75rem',
                  borderRadius: 'var(--radius-lg)',
                  background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.15), rgba(16, 185, 129, 0.15))',
                  border: '1px solid var(--border-color)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '1rem'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <span
                      style={{
                        fontSize: '0.7rem',
                        fontWeight: 800,
                        background: 'var(--accent)',
                        color: '#fff',
                        padding: '2px 8px',
                        borderRadius: 'var(--radius-full)'
                      }}
                    >
                      ● SUPABASE CONNECTED
                    </span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                  <h3 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800 }}>
                    Welcome back, {user?.name || 'Administrator'} 👋
                  </h3>
                  <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                    Here is your live restaurant performance snapshot and order processing center.
                  </p>
                </div>

                {/* Quick Action Shortcuts */}
                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                  {permissions?.canEditMenu && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={handleOpenAddModal}
                    >
                      <i className="fa-solid fa-plus"></i> Add New Dish
                    </button>
                  )}

                  {permissions?.allowedStations?.includes('orders') && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setActiveStation('orders')}
                    >
                      <i className="fa-solid fa-fire-burner"></i> Open KDS ({kdsStats.pending})
                    </button>
                  )}

                  {permissions?.allowedStations?.includes('floor') && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setActiveStation('floor')}
                    >
                      <i className="fa-solid fa-map"></i> Floor Plan ({occupiedTablesCount}/8)
                    </button>
                  )}
                </div>
              </div>

              {/* 4 Primary KPI Stat Cards */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '1.25rem'
                }}
              >
                {/* 1. Total Revenue Card */}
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
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>TOTAL REVENUE</span>
                    <span style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <i className="fa-solid fa-dollar-sign"></i>
                    </span>
                  </div>
                  <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)', margin: '0.4rem 0 0.2rem' }}>
                    ${kdsStats.totalRevenue.toFixed(2)}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <i className="fa-solid fa-arrow-trend-up"></i>
                    <span>Live synced with orders</span>
                  </div>
                </div>

                {/* 2. Total Orders Card */}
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
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>ORDERS PROCESSED</span>
                    <span style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <i className="fa-solid fa-receipt"></i>
                    </span>
                  </div>
                  <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-main)', margin: '0.4rem 0 0.2rem' }}>
                    {totalOrdersCount} Orders
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    🍽️ {dineInCount} Dine-In &bull; 🛵 {takeoutCount} Takeaway
                  </div>
                </div>

                {/* 3. Kitchen Queue Card */}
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
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>KITCHEN QUEUE</span>
                    <span style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(234, 179, 8, 0.15)', color: '#eab308', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <i className="fa-solid fa-fire-burner"></i>
                    </span>
                  </div>
                  <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--warning)', margin: '0.4rem 0 0.2rem' }}>
                    {kdsStats.totalActive} Active
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {kdsStats.pending} Pending &bull; {kdsStats.cooking} Cooking &bull; {kdsStats.ready} Ready
                  </div>
                </div>

                {/* 4. Table Occupancy Card */}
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
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>TABLE OCCUPANCY</span>
                    <span style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'var(--accent-light)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <i className="fa-solid fa-chair"></i>
                    </span>
                  </div>
                  <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent)', margin: '0.4rem 0 0.2rem' }}>
                    {occupiedTablesCount} / 8 Tables
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {Math.round((occupiedTablesCount / 8) * 100)}% Dining Room Occupied
                  </div>
                </div>
              </div>

              {/* Main Split Grid: Live Orders Stream & Channel Breakdown */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
                  gap: '1.5rem'
                }}
              >
                {/* Left Card: Recent Live Orders Stream */}
                <div
                  style={{
                    background: 'var(--bg-surface)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-color)',
                    padding: '1.5rem',
                    boxShadow: 'var(--shadow-sm)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                    <div>
                      <h4 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800 }}>
                        <i className="fa-solid fa-clock-rotate-left" style={{ color: 'var(--primary)', marginRight: '0.4rem' }}></i>
                        Recent Live Orders
                      </h4>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Latest incoming customer tickets</span>
                    </div>

                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      onClick={() => setActiveStation('orders')}
                    >
                      View KDS ➔
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {orders.slice(0, 5).map((order) => {
                      const statusColor =
                        order.status === 'pending'
                          ? 'var(--warning)'
                          : order.status === 'cooking'
                          ? '#3b82f6'
                          : order.status === 'ready'
                          ? 'var(--accent)'
                          : '#64748b';

                      return (
                        <div
                          key={order.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '0.75rem 1rem',
                            borderRadius: 'var(--radius-sm)',
                            background: 'var(--bg-subtle)',
                            border: '1px solid var(--border-color)'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div
                              style={{
                                width: '36px',
                                height: '36px',
                                borderRadius: '50%',
                                background: `${statusColor}20`,
                                color: statusColor,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 800,
                                fontSize: '0.8rem'
                              }}
                            >
                              {order.diningMode === 'dine-in' ? `T${order.tableNumber || '01'}` : '🛵'}
                            </div>
                            <div>
                              <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>
                                {order.id} &bull; {order.customerName}
                              </div>
                              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                                {order.items ? order.items.length : 0} items &bull; {order.diningMode === 'dine-in' ? `Table #${order.tableNumber}` : 'Takeaway Pickup'}
                              </div>
                            </div>
                          </div>

                          <div style={{ textAlign: 'right' }}>
                            <div style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '0.95rem' }}>
                              ${Number(order.total || 0).toFixed(2)}
                            </div>
                            <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'flex-end', alignItems: 'center', marginTop: '0.25rem' }}>
                              <span
                                style={{
                                  display: 'inline-block',
                                  fontSize: '0.65rem',
                                  fontWeight: 800,
                                  textTransform: 'uppercase',
                                  padding: '1px 6px',
                                  borderRadius: '6px',
                                  background: `${statusColor}20`,
                                  color: statusColor
                                }}
                              >
                                {order.status}
                              </span>
                              <button
                                type="button"
                                className="btn btn-sm btn-secondary"
                                style={{ padding: '2px 7px', fontSize: '0.72rem', gap: '3px' }}
                                onClick={() => setSelectedReceiptOrder(order)}
                                title="Print 80mm Receipt"
                              >
                                <i className="fa-solid fa-receipt"></i> Print
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right Card: Order Queue Meters & Channels */}
                <div
                  style={{
                    background: 'var(--bg-surface)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-color)',
                    padding: '1.5rem',
                    boxShadow: 'var(--shadow-sm)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '1.25rem'
                  }}
                >
                  <div>
                    <h4 style={{ margin: '0 0 0.25rem', fontSize: '1.05rem', fontWeight: 800 }}>
                      <i className="fa-solid fa-chart-simple" style={{ color: 'var(--primary)', marginRight: '0.4rem' }}></i>
                      Operational Breakdown
                    </h4>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Kitchen workload and dining mode distribution</span>
                  </div>

                  {/* KDS Status Progress Meters */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                        <span>🟡 Pending Tickets</span>
                        <span>{kdsStats.pending} orders</span>
                      </div>
                      <div style={{ height: '8px', background: 'var(--bg-subtle)', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{ width: `${totalOrdersCount > 0 ? (kdsStats.pending / totalOrdersCount) * 100 : 0}%`, height: '100%', background: 'var(--warning)', borderRadius: '4px' }}></div>
                      </div>
                    </div>

                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                        <span>🔵 Cooking in Kitchen</span>
                        <span>{kdsStats.cooking} orders</span>
                      </div>
                      <div style={{ height: '8px', background: 'var(--bg-subtle)', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{ width: `${totalOrdersCount > 0 ? (kdsStats.cooking / totalOrdersCount) * 100 : 0}%`, height: '100%', background: '#3b82f6', borderRadius: '4px' }}></div>
                      </div>
                    </div>

                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                        <span>🟢 Ready to Serve</span>
                        <span>{kdsStats.ready} orders</span>
                      </div>
                      <div style={{ height: '8px', background: 'var(--bg-subtle)', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{ width: `${totalOrdersCount > 0 ? (kdsStats.ready / totalOrdersCount) * 100 : 0}%`, height: '100%', background: 'var(--accent)', borderRadius: '4px' }}></div>
                      </div>
                    </div>
                  </div>

                  {/* Channel Breakdown Box */}
                  <div
                    style={{
                      padding: '1rem',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--bg-subtle)',
                      border: '1px solid var(--border-color)',
                      display: 'flex',
                      justifyContent: 'space-around',
                      textAlign: 'center'
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)' }}>
                        {dineInCount}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        🍽️ Dine-In ({totalOrdersCount > 0 ? Math.round((dineInCount / totalOrdersCount) * 100) : 0}%)
                      </div>
                    </div>

                    <div style={{ borderRight: '1px solid var(--border-color)' }}></div>

                    <div>
                      <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)' }}>
                        {takeoutCount}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        🛵 Takeaway ({totalOrdersCount > 0 ? Math.round((takeoutCount / totalOrdersCount) * 100) : 0}%)
                      </div>
                    </div>

                    <div style={{ borderRight: '1px solid var(--border-color)' }}></div>

                    <div>
                      <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)' }}>
                        {dishes.length}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        🍲 Active Dishes
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Row: Top Dishes & Quick Floor Plan Glance */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                  gap: '1.5rem'
                }}
              >
                {/* Popular Dishes Widget */}
                <div
                  style={{
                    background: 'var(--bg-surface)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-color)',
                    padding: '1.5rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 800 }}>
                      <i className="fa-solid fa-trophy" style={{ color: 'var(--primary)', marginRight: '0.4rem' }}></i>
                      Culinary Highlights
                    </h4>
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      onClick={() => setActiveStation('menu')}
                    >
                      Manage All ➔
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    {dishes.slice(0, 4).map((dish, idx) => (
                      <div
                        key={dish.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '0.5rem 0.6rem',
                          borderRadius: 'var(--radius-sm)',
                          borderBottom: '1px solid var(--border-color)'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                          <span style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--text-muted)', width: '20px' }}>
                            #{idx + 1}
                          </span>
                          <img
                            src={dish.image}
                            alt={dish.name}
                            style={{ width: '38px', height: '38px', borderRadius: '8px', objectFit: 'cover' }}
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80';
                            }}
                          />
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{dish.name}</div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{dish.category} &bull; {dish.prepTime}</div>
                          </div>
                        </div>

                        <div style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '0.88rem' }}>
                          ${Number(dish.price).toFixed(2)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Table Floor Plan Glance */}
                <div
                  style={{
                    background: 'var(--bg-surface)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-color)',
                    padding: '1.5rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 800 }}>
                      <i className="fa-solid fa-map-location-dot" style={{ color: 'var(--primary)', marginRight: '0.4rem' }}></i>
                      Floor Plan Quick Glance
                    </h4>
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      onClick={() => setActiveStation('floor')}
                    >
                      Full Map ➔
                    </button>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.6rem' }}>
                    {restaurantTables.map((t) => {
                      const tInfo = getTableStatus(t.id);
                      return (
                        <div
                          key={t.id}
                          onClick={() => setActiveStation('floor')}
                          style={{
                            padding: '0.75rem 0.5rem',
                            borderRadius: 'var(--radius-sm)',
                            border: `2px solid ${tInfo.color}`,
                            background: `${tInfo.color}15`,
                            textAlign: 'center',
                            cursor: 'pointer'
                          }}
                        >
                          <div style={{ fontWeight: 800, fontSize: '0.85rem' }}>{t.name}</div>
                          <div style={{ fontSize: '0.68rem', color: tInfo.color, fontWeight: 700 }}>
                            {tInfo.status === 'available' ? 'Free' : tInfo.status.toUpperCase()}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
  );
}

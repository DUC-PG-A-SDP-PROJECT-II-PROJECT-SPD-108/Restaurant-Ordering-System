import React from 'react';

export default function AdminFloorPlanTab({
  activeServiceRequests,
  restaurantTables,
  getTableStatus,
  getTableServiceCall,
  resolveServiceRequest,
  setSelectedReceiptOrder,
  setSelectedTableForQr,
  setActiveStation,
  onShowToast
}) {
  return (
            <div>
              <div style={{ marginBottom: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div>
                  <h3 style={{ margin: 0 }}>Restaurant Floor Plan Status</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Real-time dining room occupancy synced with active kitchen orders.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem', flexWrap: 'wrap' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--accent)' }}></span> Available
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--warning)' }}></span> Order Placed
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#3b82f6' }}></span> Cooking
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#8b5cf6' }}></span> Food Served
                  </span>
                </div>
              </div>

              {/* Active Guest Assistance Requests Queue */}
              {activeServiceRequests && activeServiceRequests.length > 0 && (
                <div
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid #ef4444',
                    borderRadius: 'var(--radius-md)',
                    padding: '1rem 1.25rem',
                    marginBottom: '1.25rem',
                    boxShadow: '0 4px 15px rgba(239, 68, 68, 0.12)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.65rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ef4444', display: 'inline-block' }}></span>
                      <strong style={{ fontSize: '0.9rem', color: '#ef4444' }}>
                        Active Guest Assistance Requests ({activeServiceRequests.length})
                      </strong>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Staff Attention Needed</span>
                  </div>

                  <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                    {activeServiceRequests.map((req) => (
                      <div
                        key={req.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.6rem',
                          padding: '6px 12px',
                          borderRadius: '8px',
                          background: 'rgba(239, 68, 68, 0.08)',
                          border: '1px solid rgba(239, 68, 68, 0.3)',
                          fontSize: '0.82rem'
                        }}
                      >
                        <strong style={{ color: '#ef4444' }}>Table {req.tableNumber}:</strong>
                        <span>{req.label}</span>
                        {req.note && <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>({req.note})</span>}
                        <button
                          type="button"
                          className="btn btn-sm btn-secondary"
                          style={{ padding: '2px 8px', fontSize: '0.72rem' }}
                          onClick={() => {
                            resolveServiceRequest(req.id);
                            if (onShowToast) onShowToast(`Resolved service call for Table ${req.tableNumber}`, 'success');
                          }}
                        >
                          <i className="fa-solid fa-check"></i> Done
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                  gap: '1.25rem'
                }}
              >
                {restaurantTables.map((table) => {
                  const tableInfo = getTableStatus(table.id);
                  const order = tableInfo.order;
                  const serviceCall = getTableServiceCall(table.id);

                  return (
                    <div
                      key={table.id}
                      style={{
                        background: 'var(--bg-surface)',
                        border: serviceCall ? '2px solid #ef4444' : `2px solid ${tableInfo.color}`,
                        borderRadius: 'var(--radius-lg)',
                        padding: '1.25rem',
                        boxShadow: serviceCall ? '0 4px 15px rgba(239, 68, 68, 0.25)' : 'var(--shadow-sm)',
                        position: 'relative'
                      }}
                    >
                      {/* Active Table Call Alert Banner */}
                      {serviceCall && (
                        <div
                          style={{
                            background: 'rgba(239, 68, 68, 0.12)',
                            border: '1px solid #ef4444',
                            borderRadius: '8px',
                            padding: '6px 10px',
                            marginBottom: '0.75rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '0.4rem'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', fontWeight: 800, color: '#ef4444' }}>
                            <i className={serviceCall.icon || 'fa-solid fa-bell'}></i>
                            <span>{serviceCall.label}</span>
                          </div>
                          <button
                            type="button"
                            className="btn btn-sm btn-primary"
                            style={{ padding: '2px 8px', fontSize: '0.7rem' }}
                            onClick={() => {
                              resolveServiceRequest(serviceCall.id);
                              if (onShowToast) onShowToast(`Resolved call for Table ${table.id}`, 'success');
                            }}
                          >
                            <i className="fa-solid fa-check"></i> Done
                          </button>
                        </div>
                      )}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                        <div>
                          <h4 style={{ margin: 0, fontSize: '1.15rem' }}>{table.name}</h4>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {table.zone} &bull; {table.capacity} Seats
                          </div>
                        </div>
                        <span
                          style={{
                            padding: '3px 8px',
                            borderRadius: 'var(--radius-full)',
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            background: `${tableInfo.color}20`,
                            color: tableInfo.color,
                            border: `1px solid ${tableInfo.color}`
                          }}
                        >
                          {tableInfo.label}
                        </span>
                      </div>

                      {order ? (
                        <div style={{ padding: '0.75rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-sm)', marginBottom: '0.75rem', fontSize: '0.8rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                            <span><strong>Guest:</strong> {order.customerName}</span>
                            <span style={{ fontWeight: 800, color: 'var(--primary)' }}>${order.total.toFixed(2)}</span>
                          </div>
                          <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span>Order ID: <strong>{order.id}</strong> &bull; {order.items.length} items</span>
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
                      ) : (
                        <div style={{ padding: '0.75rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-sm)', marginBottom: '0.75rem', fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                          Ready for next customer scan
                        </div>
                      )}

                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm btn-block"
                          onClick={() => {
                            setSelectedTableForQr(table.id);
                            setActiveStation('qr');
                          }}
                        >
                          <i className="fa-solid fa-qrcode"></i> View Table QR
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
  );
}

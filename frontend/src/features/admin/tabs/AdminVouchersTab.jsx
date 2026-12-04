import React from 'react';

export default function AdminVouchersTab({
  vouchers,
  orders,
  voucherSearchQuery,
  setVoucherSearchQuery,
  handleOpenAddVoucherModal,
  handleToggleVoucherStatus,
  handleSetFeaturedVoucher,
  handleOpenEditVoucherModal,
  handleDeleteVoucher,
  onShowToast
}) {
  return (
            <div>
              {/* Voucher KPI Summary Cards */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '1rem',
                  marginBottom: '1.25rem'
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
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>TOTAL VOUCHERS</span>
                    <span style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(245, 158, 11, 0.15)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <i className="fa-solid fa-tags"></i>
                    </span>
                  </div>
                  <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)', margin: '0.4rem 0 0.2rem' }}>
                    {vouchers.length} Promo Codes
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {vouchers.filter(v => v.isActive).length} currently active at checkout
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
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>MAX DISCOUNT RATE</span>
                    <span style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'var(--accent-light)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <i className="fa-solid fa-percent"></i>
                    </span>
                  </div>
                  <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent)', margin: '0.4rem 0 0.2rem' }}>
                    {vouchers.length > 0 ? Math.max(...vouchers.map(v => Number(v.discountPercent) || 0)) : 0}% OFF
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Highest single savings rate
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
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>CUSTOMER SAVINGS</span>
                    <span style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <i className="fa-solid fa-piggy-bank"></i>
                    </span>
                  </div>
                  <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-main)', margin: '0.4rem 0 0.2rem' }}>
                    ${orders.reduce((sum, o) => sum + Number(o.discount || 0), 0).toFixed(2)}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Total discounts granted to date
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
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>SUPABASE REALTIME</span>
                    <span style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <i className="fa-solid fa-cloud-check"></i>
                    </span>
                  </div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#10b981', margin: '0.4rem 0 0.2rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }}></span>
                    Live Synced
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Instant validation at checkout
                  </div>
                </div>
              </div>

              {/* Action Bar */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '1rem',
                  marginBottom: '1.25rem'
                }}
              >
                <div style={{ flex: 1, minWidth: '260px' }}>
                  <input
                    type="text"
                    placeholder="Search promo codes or descriptions..."
                    value={voucherSearchQuery}
                    onChange={(e) => setVoucherSearchQuery(e.target.value)}
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      padding: '0.65rem 1rem',
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--text-main)'
                    }}
                  />
                </div>

                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleOpenAddVoucherModal}
                  style={{ gap: '0.4rem' }}
                >
                  <i className="fa-solid fa-plus"></i> Create New Voucher
                </button>
              </div>

              {/* Vouchers Grid */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                  gap: '1.25rem'
                }}
              >
                {vouchers
                  .filter((v) => {
                    if (!voucherSearchQuery) return true;
                    const q = voucherSearchQuery.toLowerCase();
                    return (
                      (v.code || '').toLowerCase().includes(q) ||
                      (v.description || '').toLowerCase().includes(q)
                    );
                  })
                  .map((voucher) => (
                    <div
                      key={voucher.id || voucher.code}
                      style={{
                        background: 'var(--bg-surface)',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border-color)',
                        padding: '1.25rem',
                        boxShadow: 'var(--shadow-sm)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: '1rem',
                        opacity: voucher.isActive ? 1 : 0.75,
                        transition: 'var(--transition)'
                      }}
                    >
                      <div>
                        {/* Header: Code Pill & Discount % */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span
                              style={{
                                fontFamily: 'monospace',
                                fontWeight: 800,
                                fontSize: '1.1rem',
                                letterSpacing: '1px',
                                background: 'rgba(245, 158, 11, 0.15)',
                                color: 'var(--primary)',
                                padding: '4px 10px',
                                borderRadius: '8px',
                                border: '1px dashed var(--primary)'
                              }}
                            >
                              {voucher.code}
                            </span>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              style={{ padding: '4px 6px' }}
                              onClick={() => {
                                navigator.clipboard.writeText(voucher.code);
                                if (onShowToast) onShowToast(`Copied "${voucher.code}" to clipboard!`, 'success');
                              }}
                              title="Copy code"
                            >
                              <i className="fa-regular fa-copy"></i>
                            </button>
                          </div>

                          <span
                            style={{
                              padding: '4px 10px',
                              borderRadius: 'var(--radius-full)',
                              fontSize: '0.85rem',
                              fontWeight: 800,
                              background: 'var(--accent-light)',
                              color: 'var(--accent-hover)',
                              border: '1px solid var(--accent)'
                            }}
                          >
                            {voucher.discountPercent}% OFF
                          </span>
                        </div>

                        {/* Description */}
                        <p style={{ margin: '0 0 0.85rem', fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                          {voucher.description || `${voucher.discountPercent}% off total guest bill`}
                        </p>

                        {/* Status Switch */}
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '0.5rem 0.75rem',
                            borderRadius: '8px',
                            background: 'var(--bg-subtle)',
                            fontSize: '0.8rem'
                          }}
                        >
                          <span style={{ fontWeight: 600 }}>
                            Status:{' '}
                            <strong style={{ color: voucher.isActive ? 'var(--accent)' : '#94a3b8' }}>
                              {voucher.isActive ? 'Active (Live)' : 'Disabled'}
                            </strong>
                          </span>
                          <button
                            type="button"
                            className={`btn btn-sm ${voucher.isActive ? 'btn-ghost' : 'btn-secondary'}`}
                            style={{
                              padding: '2px 8px',
                              fontSize: '0.72rem',
                              color: voucher.isActive ? 'var(--warning)' : 'var(--accent)'
                            }}
                            onClick={() => handleToggleVoucherStatus(voucher)}
                          >
                            {voucher.isActive ? 'Disable Code' : 'Enable Code'}
                          </button>
                        </div>

                        {/* Featured on Customer Homepage Banner Pill / Action */}
                        <div style={{ marginTop: '0.65rem' }}>
                          {voucher.isFeatured ? (
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '6px',
                                padding: '5px 10px',
                                borderRadius: '6px',
                                background: 'rgba(245, 158, 11, 0.15)',
                                border: '1px solid #f59e0b',
                                color: 'var(--primary)',
                                fontSize: '0.74rem',
                                fontWeight: 800
                              }}
                            >
                              <i className="fa-solid fa-star" style={{ color: '#f59e0b' }}></i>
                              <span>Active Homepage Banner Offer</span>
                            </div>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-sm btn-ghost"
                              onClick={() => handleSetFeaturedVoucher(voucher.id)}
                              style={{
                                width: '100%',
                                padding: '4px 8px',
                                fontSize: '0.73rem',
                                color: 'var(--text-muted)',
                                border: '1px dashed var(--border-color)',
                                justifyContent: 'center',
                                gap: '5px'
                              }}
                              title="Set this discount as the primary offer on the customer storefront banner"
                            >
                              <i className="fa-regular fa-star"></i> Set as Hero Banner Offer
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Card Actions */}
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'flex-end',
                          alignItems: 'center',
                          paddingTop: '0.75rem',
                          borderTop: '1px solid var(--border-color)',
                          gap: '0.5rem'
                        }}
                      >
                        <button
                          type="button"
                          className="btn btn-sm btn-secondary"
                          onClick={() => handleOpenEditVoucherModal(voucher)}
                          title="Edit Voucher Rate & Description"
                        >
                          <i className="fa-solid fa-pen-to-square"></i> Edit
                        </button>

                        <button
                          type="button"
                          className="btn btn-sm btn-ghost text-danger"
                          onClick={() => handleDeleteVoucher(voucher)}
                          title="Delete Voucher"
                        >
                          <i className="fa-solid fa-trash"></i> Delete
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
  );
}

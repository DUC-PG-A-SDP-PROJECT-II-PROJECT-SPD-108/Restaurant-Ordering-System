import React from 'react';

export default function AdminTableQrTab({
  restaurantTables,
  selectedTableForQr,
  setSelectedTableForQr,
  qrPrintAll,
  appOrigin,
  handlePrintQr
}) {
  return (
            <div>
              {/* Action Bar (Hidden during Print) */}
              <div
                className="qr-action-bar no-print"
                style={{
                  marginBottom: '1.5rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '1rem'
                }}
              >
                <div>
                  <h3 style={{ margin: 0 }}>Table QR Code Placard Generator</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Print elegant QR tent placards and place them on tables. Guests scan with phone camera to order directly.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => handlePrintQr(false)}
                  >
                    <i className="fa-solid fa-print"></i> Print Table {selectedTableForQr} Card
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => handlePrintQr(true)}
                  >
                    <i className="fa-solid fa-layer-group"></i> Print All 8 Table Cards
                  </button>
                </div>
              </div>

              {/* Table Switcher Bar (Hidden during Print) */}
              <div
                className="qr-table-selector-bar no-print"
                style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}
              >
                {restaurantTables.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className={`btn btn-sm ${selectedTableForQr === t.id ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setSelectedTableForQr(t.id)}
                  >
                    {t.name}
                  </button>
                ))}
              </div>

              {/* Placard Container (Printable) */}
              <div className="qr-placards-print-wrapper">
                {qrPrintAll ? (
                  // Print all table cards (one per page)
                  restaurantTables.map((table) => (
                    <div
                      key={table.id}
                      className="qr-placard-printable"
                      style={{
                        maxWidth: '420px',
                        margin: '0 auto 2.5rem',
                        background: '#ffffff',
                        color: '#0f172a',
                        borderRadius: '20px',
                        padding: '2.5rem 2rem',
                        boxShadow: 'var(--shadow-lg)',
                        border: '3px solid #1e293b',
                        textAlign: 'center'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.6rem' }}>
                        <div
                          style={{
                            background: '#ffffff',
                            padding: '4px 12px',
                            borderRadius: '12px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            height: '52px'
                          }}
                        >
                          <img
                            src="./images/logo.png"
                            alt="Bistro Logo"
                            style={{ height: '100%', objectFit: 'contain' }}
                          />
                        </div>
                      </div>

                      <h3 style={{ margin: '0 0 0.15rem', letterSpacing: '1.5px', color: '#0f172a', fontSize: '1.3rem', fontWeight: 800 }}>
                        BISTRO
                      </h3>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#f59e0b', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '1.25rem' }}>
                        GOOD FOOD &bull; GOOD MOOD
                      </div>

                      <div
                        style={{
                          background: '#f8fafc',
                          padding: '1.25rem',
                          borderRadius: '16px',
                          border: '2px solid #e2e8f0',
                          display: 'inline-block',
                          marginBottom: '1.25rem'
                        }}
                      >
                        <img
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(
                            `${appOrigin}/?table=${table.id}`
                          )}`}
                          alt={`Table ${table.id} QR Code`}
                          style={{ width: '210px', height: '210px', display: 'block' }}
                        />
                      </div>

                      <div
                        style={{
                          fontSize: '1.75rem',
                          fontWeight: 900,
                          color: '#0f172a',
                          letterSpacing: '1px',
                          marginBottom: '0.2rem'
                        }}
                      >
                        TABLE {table.id}
                      </div>

                      <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, marginBottom: '0.85rem' }}>
                        {table.zone} &bull; Capacity: {table.capacity} Guests
                      </div>

                      <p style={{ fontSize: '0.85rem', color: '#334155', margin: '0 0 1rem', lineHeight: 1.4 }}>
                        Scan this QR code with your smartphone camera to browse our live digital menu and order dishes directly to your table.
                      </p>

                      <div
                        style={{
                          fontSize: '0.72rem',
                          color: '#64748b',
                          paddingTop: '0.75rem',
                          borderTop: '1px dashed #cbd5e1'
                        }}
                      >
                        Direct Link: <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>{appOrigin}/?table={table.id}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  // Print single active table card
                  (() => {
                    const currentTable = restaurantTables.find(t => t.id === selectedTableForQr) || restaurantTables[0];
                    return (
                      <div
                        className="qr-placard-printable"
                        style={{
                          maxWidth: '420px',
                          margin: '0 auto 2.5rem',
                          background: '#ffffff',
                          color: '#0f172a',
                          borderRadius: '20px',
                          padding: '2.5rem 2rem',
                          boxShadow: 'var(--shadow-lg)',
                          border: '3px solid #1e293b',
                          textAlign: 'center'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.6rem' }}>
                          <div
                            style={{
                              background: '#ffffff',
                              padding: '4px 12px',
                              borderRadius: '12px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              height: '52px'
                            }}
                          >
                            <img
                              src="./images/logo.png"
                              alt="Bistro Logo"
                              style={{ height: '100%', objectFit: 'contain' }}
                            />
                          </div>
                        </div>

                        <h3 style={{ margin: '0 0 0.15rem', letterSpacing: '1.5px', color: '#0f172a', fontSize: '1.3rem', fontWeight: 800 }}>
                          BISTRO
                        </h3>
                        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#f59e0b', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '1.25rem' }}>
                          GOOD FOOD &bull; GOOD MOOD
                        </div>

                        <div
                          style={{
                            background: '#f8fafc',
                            padding: '1.25rem',
                            borderRadius: '16px',
                            border: '2px solid #e2e8f0',
                            display: 'inline-block',
                            marginBottom: '1.25rem'
                          }}
                        >
                          <img
                            src={`https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(
                              `${appOrigin}/?table=${currentTable.id}`
                            )}`}
                            alt={`Table ${currentTable.id} QR Code`}
                            style={{ width: '210px', height: '210px', display: 'block' }}
                          />
                        </div>

                        <div
                          style={{
                            fontSize: '1.75rem',
                            fontWeight: 900,
                            color: '#0f172a',
                            letterSpacing: '1px',
                            marginBottom: '0.2rem'
                          }}
                        >
                          TABLE {currentTable.id}
                        </div>

                        <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, marginBottom: '0.85rem' }}>
                          {currentTable.zone} &bull; Capacity: {currentTable.capacity} Guests
                        </div>

                        <p style={{ fontSize: '0.85rem', color: '#334155', margin: '0 0 1rem', lineHeight: 1.4 }}>
                          Scan this QR code with your smartphone camera to browse our live digital menu and order dishes directly to your table.
                        </p>

                        <div
                          style={{
                            fontSize: '0.72rem',
                            color: '#64748b',
                            paddingTop: '0.75rem',
                            borderTop: '1px dashed #cbd5e1'
                          }}
                        >
                          Direct Link: <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>{appOrigin}/?table={currentTable.id}</span>
                        </div>
                      </div>
                    );
                  })()
                )}
              </div>
            </div>
  );
}

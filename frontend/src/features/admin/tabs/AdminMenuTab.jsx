import React from 'react';

export default function AdminMenuTab({
  permissions,
  categories,
  dishes,
  filteredDishes,
  selectedCategory,
  setSelectedCategory,
  searchQuery,
  setSearchQuery,
  setActiveStation,
  handleOpenAddModal,
  handleOpenEditModal,
  handleDeleteDish,
  toggleStock
}) {
  return (
            <div>
              {/* Category Quick Filter Pills Strip */}
              <div
                style={{
                  display: 'flex',
                  gap: '0.5rem',
                  overflowX: 'auto',
                  paddingBottom: '0.6rem',
                  marginBottom: '1rem',
                  alignItems: 'center'
                }}
              >
                {categories.map((c) => {
                  const isSelected = selectedCategory === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedCategory(c.id)}
                      style={{
                        padding: '0.4rem 0.85rem',
                        borderRadius: 'var(--radius-full)',
                        border: isSelected ? '1px solid var(--primary)' : '1px solid var(--border-color)',
                        background: isSelected ? 'var(--primary)' : 'var(--bg-surface)',
                        color: isSelected ? '#ffffff' : 'var(--text-main)',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        transition: 'all 0.15s ease',
                        boxShadow: isSelected ? '0 3px 10px var(--primary-glow)' : 'none'
                      }}
                    >
                      <i className={c.icon || 'fa-solid fa-utensils'}></i>
                      <span>{c.name}</span>
                      <span
                        style={{
                          fontSize: '0.72rem',
                          padding: '1px 6px',
                          borderRadius: '10px',
                          background: isSelected ? 'rgba(255,255,255,0.25)' : 'var(--bg-subtle)',
                          color: isSelected ? '#ffffff' : 'var(--text-muted)'
                        }}
                      >
                        {c.count ?? 0}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Controls Bar */}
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
                <div style={{ display: 'flex', gap: '0.75rem', flex: 1, minWidth: '280px' }}>
                  <input
                    type="text"
                    placeholder="Search dish name or description..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{
                      flex: 1,
                      padding: '0.6rem 1rem',
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--text-main)'
                    }}
                  />
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    style={{
                      padding: '0.6rem 1rem',
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--text-main)'
                    }}
                  >
                    <option value="all">All Categories ({dishes.length})</option>
                    {categories.filter(c => c.id !== 'all').map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.count ?? 0})</option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                  {permissions?.allowedStations?.includes('categories') && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setActiveStation('categories')}
                      title="Manage menu categories & taxonomy"
                      style={{ gap: '0.4rem' }}
                    >
                      <i className="fa-solid fa-layer-group" style={{ color: 'var(--primary)' }}></i>
                      <span>Categories ({categories.filter(c => c.id !== 'all').length})</span>
                    </button>
                  )}

                  {permissions?.canEditMenu && (
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={handleOpenAddModal}
                    >
                      <i className="fa-solid fa-plus"></i> Add New Dish
                    </button>
                  )}
                </div>
              </div>

              {/* Dishes Table */}
              <div
                style={{
                  background: 'var(--bg-surface)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)',
                  overflowX: 'auto'
                }}
              >
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-color)', background: 'var(--bg-subtle)' }}>
                      <th style={{ padding: '0.85rem 1rem' }}>Dish</th>
                      <th style={{ padding: '0.85rem 1rem' }}>Category</th>
                      <th style={{ padding: '0.85rem 1rem' }}>Price</th>
                      <th style={{ padding: '0.85rem 1rem' }}>Stock Status</th>
                      <th style={{ padding: '0.85rem 1rem' }}>Dietary / Tags</th>
                      <th style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDishes.length === 0 ? (
                      <tr>
                        <td colSpan="6" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                          No dishes matched your criteria.
                        </td>
                      </tr>
                    ) : (
                      filteredDishes.map((dish) => (
                        <tr key={dish.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                          <td style={{ padding: '0.75rem 1rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                              <img
                                src={dish.image}
                                alt={dish.name}
                                style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-sm)', objectFit: 'cover' }}
                                onError={(e) => {
                                  e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=200&q=80';
                                }}
                              />
                              <div>
                                <div style={{ fontWeight: 700 }}>{dish.name}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', maxWidth: '240px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                  {dish.description}
                                </div>
                              </div>
                            </div>
                          </td>

                          <td style={{ padding: '0.75rem 1rem', textTransform: 'capitalize' }}>
                            {dish.category}
                          </td>

                          <td style={{ padding: '0.75rem 1rem', fontWeight: 700, color: 'var(--primary)' }}>
                            ${Number(dish.price).toFixed(2)}
                          </td>

                          <td style={{ padding: '0.75rem 1rem' }}>
                            <button
                              type="button"
                              onClick={() => toggleStock(dish.id)}
                              style={{
                                padding: '4px 10px',
                                borderRadius: 'var(--radius-full)',
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.35rem',
                                background: dish.inStock ? 'var(--accent-light)' : 'var(--danger-light)',
                                color: dish.inStock ? 'var(--accent-hover)' : 'var(--danger)',
                                border: '1px solid var(--border-color)',
                                cursor: 'pointer'
                              }}
                              title="Click to toggle availability"
                            >
                              <i className={dish.inStock ? 'fa-solid fa-check-circle' : 'fa-solid fa-ban'}></i>
                              {dish.inStock ? 'In Stock' : 'Sold Out'}
                            </button>
                          </td>

                          <td style={{ padding: '0.75rem 1rem' }}>
                            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                              {dish.isChefPick && (
                                <span style={{ fontSize: '0.7rem', padding: '2px 6px', background: 'var(--primary-light)', color: 'var(--primary-hover)', borderRadius: '4px' }}>
                                  Chef Pick
                                </span>
                              )}
                              {dish.isVegetarian && (
                                <span style={{ fontSize: '0.7rem', padding: '2px 6px', background: 'var(--accent-light)', color: 'var(--accent-hover)', borderRadius: '4px' }}>
                                  Veg
                                </span>
                              )}
                              {dish.isSpicy && (
                                <span style={{ fontSize: '0.7rem', padding: '2px 6px', background: 'var(--danger-light)', color: 'var(--danger)', borderRadius: '4px' }}>
                                  Spicy
                                </span>
                              )}
                            </div>
                          </td>

                          <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: '0.4rem', alignItems: 'center' }}>
                              {permissions?.canEditMenu ? (
                                <>
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-secondary"
                                    onClick={() => handleOpenEditModal(dish)}
                                    title="Edit dish"
                                  >
                                    <i className="fa-solid fa-pen-to-square"></i>
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-ghost text-danger"
                                    onClick={() => handleDeleteDish(dish)}
                                    title="Delete dish"
                                  >
                                    <i className="fa-solid fa-trash"></i>
                                  </button>
                                </>
                              ) : (
                                <span
                                  style={{
                                    fontSize: '0.72rem',
                                    color: 'var(--text-muted)',
                                    background: 'var(--bg-subtle)',
                                    padding: '3px 8px',
                                    borderRadius: '6px',
                                    border: '1px solid var(--border-color)',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px'
                                  }}
                                  title="Role restricted to stock availability toggle"
                                >
                                  <i className="fa-solid fa-lock" style={{ fontSize: '0.65rem' }}></i> Stock Only
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
  );
}

import React from 'react';

export default function AdminCategoriesTab({
  categories,
  dishes,
  filteredCategories,
  isDishInCategory,
  categorySearchQuery,
  setCategorySearchQuery,
  setSelectedCategory,
  setActiveStation,
  handleOpenAddCategoryModal,
  handleOpenEditCategoryModal,
  handleDeleteCategory
}) {
  return (
            <div>
              {/* Category KPI Metrics Row */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '1rem',
                  marginBottom: '1.25rem'
                }}
              >
                {/* 1. Total Categories */}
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
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>ACTIVE CATEGORIES</span>
                    <span style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(245, 158, 11, 0.15)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <i className="fa-solid fa-layer-group"></i>
                    </span>
                  </div>
                  <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)', margin: '0.4rem 0 0.2rem' }}>
                    {categories.filter(c => c.id !== 'all').length} Categories
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Plus 1 system-wide master filter
                  </div>
                </div>

                {/* 2. Total Menu Items Assigned */}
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
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>ASSIGNED DISHES</span>
                    <span style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'var(--accent-light)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <i className="fa-solid fa-utensils"></i>
                    </span>
                  </div>
                  <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent)', margin: '0.4rem 0 0.2rem' }}>
                    {dishes.length} Items
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Organized across customer menu
                  </div>
                </div>

                {/* 3. Top Category */}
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
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>LARGEST SECTION</span>
                    <span style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <i className="fa-solid fa-crown"></i>
                    </span>
                  </div>
                  {(() => {
                    const nonAll = categories.filter(c => c.id !== 'all');
                    const sorted = [...nonAll].sort((a, b) => (b.count || 0) - (a.count || 0));
                    const top = sorted[0];
                    return (
                      <>
                        <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-main)', margin: '0.4rem 0 0.2rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {top ? top.name : 'N/A'}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {top ? `${top.count ?? 0} dishes listed` : 'No categories yet'}
                        </div>
                      </>
                    );
                  })()}
                </div>

                {/* 4. Cloud Sync Status */}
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
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>CLOUD SYNC</span>
                    <span style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <i className="fa-solid fa-cloud-arrow-up"></i>
                    </span>
                  </div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#10b981', margin: '0.4rem 0 0.2rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }}></span>
                    Supabase Live
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Realtime postgres sync active
                  </div>
                </div>
              </div>

              {/* Action & Filter Bar */}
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
                    placeholder="Search categories by name, slug or description..."
                    value={categorySearchQuery}
                    onChange={(e) => setCategorySearchQuery(e.target.value)}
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
                  onClick={handleOpenAddCategoryModal}
                  style={{ gap: '0.4rem' }}
                >
                  <i className="fa-solid fa-plus"></i> Add New Category
                </button>
              </div>

              {/* Categories Grid */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                  gap: '1.25rem'
                }}
              >
                {filteredCategories.map((cat) => {
                  const isAll = cat.id === 'all';
                  const catDishes = isAll ? dishes : dishes.filter(d => isDishInCategory(d, cat));

                  return (
                    <div
                      key={cat.id}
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
                        position: 'relative'
                      }}
                    >
                      {/* Top Header */}
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.85rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div
                              style={{
                                width: '46px',
                                height: '46px',
                                borderRadius: '12px',
                                background: isAll
                                  ? 'linear-gradient(135deg, var(--bg-subtle), var(--border-color))'
                                  : 'linear-gradient(135deg, rgba(245, 158, 11, 0.15), rgba(245, 158, 11, 0.25))',
                                color: isAll ? 'var(--text-main)' : 'var(--primary)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '1.3rem',
                                border: '1px solid var(--border-color)',
                                flexShrink: 0
                              }}
                            >
                              <i className={cat.icon || 'fa-solid fa-utensils'}></i>
                            </div>

                            <div>
                              <h4 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800 }}>
                                {cat.name}
                              </h4>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.15rem' }}>
                                <code style={{ fontSize: '0.72rem', color: 'var(--text-muted)', background: 'var(--bg-subtle)', padding: '1px 5px', borderRadius: '4px' }}>
                                  slug: {cat.id}
                                </code>
                                {isAll && (
                                  <span style={{ fontSize: '0.68rem', padding: '1px 6px', borderRadius: 'var(--radius-full)', background: 'var(--bg-subtle)', color: 'var(--text-muted)', fontWeight: 700 }}>
                                    SYSTEM
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Live Items Count Pill */}
                          <span
                            style={{
                              padding: '4px 10px',
                              borderRadius: 'var(--radius-full)',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              background: catDishes.length > 0 ? 'var(--accent-light)' : 'var(--bg-subtle)',
                              color: catDishes.length > 0 ? 'var(--accent-hover)' : 'var(--text-muted)',
                              border: '1px solid var(--border-color)',
                              whiteSpace: 'nowrap'
                            }}
                          >
                            {catDishes.length} {catDishes.length === 1 ? 'Dish' : 'Dishes'}
                          </span>
                        </div>

                        {/* Description */}
                        {cat.description && (
                          <p style={{ margin: '0 0 0.75rem', fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                            {cat.description}
                          </p>
                        )}

                        {/* Preview Dishes in this category */}
                        <div style={{ marginTop: '0.5rem' }}>
                          <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                            Menu Items Preview:
                          </span>
                          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginTop: '0.35rem' }}>
                            {catDishes.length > 0 ? (
                              catDishes.slice(0, 3).map((d) => (
                                <span
                                  key={d.id}
                                  style={{
                                    fontSize: '0.72rem',
                                    padding: '2px 8px',
                                    borderRadius: '6px',
                                    background: 'var(--bg-subtle)',
                                    border: '1px solid var(--border-color)',
                                    color: 'var(--text-main)',
                                    whiteSpace: 'nowrap'
                                  }}
                                >
                                  {d.name}
                                </span>
                              ))
                            ) : (
                              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                                No dishes assigned yet.
                              </span>
                            )}
                            {catDishes.length > 3 && (
                              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', alignSelf: 'center' }}>
                                +{catDishes.length - 3} more
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Footer Actions */}
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          paddingTop: '0.75rem',
                          borderTop: '1px solid var(--border-color)',
                          gap: '0.5rem'
                        }}
                      >
                        <button
                          type="button"
                          className="btn btn-sm btn-secondary"
                          onClick={() => {
                            setSelectedCategory(cat.id);
                            setActiveStation('menu');
                          }}
                          style={{ gap: '0.35rem', fontSize: '0.78rem' }}
                        >
                          <i className="fa-solid fa-eye"></i> View Dishes ({catDishes.length})
                        </button>

                        <div style={{ display: 'flex', gap: '0.35rem' }}>
                          <button
                            type="button"
                            className="btn btn-sm btn-secondary"
                            onClick={() => handleOpenEditCategoryModal(cat)}
                            title="Edit Category Details & Icon"
                          >
                            <i className="fa-solid fa-pen-to-square"></i>
                          </button>

                          <button
                            type="button"
                            className="btn btn-sm btn-ghost text-danger"
                            onClick={() => handleDeleteCategory(cat)}
                            disabled={isAll}
                            title={isAll ? 'System category cannot be deleted' : 'Delete category'}
                            style={{
                              opacity: isAll ? 0.3 : 1,
                              cursor: isAll ? 'not-allowed' : 'pointer'
                            }}
                          >
                            <i className="fa-solid fa-trash"></i>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {filteredCategories.length === 0 && (
                <div
                  style={{
                    textAlign: 'center',
                    padding: '3rem 1rem',
                    background: 'var(--bg-surface)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-color)',
                    marginTop: '1rem'
                  }}
                >
                  <i className="fa-solid fa-layer-group" style={{ fontSize: '2.5rem', color: 'var(--text-muted)', marginBottom: '0.75rem', display: 'block' }}></i>
                  <h4 style={{ margin: '0 0 0.5rem' }}>No Categories Found</h4>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    No categories match your search term "{categorySearchQuery}".
                  </p>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setCategorySearchQuery('')}
                    style={{ marginTop: '1rem' }}
                  >
                    Clear Filter
                  </button>
                </div>
              )}
            </div>
  );
}

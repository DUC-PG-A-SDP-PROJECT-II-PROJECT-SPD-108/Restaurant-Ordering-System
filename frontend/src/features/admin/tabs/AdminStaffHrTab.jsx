import React from 'react';

export default function AdminStaffHrTab({
  permissions,
  staffList,
  user,
  staffSearchQuery,
  setStaffSearchQuery,
  staffRoleFilter,
  setStaffRoleFilter,
  staffDutyFilter,
  setStaffDutyFilter,
  setEditingStaff,
  setIsStaffModalOpen,
  handleToggleDuty,
  handleDeleteStaff
}) {
            const filteredStaff = staffList.filter((s) => {
              const matchesSearch =
                !staffSearchQuery.trim() ||
                s.name.toLowerCase().includes(staffSearchQuery.toLowerCase()) ||
                s.username.toLowerCase().includes(staffSearchQuery.toLowerCase()) ||
                (s.phone && s.phone.includes(staffSearchQuery)) ||
                (s.department && s.department.toLowerCase().includes(staffSearchQuery.toLowerCase()));

              const matchesRole = staffRoleFilter === 'all' || s.role === staffRoleFilter;
              const matchesDuty = staffDutyFilter === 'all' || s.dutyStatus === staffDutyFilter;

              return matchesSearch && matchesRole && matchesDuty;
            });

            const onDutyCount = staffList.filter((s) => s.dutyStatus === 'on_duty').length;
            const kitchenCount = staffList.filter((s) => s.role === 'kitchen').length;
            const floorCount = staffList.filter((s) => s.role === 'staff').length;

            const roleBadges = {
              admin: { bg: 'rgba(245, 158, 11, 0.15)', color: '#d97706', label: 'ADMINISTRATOR', icon: 'fa-solid fa-crown' },
              manager: { bg: 'rgba(59, 130, 246, 0.15)', color: '#2563eb', label: 'MANAGER', icon: 'fa-solid fa-user-tie' },
              staff: { bg: 'rgba(16, 185, 129, 0.15)', color: '#059669', label: 'FLOOR SERVICE', icon: 'fa-solid fa-bell-concierge' },
              kitchen: { bg: 'rgba(239, 68, 68, 0.15)', color: '#dc2626', label: 'KITCHEN CHEF', icon: 'fa-solid fa-kitchen-set' }
            };

            return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {/* Top Metrics Row */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                    gap: '1rem'
                  }}
                >
                  <div className="card" style={{ padding: '1.25rem', border: '1px solid var(--border-color)', background: 'var(--bg-surface)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>TOTAL EMPLOYEES</span>
                      <i className="fa-solid fa-users" style={{ color: 'var(--primary)' }}></i>
                    </div>
                    <div style={{ fontSize: '1.75rem', fontWeight: 900, marginTop: '0.5rem', color: 'var(--text-main)' }}>
                      {staffList.length} <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Members</span>
                    </div>
                  </div>

                  <div className="card" style={{ padding: '1.25rem', border: '1px solid var(--border-color)', background: 'var(--bg-surface)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>ON DUTY NOW</span>
                      <i className="fa-solid fa-clock" style={{ color: '#10b981' }}></i>
                    </div>
                    <div style={{ fontSize: '1.75rem', fontWeight: 900, marginTop: '0.5rem', color: '#10b981' }}>
                      {onDutyCount} <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Clocked In</span>
                    </div>
                  </div>

                  <div className="card" style={{ padding: '1.25rem', border: '1px solid var(--border-color)', background: 'var(--bg-surface)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>KITCHEN &amp; BAR CREW</span>
                      <i className="fa-solid fa-kitchen-set" style={{ color: '#ef4444' }}></i>
                    </div>
                    <div style={{ fontSize: '1.75rem', fontWeight: 900, marginTop: '0.5rem', color: '#ef4444' }}>
                      {kitchenCount} <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Chefs &amp; Cooks</span>
                    </div>
                  </div>

                  <div className="card" style={{ padding: '1.25rem', border: '1px solid var(--border-color)', background: 'var(--bg-surface)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>FRONT OF HOUSE</span>
                      <i className="fa-solid fa-bell-concierge" style={{ color: '#3b82f6' }}></i>
                    </div>
                    <div style={{ fontSize: '1.75rem', fontWeight: 900, marginTop: '0.5rem', color: '#3b82f6' }}>
                      {floorCount} <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Servers &amp; Cashiers</span>
                    </div>
                  </div>
                </div>

                {/* Filter & Action Toolbar */}
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '0.75rem',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: 'var(--bg-surface)',
                    padding: '1rem 1.25rem',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-color)'
                  }}
                >
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', flex: 1, minWidth: '280px' }}>
                    <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
                      <i
                        className="fa-solid fa-magnifying-glass"
                        style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '0.85rem' }}
                      ></i>
                      <input
                        type="text"
                        value={staffSearchQuery}
                        onChange={(e) => setStaffSearchQuery(e.target.value)}
                        placeholder="Search employee name, username, phone..."
                        style={{ width: '100%', paddingLeft: '34px', fontSize: '0.85rem' }}
                      />
                    </div>

                    <select
                      value={staffRoleFilter}
                      onChange={(e) => setStaffRoleFilter(e.target.value)}
                      style={{ fontSize: '0.85rem', minWidth: '140px' }}
                    >
                      <option value="all">All Roles</option>
                      <option value="admin">Admin</option>
                      <option value="manager">Manager</option>
                      <option value="staff">Floor Staff</option>
                      <option value="kitchen">Kitchen Chef</option>
                    </select>

                    <select
                      value={staffDutyFilter}
                      onChange={(e) => setStaffDutyFilter(e.target.value)}
                      style={{ fontSize: '0.85rem', minWidth: '140px' }}
                    >
                      <option value="all">All Duty Statuses</option>
                      <option value="on_duty">🟢 On Duty</option>
                      <option value="off_duty">⚪ Off Duty</option>
                      <option value="on_break">🟡 On Break</option>
                    </select>
                  </div>

                  {permissions?.canManageStaff && (
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => {
                        setEditingStaff(null);
                        setIsStaffModalOpen(true);
                      }}
                      style={{ gap: '0.5rem' }}
                    >
                      <i className="fa-solid fa-user-plus"></i> Add Staff Member
                    </button>
                  )}
                </div>

                {/* Staff Roster Table */}
                <div
                  style={{
                    background: 'var(--bg-surface)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-color)',
                    overflow: 'hidden'
                  }}
                >
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '820px' }}>
                      <thead>
                        <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)', fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                          <th style={{ padding: '0.85rem 1.25rem' }}>Employee</th>
                          <th style={{ padding: '0.85rem 1rem' }}>Role &amp; Permissions</th>
                          <th style={{ padding: '0.85rem 1rem' }}>Department &amp; Shift</th>
                          <th style={{ padding: '0.85rem 1rem' }}>Contact Info</th>
                          <th style={{ padding: '0.85rem 1rem' }}>Hourly Rate</th>
                          <th style={{ padding: '0.85rem 1rem' }}>Duty Status</th>
                          <th style={{ padding: '0.85rem 1.25rem', textAlign: 'right' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredStaff.length === 0 ? (
                          <tr>
                            <td colSpan={7} style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                              <i className="fa-solid fa-user-slash" style={{ fontSize: '2rem', marginBottom: '0.75rem', display: 'block', opacity: 0.5 }}></i>
                              <strong>No staff members match the selected criteria.</strong>
                            </td>
                          </tr>
                        ) : (
                          filteredStaff.map((staff) => {
                            const badge = roleBadges[staff.role] || roleBadges.staff;
                            const isOnDuty = staff.dutyStatus === 'on_duty';
                            const isOnBreak = staff.dutyStatus === 'on_break';

                            return (
                              <tr
                                key={staff.id}
                                style={{
                                  borderBottom: '1px solid var(--border-color)',
                                  transition: 'background 0.15s ease'
                                }}
                              >
                                <td style={{ padding: '0.9rem 1.25rem' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <div
                                      style={{
                                        width: '38px',
                                        height: '38px',
                                        borderRadius: '50%',
                                        background: badge.bg,
                                        color: badge.color,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontWeight: 800,
                                        fontSize: '0.9rem'
                                      }}
                                    >
                                      {staff.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                      <div style={{ fontWeight: 800, color: 'var(--text-main)', fontSize: '0.9rem' }}>
                                        {staff.name}
                                      </div>
                                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                                        @{staff.username}
                                      </div>
                                    </div>
                                  </div>
                                </td>

                                <td style={{ padding: '0.9rem 1rem' }}>
                                  <span
                                    style={{
                                      fontSize: '0.72rem',
                                      fontWeight: 800,
                                      padding: '3px 8px',
                                      borderRadius: '999px',
                                      background: badge.bg,
                                      color: badge.color,
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '0.35rem'
                                    }}
                                  >
                                    <i className={badge.icon}></i> {badge.label}
                                  </span>
                                </td>

                                <td style={{ padding: '0.9rem 1rem' }}>
                                  <div style={{ fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-main)' }}>
                                    {staff.department || 'Operations'}
                                  </div>
                                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                                    {staff.shift || 'Flexible'}
                                  </div>
                                </td>

                                <td style={{ padding: '0.9rem 1rem' }}>
                                  <div style={{ fontSize: '0.8rem', color: 'var(--text-main)' }}>
                                    <i className="fa-solid fa-phone" style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginRight: '5px' }}></i>
                                    {staff.phone || 'N/A'}
                                  </div>
                                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                                    <i className="fa-regular fa-envelope" style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginRight: '5px' }}></i>
                                    {staff.email || 'N/A'}
                                  </div>
                                </td>

                                <td style={{ padding: '0.9rem 1rem', fontWeight: 700, fontSize: '0.85rem', color: 'var(--primary)' }}>
                                  ${Number(staff.hourlyRate || 0).toFixed(2)}/hr
                                </td>

                                <td style={{ padding: '0.9rem 1rem' }}>
                                  <button
                                    type="button"
                                    onClick={() => handleToggleDuty(staff)}
                                    title="Click to toggle Clock In / Clock Out"
                                    style={{
                                      background: isOnDuty ? 'rgba(16, 185, 129, 0.15)' : isOnBreak ? 'rgba(245, 158, 11, 0.15)' : 'var(--bg-subtle)',
                                      color: isOnDuty ? '#059669' : isOnBreak ? '#d97706' : 'var(--text-muted)',
                                      border: '1px solid currentColor',
                                      borderRadius: '999px',
                                      padding: '3px 10px',
                                      fontSize: '0.72rem',
                                      fontWeight: 800,
                                      cursor: 'pointer',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '0.35rem'
                                    }}
                                  >
                                    <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'currentColor' }}></span>
                                    {isOnDuty ? 'ON DUTY' : isOnBreak ? 'ON BREAK' : 'OFF DUTY'}
                                  </button>
                                </td>

                                <td style={{ padding: '0.9rem 1.25rem', textAlign: 'right' }}>
                                  <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                                    <button
                                      type="button"
                                      className="btn btn-sm btn-secondary"
                                      onClick={() => {
                                        setEditingStaff(staff);
                                        setIsStaffModalOpen(true);
                                      }}
                                      title="Edit Profile & Schedule"
                                      style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                                    >
                                      <i className="fa-solid fa-pen"></i> Edit
                                    </button>
                                    {permissions?.canManageStaff && staff.username !== 'admin' && (
                                      <button
                                        type="button"
                                        className="btn btn-sm btn-ghost"
                                        onClick={() => handleDeleteStaff(staff)}
                                        title="Remove Staff"
                                        style={{ padding: '4px 8px', fontSize: '0.75rem', color: 'var(--danger)' }}
                                      >
                                        <i className="fa-solid fa-trash-can"></i>
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            );
}

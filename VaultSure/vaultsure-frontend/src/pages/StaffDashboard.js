import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
import Sidebar from '../components/Sidebar';

const StatusBadge = ({ status }) => {
  const map = {
    verified: { cls: 'badge-verified', icon: 'bi-check-circle-fill', label: 'Verified' },
    pending:  { cls: 'badge-pending',  icon: 'bi-clock-fill',        label: 'Pending' },
    review:   { cls: 'badge-review',   icon: 'bi-eye-fill',          label: 'In Review' },
    rejected: { cls: 'badge-rejected', icon: 'bi-x-circle-fill',     label: 'Rejected' },
  };
  const s = map[status] || map.pending;
  return <span className={"status-badge " + s.cls}><i className={"bi " + s.icon} /> {s.label}</span>;
};

// ─── OVERVIEW TAB ─────────────────────────────────────────────────────────────
function OverviewTab({ stats, byCategory, recentActivity, setActiveTab }) {
  if (!stats) return <div className="text-center p-5"><div className="spinner-border" style={{ color: 'var(--vs-blue)' }} /></div>;

  return (
    <div>
      <div className="row g-3 mb-4">
        {[
          { label: 'Pending Review',  value: stats.pending  || 0, icon: 'bi-inbox',        bg: '#fff3cd', color: '#856404' },
          { label: 'In Review',       value: stats.in_review|| 0, icon: 'bi-eye',          bg: '#dbeafe', color: '#1d4ed8' },
          { label: 'Verified',        value: stats.verified || 0, icon: 'bi-shield-check', bg: '#d1fae5', color: '#065f46' },
          { label: 'Rejected',        value: stats.rejected || 0, icon: 'bi-x-circle',     bg: '#fee2e2', color: '#991b1b' },
        ].map((s, i) => (
          <div className={"col-6 col-lg-3 fade-in-delay-" + i} key={i}>
            <div className="stat-card">
              <div className="stat-icon" style={{ background: s.bg, color: s.color }}><i className={"bi " + s.icon} /></div>
              <div><div className="stat-value">{s.value}</div><div className="stat-label">{s.label}</div></div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-3">
        <div className="col-lg-7">
          <div className="vs-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h6 style={{ fontWeight: 700, margin: 0 }}>Recent Activity</h6>
              <button className="vs-btn-outline" style={{ padding: '0.35rem 0.9rem', fontSize: '0.8rem' }} onClick={() => setActiveTab('review')}>View Queue</button>
            </div>
            {recentActivity.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--vs-muted)', fontSize: '0.85rem' }}>No recent activity</div>
            ) : recentActivity.slice(0, 5).map((a, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0.75rem 0', borderBottom: '1px solid var(--vs-border)' }}>
                <div style={{ width: 36, height: 36, borderRadius: 9, background: a.action === 'verified' ? '#d1fae5' : a.action === 'rejected' ? '#fee2e2' : '#dbeafe', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <i className={"bi " + (a.action === 'verified' ? 'bi-check-circle' : a.action === 'rejected' ? 'bi-x-circle' : 'bi-arrow-up-circle')}
                    style={{ color: a.action === 'verified' ? '#065f46' : a.action === 'rejected' ? '#991b1b' : '#1e40af' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{a.doc_name} <span style={{ color: 'var(--vs-muted)', fontWeight: 400 }}>by {a.customer}</span></div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--vs-muted)' }}>{a.reviewer} · {a.reviewed_at?.slice(0,10)}</div>
                </div>
                <StatusBadge status={a.action} />
              </div>
            ))}
          </div>
        </div>

        <div className="col-lg-5">
          <div className="vs-card mb-3">
            <h6 style={{ fontWeight: 700, marginBottom: '1rem' }}>Documents by Type</h6>
            {byCategory.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--vs-muted)', fontSize: '0.85rem', padding: '1rem' }}>No data yet</div>
            ) : byCategory.map(cat => {
              const total = byCategory.reduce((s, c) => s + c.count, 0);
              const pct   = total ? Math.round((cat.count / total) * 100) : 0;
              return (
                <div key={cat.category} style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: '0.83rem', fontWeight: 600 }}>{cat.category}</span>
                    <span style={{ fontSize: '0.78rem', color: 'var(--vs-muted)' }}>{cat.count}</span>
                  </div>
                  <div style={{ background: 'var(--vs-border)', borderRadius: 20, height: 6 }}>
                    <div style={{ width: pct + '%', height: '100%', background: 'var(--vs-blue)', borderRadius: 20 }} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="vs-card" style={{ background: 'var(--vs-navy)', border: 'none' }}>
            <div style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>Total Users</div>
            <div style={{ color: 'white', fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 700 }}>{stats.customers || 0}</div>
            <div style={{ color: 'var(--vs-accent)', fontSize: '0.85rem' }}>Registered Customers</div>
            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.78rem', marginTop: 4 }}>{stats.staff || 0} staff members</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── REVIEW TAB ───────────────────────────────────────────────────────────────
function ReviewTab({ onRefreshStats }) {
  const [docs, setDocs]           = useState([]);
  const [filter, setFilter]       = useState('pending');
  const [loading, setLoading]     = useState(true);
  const [selected, setSelected]   = useState(null);
  const [remark, setRemark]       = useState('');
  const [actionLoading, setActionLoading] = useState(null);
  const [toast, setToast]         = useState('');

  const fetchDocs = useCallback(async () => {
    setLoading(true);
    const params = filter !== 'all' ? `status=${filter}` : '';
    const res    = await api.getStaffDocuments(params);
    const data   = await res.json();
    if (data.success) setDocs(data.documents);
    setLoading(false);
  }, [filter]);

  useEffect(() => { fetchDocs(); }, [fetchDocs]);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const handleAction = async (action) => {
    setActionLoading(action);
    const res  = await api.reviewDocument(selected.id, { action, remarks: remark });
    const data = await res.json();
    if (data.success) {
      showToast(`Document ${action} successfully`);
      setSelected(null); setRemark('');
      fetchDocs();
      onRefreshStats();
    }
    setActionLoading(null);
  };

  const pendingCount = docs.filter(d => d.status === 'pending').length;

  return (
    <div>
      {toast && <div className="vs-alert vs-alert-success mb-3 fade-in"><i className="bi bi-check-circle" /> {toast}</div>}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: 12 }}>
        <h5 style={{ fontFamily: 'var(--font-display)', margin: 0 }}>Document Review Queue</h5>
        <div className="tab-pills">
          {['pending','review','verified','rejected','all'].map(f => (
            <button key={f} className={"tab-pill " + (filter === f ? 'active' : '')} onClick={() => setFilter(f)}>
              {f === 'all' ? 'All' : f === 'review' ? 'In Review' : f.charAt(0).toUpperCase() + f.slice(1)}
              {f === 'pending' && pendingCount > 0 && (
                <span style={{ marginLeft: 5, background: 'var(--vs-accent)', color: 'var(--vs-navy)', borderRadius: 20, padding: '0px 6px', fontSize: '0.68rem', fontWeight: 700 }}>{pendingCount}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center p-5"><div className="spinner-border" style={{ color: 'var(--vs-blue)' }} /></div>
      ) : (
        <div className="vs-card" style={{ padding: 0, overflow: 'hidden' }}>
          <table className="vs-table">
            <thead><tr><th>Customer</th><th>Document</th><th>Type</th><th>Uploaded</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {docs.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--vs-muted)' }}>No documents found</td></tr>
              ) : docs.map(doc => (
                <tr key={doc.id}>
                  <td>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{doc.customer_name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--vs-muted)' }}>{doc.customer_email}</div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <i className="bi bi-file-earmark-pdf" style={{ color: '#c0392b' }} />
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{doc.doc_name}</div>
                        <div style={{ fontSize: '0.73rem', color: 'var(--vs-muted)' }}>{doc.file_size ? (doc.file_size/1048576).toFixed(1)+' MB' : ''}</div>
                      </div>
                    </div>
                  </td>
                  <td><span style={{ background: 'var(--vs-light)', padding: '3px 10px', borderRadius: 20, fontSize: '0.78rem', fontWeight: 600 }}>{doc.category}</span></td>
                  <td style={{ color: 'var(--vs-muted)', fontSize: '0.85rem' }}>{doc.uploaded_at?.slice(0,10)}</td>
                  <td><StatusBadge status={doc.status} /></td>
                  <td>
                    {(doc.status === 'pending' || doc.status === 'review') ? (
                      <button className="vs-btn-outline" style={{ padding: '0.3rem 0.9rem', fontSize: '0.78rem' }}
                        onClick={() => { setSelected(doc); setRemark(doc.latest_remark || ''); }}>
                        <i className="bi bi-eye me-1" />Review
                      </button>
                    ) : <span style={{ fontSize: '0.8rem', color: 'var(--vs-muted)' }}>—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Review Modal */}
      {selected && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(10,22,40,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div className="vs-card fade-in" style={{ width: '100%', maxWidth: 500 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h6 style={{ fontWeight: 700, margin: 0 }}>Review Document</h6>
              <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer', color: 'var(--vs-muted)' }}>
                <i className="bi bi-x-lg" />
              </button>
            </div>

            <div style={{ background: 'var(--vs-light)', borderRadius: 10, padding: '1rem', marginBottom: '1rem' }}>
              {[['Customer', selected.customer_name], ['Email', selected.customer_email], ['Document', selected.doc_name], ['Type', selected.category], ['File', selected.original_name], ['Uploaded', selected.uploaded_at?.slice(0,10)]].map(([k,v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--vs-muted)', fontWeight: 500 }}>{k}</span>
                  <span style={{ fontWeight: 600 }}>{v}</span>
                </div>
              ))}
            </div>

            <div className="mb-4">
              <label style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 6, display: 'block' }}>Remarks / Notes</label>
              <textarea className="vs-input" rows={3} placeholder="Add verification notes..."
                value={remark} onChange={e => setRemark(e.target.value)} style={{ resize: 'none' }} />
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => handleAction('rejected')} disabled={!!actionLoading}
                style={{ flex: 1, padding: '0.65rem', border: '1.5px solid #f87171', borderRadius: 10, background: 'white', color: '#991b1b', fontWeight: 600, cursor: 'pointer', fontSize: '0.88rem' }}>
                {actionLoading === 'rejected' ? <span className="spinner-border spinner-border-sm" /> : <><i className="bi bi-x-circle me-1" />Reject</>}
              </button>
              <button onClick={() => handleAction('review')} disabled={!!actionLoading}
                style={{ flex: 1, padding: '0.65rem', border: '1.5px solid #60a5fa', borderRadius: 10, background: 'white', color: '#1e40af', fontWeight: 600, cursor: 'pointer', fontSize: '0.88rem' }}>
                {actionLoading === 'review' ? <span className="spinner-border spinner-border-sm" /> : <><i className="bi bi-arrow-up-circle me-1" />Escalate</>}
              </button>
              <button onClick={() => handleAction('verified')} disabled={!!actionLoading}
                style={{ flex: 1, padding: '0.65rem', border: 'none', borderRadius: 10, background: 'linear-gradient(135deg, var(--vs-blue), var(--vs-navy))', color: 'white', fontWeight: 600, cursor: 'pointer', fontSize: '0.88rem' }}>
                {actionLoading === 'verified' ? <span className="spinner-border spinner-border-sm" /> : <><i className="bi bi-check-circle me-1" />Verify</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── CUSTOMERS TAB ────────────────────────────────────────────────────────────
function CustomersTab() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    api.getCustomers().then(r => r.json()).then(d => {
      if (d.success) setCustomers(d.customers);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="text-center p-5"><div className="spinner-border" style={{ color: 'var(--vs-blue)' }} /></div>;

  return (
    <div>
      <h5 style={{ fontFamily: 'var(--font-display)', marginBottom: '1.25rem' }}>Customer Overview</h5>
      {customers.length === 0 ? (
        <div className="vs-card" style={{ textAlign: 'center', padding: '3rem' }}>
          <i className="bi bi-people" style={{ fontSize: '2.5rem', color: 'var(--vs-muted)', display: 'block', marginBottom: 12 }} />
          <h6>No customers yet</h6>
          <p style={{ color: 'var(--vs-muted)', fontSize: '0.88rem' }}>Customers will appear here once they register.</p>
        </div>
      ) : (
        <div className="vs-card" style={{ padding: 0, overflow: 'hidden' }}>
          <table className="vs-table">
            <thead><tr><th>Customer</th><th>Email</th><th>Total Docs</th><th>Verified</th><th>Pending</th><th>Rejected</th><th>Progress</th></tr></thead>
            <tbody>
              {customers.map(c => {
                const pct = c.total_docs ? Math.round((c.verified_docs / c.total_docs) * 100) : 0;
                return (
                  <tr key={c.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--vs-blue)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem', flexShrink: 0 }}>{c.name?.charAt(0)}</div>
                        <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>{c.name}</span>
                      </div>
                    </td>
                    <td style={{ color: 'var(--vs-muted)', fontSize: '0.85rem' }}>{c.email}</td>
                    <td style={{ fontWeight: 600 }}>{c.total_docs || 0}</td>
                    <td><span style={{ color: '#065f46', fontWeight: 600 }}>{c.verified_docs || 0}</span></td>
                    <td><span style={{ color: '#856404', fontWeight: 600 }}>{c.pending_docs || 0}</span></td>
                    <td><span style={{ color: '#991b1b', fontWeight: 600 }}>{c.rejected_docs || 0}</span></td>
                    <td style={{ minWidth: 120 }}>
                      <div style={{ background: 'var(--vs-border)', borderRadius: 20, height: 6 }}>
                        <div style={{ width: pct + '%', height: '100%', background: '#34d399', borderRadius: 20 }} />
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--vs-muted)', marginTop: 2 }}>{pct}% verified</div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── SIDEBAR NAV ──────────────────────────────────────────────────────────────
const STAFF_NAV = [
  { label: 'Main', items: [
    { id: 'overview',  icon: 'bi-grid-1x2',       label: 'Overview' },
    { id: 'review',    icon: 'bi-clipboard-check', label: 'Document Review' },
    { id: 'customers', icon: 'bi-people',           label: 'Customers' },
  ]},
  { label: 'Account', items: [
    { id: 'profile', icon: 'bi-person-circle', label: 'My Profile' },
  ]},
];

// ─── MAIN STAFF DASHBOARD ─────────────────────────────────────────────────────
export default function StaffDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab]     = useState('overview');
  const [stats, setStats]             = useState(null);
  const [byCategory, setByCategory]   = useState([]);
  const [recentActivity, setRecent]   = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);

  const fetchStats = useCallback(async () => {
    setLoadingStats(true);
    try {
      const res  = await api.getStaffDashboard();
      const data = await res.json();
      if (data.success) {
        setStats(data.stats);
        setByCategory(data.byCategory);
        setRecent(data.recentActivity);
      }
    } catch (e) { console.error(e); }
    setLoadingStats(false);
  }, []);

  useEffect(() => { fetchStats(); }, [fetchStats]);

  const greet    = new Date().getHours();
  const greeting = greet < 12 ? 'Good morning' : greet < 17 ? 'Good afternoon' : 'Good evening';

  if (loadingStats && activeTab === 'overview') return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
      <div className="text-center">
        <div className="spinner-border" style={{ color: 'var(--vs-blue)' }} />
        <p className="mt-3 text-muted small">Loading dashboard...</p>
      </div>
    </div>
  );

  return (
    <div className="dashboard-layout">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} navItems={STAFF_NAV} />
      <div className="main-content">
        <div className="topbar">
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{greeting}, {user?.name?.split(' ')[0]} 👋</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--vs-muted)' }}>
              {stats?.pending > 0 ? `${stats.pending} document${stats.pending > 1 ? 's' : ''} pending review` : 'All documents reviewed'}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {stats?.pending > 0 && (
              <div style={{ background: '#fff3cd', color: '#856404', border: '1px solid #ffc107', borderRadius: 20, padding: '4px 12px', fontSize: '0.78rem', fontWeight: 600 }}>
                <i className="bi bi-clock me-1" />{stats.pending} Pending
              </div>
            )}
            <button onClick={fetchStats} title="Refresh" style={{ background: 'var(--vs-light)', border: '1px solid var(--vs-border)', width: 38, height: 38, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              <i className="bi bi-arrow-clockwise" style={{ fontSize: '1rem', color: 'var(--vs-navy)' }} />
            </button>
            <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'var(--vs-blue)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.9rem' }}>
              {user?.name?.charAt(0)}
            </div>
          </div>
        </div>

        <div className="page-content">
          {activeTab === 'overview'  && <OverviewTab stats={stats} byCategory={byCategory} recentActivity={recentActivity} setActiveTab={setActiveTab} />}
          {activeTab === 'review'    && <ReviewTab onRefreshStats={fetchStats} />}
          {activeTab === 'customers' && <CustomersTab />}
          {activeTab === 'profile'   && (
            <div className="vs-card" style={{ maxWidth: 520 }}>
              <h5 style={{ fontFamily: 'var(--font-display)', marginBottom: '1.5rem' }}>Staff Profile</h5>
              {[['Full Name', user?.name], ['Email', user?.email], ['Role', 'Bank Staff – Document Verifier'], ['Branch', 'Main Branch']].map(([label, value]) => (
                <div key={label} style={{ marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid var(--vs-border)' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--vs-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</div>
                  <div style={{ fontWeight: 500, marginTop: 4 }}>{value}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

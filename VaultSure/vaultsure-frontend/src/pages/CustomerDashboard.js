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
function OverviewTab({ docs, setActiveTab }) {
  const counts = {
    total:    docs.length,
    verified: docs.filter(d => d.status === 'verified').length,
    pending:  docs.filter(d => d.status === 'pending' || d.status === 'review').length,
    rejected: docs.filter(d => d.status === 'rejected').length,
  };

  return (
    <div>
      <div className="row g-3 mb-4">
        {[
          { label: 'Total Documents', value: counts.total,    icon: 'bi-folder2-open', bg: '#dbeafe', color: '#1d4ed8' },
          { label: 'Verified',        value: counts.verified, icon: 'bi-shield-check', bg: '#d1fae5', color: '#065f46' },
          { label: 'Awaiting Review', value: counts.pending,  icon: 'bi-hourglass',    bg: '#fff3cd', color: '#856404' },
          { label: 'Rejected',        value: counts.rejected, icon: 'bi-x-circle',     bg: '#fee2e2', color: '#991b1b' },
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
              <h6 style={{ fontWeight: 700, margin: 0 }}>Recent Documents</h6>
              <button className="vs-btn-outline" style={{ padding: '0.35rem 0.9rem', fontSize: '0.8rem' }} onClick={() => setActiveTab('documents')}>View All</button>
            </div>
            {docs.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--vs-muted)' }}>
                <i className="bi bi-folder2-open" style={{ fontSize: '2rem', display: 'block', marginBottom: 8 }} />
                No documents uploaded yet
              </div>
            ) : docs.slice(0, 4).map(doc => (
              <div key={doc.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0.75rem 0', borderBottom: '1px solid var(--vs-border)' }}>
                <div style={{ width: 38, height: 38, background: 'var(--vs-light)', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <i className="bi bi-file-earmark-pdf" style={{ color: '#c0392b', fontSize: '1.1rem' }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.88rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{doc.doc_name}</div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--vs-muted)' }}>{doc.category} · {doc.uploaded_at?.slice(0,10)}</div>
                </div>
                <StatusBadge status={doc.status} />
              </div>
            ))}
          </div>
        </div>

        <div className="col-lg-5">
          <div className="vs-card">
            <h6 style={{ fontWeight: 700, marginBottom: '1rem' }}>Document Summary</h6>
            {counts.total === 0 ? (
              <div style={{ textAlign: 'center', padding: '1rem', color: 'var(--vs-muted)', fontSize: '0.85rem' }}>
                Upload your first document to get started
              </div>
            ) : (
              ['verified','pending','review','rejected'].map(status => {
                const count = docs.filter(d => d.status === status).length;
                if (count === 0) return null;
                const pct = Math.round((count / docs.length) * 100);
                const colors = { verified: '#34d399', pending: '#fbbf24', review: '#60a5fa', rejected: '#f87171' };
                return (
                  <div key={status} style={{ marginBottom: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ fontSize: '0.83rem', fontWeight: 600, textTransform: 'capitalize' }}>{status === 'review' ? 'In Review' : status}</span>
                      <span style={{ fontSize: '0.78rem', color: 'var(--vs-muted)' }}>{count}</span>
                    </div>
                    <div style={{ background: 'var(--vs-border)', borderRadius: 20, height: 6 }}>
                      <div style={{ width: pct + '%', height: '100%', background: colors[status], borderRadius: 20 }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── DOCUMENTS TAB ─────────────────────────────────────────────────────────────
function DocumentsTab({ docs, setDocs, categories }) {
  const [filter, setFilter]       = useState('all');
  const [dragOver, setDragOver]   = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState('');
  const [uploadErr, setUploadErr] = useState('');
  const [docType, setDocType]     = useState('');
  const [docName, setDocName]     = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (categories.length > 0 && !docType) setDocType(categories[0].id.toString());
  }, [categories, docType]);

  const filtered = filter === 'all' ? docs : docs.filter(d => d.status === filter);

  const handleUpload = async () => {
    if (!docName || !selectedFile || !docType) return;
    setUploading(true);
    setUploadErr('');
    try {
      const form = new FormData();
      form.append('file', selectedFile);
      form.append('doc_name', docName);
      form.append('category_id', docType);
      const res  = await api.uploadDocument(form);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setDocs(prev => [data.document, ...prev]);
      setShowModal(false);
      setDocName(''); setSelectedFile(null);
      setUploadMsg('Document uploaded successfully!');
      setTimeout(() => setUploadMsg(''), 4000);
    } catch (e) {
      setUploadErr(e.message || 'Upload failed');
    }
    setUploading(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this document?')) return;
    const res = await api.deleteDocument(id);
    if (res.ok) setDocs(prev => prev.filter(d => d.id !== id));
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: 12 }}>
        <h5 style={{ fontFamily: 'var(--font-display)', margin: 0 }}>My Documents</h5>
        <button className="vs-btn-primary" style={{ width: 'auto', display: 'flex', alignItems: 'center', gap: 6 }} onClick={() => setShowModal(true)}>
          <i className="bi bi-upload" /> Upload Document
        </button>
      </div>

      {uploadMsg && <div className="vs-alert vs-alert-success mb-3"><i className="bi bi-check-circle" /> {uploadMsg}</div>}

      <div className="tab-pills mb-3">
        {['all','pending','review','verified','rejected'].map(f => (
          <button key={f} className={"tab-pill " + (filter === f ? 'active' : '')} onClick={() => setFilter(f)}>
            {f === 'all' ? 'All' : f === 'review' ? 'In Review' : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div className="vs-card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="vs-table">
          <thead>
            <tr><th>Document</th><th>Type</th><th>Size</th><th>Uploaded</th><th>Status</th><th>Remarks</th><th></th></tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: 'var(--vs-muted)' }}>No documents found</td></tr>
            ) : filtered.map(doc => (
              <tr key={doc.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <i className="bi bi-file-earmark-pdf" style={{ color: '#c0392b', fontSize: '1.2rem' }} />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{doc.doc_name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--vs-muted)' }}>{doc.original_name}</div>
                    </div>
                  </div>
                </td>
                <td><span style={{ background: 'var(--vs-light)', padding: '3px 10px', borderRadius: 20, fontSize: '0.78rem', fontWeight: 600 }}>{doc.category}</span></td>
                <td style={{ color: 'var(--vs-muted)', fontSize: '0.85rem' }}>{doc.file_size ? (doc.file_size / 1048576).toFixed(2) + ' MB' : '—'}</td>
                <td style={{ color: 'var(--vs-muted)', fontSize: '0.85rem' }}>{doc.uploaded_at?.slice(0,10)}</td>
                <td><StatusBadge status={doc.status} /></td>
                <td style={{ fontSize: '0.82rem', color: 'var(--vs-muted)', maxWidth: 160 }}>{doc.latest_remark || '—'}</td>
                <td>
                  {doc.status === 'pending' && (
                    <button onClick={() => handleDelete(doc.id)}
                      style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', fontSize: '1rem' }}>
                      <i className="bi bi-trash" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Upload Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(10,22,40,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div className="vs-card fade-in" style={{ width: '100%', maxWidth: 480 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h6 style={{ fontWeight: 700, margin: 0 }}>Upload New Document</h6>
              <button onClick={() => { setShowModal(false); setUploadErr(''); }} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer', color: 'var(--vs-muted)' }}>
                <i className="bi bi-x-lg" />
              </button>
            </div>
            {uploadErr && <div className="vs-alert vs-alert-danger mb-3"><i className="bi bi-exclamation-circle" /> {uploadErr}</div>}
            <div className="mb-3">
              <label style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 6, display: 'block' }}>Document Name</label>
              <input className="vs-input" placeholder="e.g. Salary Slip March 2025" value={docName} onChange={e => setDocName(e.target.value)} />
            </div>
            <div className="mb-3">
              <label style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 6, display: 'block' }}>Document Type</label>
              <select className="vs-input" value={docType} onChange={e => setDocType(e.target.value)}>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="mb-4">
              <label style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 6, display: 'block' }}>File</label>
              <div className={"upload-zone " + (dragOver ? 'drag-over' : '')}
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={e => { e.preventDefault(); setDragOver(false); setSelectedFile(e.dataTransfer.files[0]); }}
                onClick={() => document.getElementById('file-input').click()}>
                <input id="file-input" type="file" style={{ display: 'none' }} accept=".pdf,.jpg,.jpeg,.png"
                  onChange={e => setSelectedFile(e.target.files[0])} />
                {selectedFile ? (
                  <div>
                    <i className="bi bi-file-earmark-check" style={{ fontSize: '1.8rem', color: 'var(--vs-blue)' }} />
                    <div style={{ fontWeight: 600, marginTop: 8 }}>{selectedFile.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--vs-muted)' }}>{(selectedFile.size / 1048576).toFixed(2)} MB</div>
                  </div>
                ) : (
                  <div>
                    <i className="bi bi-cloud-upload" style={{ fontSize: '2rem', color: 'var(--vs-muted)' }} />
                    <div style={{ marginTop: 8, fontWeight: 500 }}>Drop file or click to browse</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--vs-muted)', marginTop: 4 }}>PDF, JPG, PNG up to 10MB</div>
                  </div>
                )}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="vs-btn-outline" style={{ flex: 1 }} onClick={() => { setShowModal(false); setUploadErr(''); }}>Cancel</button>
              <button className="vs-btn-primary" style={{ flex: 1 }} onClick={handleUpload} disabled={uploading || !docName || !selectedFile || !docType}>
                {uploading ? <><span className="spinner-border spinner-border-sm me-2" />Uploading...</> : 'Upload'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── STATUS TRACKER TAB ────────────────────────────────────────────────────────
function StatusTrackerTab({ docs }) {
  return (
    <div>
      <h5 style={{ fontFamily: 'var(--font-display)', marginBottom: '1.25rem' }}>Document Status Tracker</h5>
      {docs.length === 0 ? (
        <div className="vs-card" style={{ textAlign: 'center', padding: '3rem' }}>
          <i className="bi bi-activity" style={{ fontSize: '2.5rem', color: 'var(--vs-muted)', display: 'block', marginBottom: 12 }} />
          <h6>No documents to track</h6>
          <p style={{ color: 'var(--vs-muted)', fontSize: '0.88rem' }}>Upload a document to start tracking its verification status.</p>
        </div>
      ) : (
        <div className="row g-3">
          {docs.map(doc => {
            const steps = [
              { label: 'Uploaded',       done: true },
              { label: 'Under Review',   done: ['review','verified','rejected'].includes(doc.status) },
              { label: 'Staff Verified', done: ['verified','rejected'].includes(doc.status) },
              { label: doc.status === 'rejected' ? 'Rejected' : 'Approved', done: ['verified','rejected'].includes(doc.status) },
            ];
            return (
              <div className="col-12 col-lg-6" key={doc.id}>
                <div className="vs-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <i className="bi bi-file-earmark-pdf" style={{ color: '#c0392b', fontSize: '1.4rem' }} />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{doc.doc_name}</div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--vs-muted)' }}>{doc.category} · {doc.uploaded_at?.slice(0,10)}</div>
                      </div>
                    </div>
                    <StatusBadge status={doc.status} />
                  </div>
                  <div style={{ paddingLeft: 8 }}>
                    {steps.map((step, i) => (
                      <div key={i} style={{ display: 'flex', gap: 12 }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <div style={{ width: 20, height: 20, borderRadius: '50%', background: step.done ? (doc.status === 'rejected' && i === 3 ? '#fee2e2' : '#d1fae5') : 'var(--vs-border)', border: '2px solid ' + (step.done ? (doc.status === 'rejected' && i === 3 ? '#f87171' : '#34d399') : 'var(--vs-border)'), display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            {step.done && <i className={"bi " + (doc.status === 'rejected' && i === 3 ? 'bi-x' : 'bi-check')} style={{ fontSize: '0.65rem', color: doc.status === 'rejected' && i === 3 ? '#c0392b' : '#065f46' }} />}
                          </div>
                          {i < 3 && <div style={{ width: 2, height: 20, background: step.done ? '#34d399' : 'var(--vs-border)', margin: '3px 0' }} />}
                        </div>
                        <div style={{ paddingBottom: 10 }}>
                          <div style={{ fontSize: '0.83rem', fontWeight: 600, color: step.done ? 'var(--vs-navy)' : 'var(--vs-muted)' }}>{step.label}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                  {doc.latest_remark && (
                    <div style={{ marginTop: 4, padding: '0.5rem 0.75rem', background: 'var(--vs-light)', borderRadius: 8, fontSize: '0.8rem', color: 'var(--vs-muted)' }}>
                      <i className="bi bi-chat-text me-2" />{doc.latest_remark}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── SIDEBAR NAV ──────────────────────────────────────────────────────────────
const NAV = [
  { label: 'Main', items: [
    { id: 'overview',  icon: 'bi-grid-1x2',    label: 'Overview' },
    { id: 'documents', icon: 'bi-folder2-open', label: 'My Documents' },
    { id: 'tracker',   icon: 'bi-activity',     label: 'Status Tracker' },
  ]},
  { label: 'Account', items: [
    { id: 'profile', icon: 'bi-person-circle', label: 'My Profile' },
    { id: 'support', icon: 'bi-headset',        label: 'Support' },
  ]},
];

// ─── MAIN DASHBOARD ───────────────────────────────────────────────────────────
export default function CustomerDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab]   = useState('overview');
  const [docs, setDocs]             = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [docsRes, catRes] = await Promise.all([api.getMyDocuments(), api.getCategories()]);
      const docsData = await docsRes.json();
      const catData  = await catRes.json();
      if (docsData.success) setDocs(docsData.documents);
      if (catData.success)  setCategories(catData.categories);
    } catch (e) { console.error(e); }
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const greet = new Date().getHours();
  const greeting = greet < 12 ? 'Good morning' : greet < 17 ? 'Good afternoon' : 'Good evening';

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
      <div className="text-center">
        <div className="spinner-border" style={{ color: 'var(--vs-blue)' }} />
        <p className="mt-3 text-muted small">Loading your documents...</p>
      </div>
    </div>
  );

  return (
    <div className="dashboard-layout">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} navItems={NAV} />
      <div className="main-content">
        <div className="topbar">
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{greeting}, {user?.name?.split(' ')[0]} 👋</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--vs-muted)' }}>
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button onClick={fetchData} title="Refresh" style={{ background: 'var(--vs-light)', border: '1px solid var(--vs-border)', width: 38, height: 38, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              <i className="bi bi-arrow-clockwise" style={{ fontSize: '1rem', color: 'var(--vs-navy)' }} />
            </button>
            <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'var(--vs-blue)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.9rem' }}>
              {user?.name?.charAt(0)}
            </div>
          </div>
        </div>

        <div className="page-content">
          {activeTab === 'overview'  && <OverviewTab docs={docs} setActiveTab={setActiveTab} />}
          {activeTab === 'documents' && <DocumentsTab docs={docs} setDocs={setDocs} categories={categories} />}
          {activeTab === 'tracker'   && <StatusTrackerTab docs={docs} />}
          {activeTab === 'profile'   && (
            <div className="vs-card" style={{ maxWidth: 520 }}>
              <h5 style={{ fontFamily: 'var(--font-display)', marginBottom: '1.5rem' }}>My Profile</h5>
              {[['Full Name', user?.name], ['Email', user?.email], ['Account Type', 'Customer'], ['Member Since', user?.created_at?.slice(0,10) || 'N/A']].map(([label, value]) => (
                <div key={label} style={{ marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid var(--vs-border)' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--vs-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</div>
                  <div style={{ fontWeight: 500, marginTop: 4 }}>{value}</div>
                </div>
              ))}
            </div>
          )}
          {activeTab === 'support' && (
            <div className="vs-card" style={{ maxWidth: 520, textAlign: 'center', padding: '3rem' }}>
              <i className="bi bi-headset" style={{ fontSize: '3rem', color: 'var(--vs-blue)', marginBottom: '1rem', display: 'block' }} />
              <h5 style={{ fontFamily: 'var(--font-display)' }}>Need Help?</h5>
              <p style={{ color: 'var(--vs-muted)' }}>Contact our banking support team for document-related queries.</p>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--vs-blue)' }}>1800-123-4567</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--vs-muted)', marginTop: 4 }}>Mon–Sat, 9am–6pm IST</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

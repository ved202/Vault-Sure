import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Sidebar({ activeTab, setActiveTab, navItems }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="sidebar">
      <div className="sidebar-brand">
        <div className="logo-icon"><i className="bi bi-shield-lock-fill" /></div>
        <div>
          <div className="brand-name">VaultSure</div>
          <div className="sidebar-role-badge">{user?.role === 'staff' ? 'Bank Staff' : 'Customer Portal'}</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((section, si) => (
          <div key={si}>
            {section.label && <div className="nav-section-label">{section.label}</div>}
            {section.items.map((item, ii) => (
              <button key={ii} className={"nav-item " + (activeTab === item.id ? 'active' : '')}
                onClick={() => setActiveTab(item.id)}>
                <i className={"bi " + item.icon} />
                {item.label}
                {item.badge && (
                  <span style={{ marginLeft: 'auto', background: 'var(--vs-accent)', color: 'var(--vs-navy)', borderRadius: 20, padding: '1px 8px', fontSize: '0.7rem', fontWeight: 700 }}>
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0.5rem 0.75rem', marginBottom: 8 }}>
          <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--vs-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 700, color: 'var(--vs-navy)', flexShrink: 0 }}>
            {user?.name?.charAt(0)}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ color: 'white', fontSize: '0.82rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
            <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.72rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.email}</div>
          </div>
        </div>
        <button className="nav-item" onClick={handleLogout} style={{ color: '#f87171' }}>
          <i className="bi bi-box-arrow-left" />
          Sign Out
        </button>
      </div>
    </div>
  );
}

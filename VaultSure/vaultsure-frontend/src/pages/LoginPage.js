import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API = 'http://localhost:5000/api';

export default function LoginPage() {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res  = await fetch(`${API}/auth/login`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Login failed');
      } else {
        login(data.user, data.token);
        navigate(data.user.role === 'staff' ? '/staff' : '/dashboard');
      }
    } catch (err) {
      setError('Cannot connect to server. Make sure the backend is running on port 5000.');
    }
    setLoading(false);
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-panel-left">
        <div className="auth-logo">
          <div className="logo-icon"><i className="bi bi-shield-lock-fill" /></div>
          <span className="logo-text">VaultSure</span>
        </div>
        <h2 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.5rem', lineHeight: 1.2 }}>
          Secure Document<br />Management for Banking
        </h2>
        <p style={{ color: 'rgba(255,255,255,0.6)', marginBottom: '2.5rem', fontSize: '0.95rem' }}>
          Upload, verify, and manage KYC and loan documents with enterprise-grade security.
        </p>
        {[
          { icon: 'bi-file-earmark-check', title: 'KYC & Document Verification', desc: 'Upload Aadhaar, PAN, and loan files with instant status tracking.' },
          { icon: 'bi-shield-check',        title: 'End-to-End Encryption',       desc: 'All documents are encrypted at rest and in transit via AWS S3.' },
          { icon: 'bi-people',              title: 'Role-Based Access Control',   desc: 'Customers and bank staff have controlled, audited access.' },
        ].map((f, i) => (
          <div className="feature-item" key={i}>
            <div className="feature-icon"><i className={"bi " + f.icon} /></div>
            <div>
              <div style={{ color: 'white', fontWeight: 600, fontSize: '0.9rem' }}>{f.title}</div>
              <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem', marginTop: 2 }}>{f.desc}</div>
            </div>
          </div>
        ))}
        <div style={{ marginTop: 'auto', paddingTop: '2rem' }}>
          <div style={{ background: 'rgba(201,168,76,0.1)', border: '1px solid rgba(201,168,76,0.25)', borderRadius: 10, padding: '0.9rem 1rem' }}>
            <div style={{ color: 'var(--vs-accent)', fontSize: '0.75rem', fontWeight: 600, marginBottom: 6 }}>
              <i className="bi bi-info-circle me-1" /> DEMO CREDENTIALS
            </div>
            <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.8rem' }}>
              <div><strong style={{ color: 'white' }}>Customer:</strong> customer@demo.com / demo123</div>
              <div><strong style={{ color: 'white' }}>Bank Staff:</strong> staff@demo.com / demo123</div>
            </div>
          </div>
        </div>
      </div>

      <div className="auth-panel-right fade-in">
        <div style={{ marginBottom: '2rem' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', marginBottom: '0.25rem' }}>Welcome back</h3>
          <p style={{ color: 'var(--vs-muted)', fontSize: '0.9rem' }}>Sign in to your VaultSure account</p>
        </div>

        {error && (
          <div className="vs-alert vs-alert-danger mb-3">
            <i className="bi bi-exclamation-circle" /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--vs-navy)', marginBottom: 6, display: 'block' }}>Email Address</label>
            <input className="vs-input" type="email" placeholder="you@example.com"
              value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="mb-4">
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--vs-navy)', marginBottom: 6, display: 'block' }}>Password</label>
            <div style={{ position: 'relative' }}>
              <input className="vs-input" type={showPass ? 'text' : 'password'} placeholder="••••••••"
                value={password} onChange={e => setPassword(e.target.value)} required style={{ paddingRight: '2.8rem' }} />
              <button type="button" onClick={() => setShowPass(!showPass)}
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--vs-muted)', cursor: 'pointer', fontSize: '1rem' }}>
                <i className={"bi bi-eye" + (showPass ? '-slash' : '')} />
              </button>
            </div>
          </div>
          <button className="vs-btn-primary" type="submit" disabled={loading}>
            {loading ? <><span className="spinner-border spinner-border-sm me-2" />Signing in...</> : 'Sign In'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--vs-muted)' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: 'var(--vs-blue)', fontWeight: 600, textDecoration: 'none' }}>Create one</Link>
        </div>
        <div style={{ marginTop: '2.5rem', padding: '1rem', background: 'var(--vs-light)', borderRadius: 10, textAlign: 'center' }}>
          <i className="bi bi-lock-fill me-2" style={{ color: 'var(--vs-muted)' }} />
          <span style={{ fontSize: '0.78rem', color: 'var(--vs-muted)' }}>Protected by 256-bit SSL encryption</span>
        </div>
      </div>
    </div>
  );
}

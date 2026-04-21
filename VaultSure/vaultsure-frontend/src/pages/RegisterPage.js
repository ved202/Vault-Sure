import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API = 'http://localhost:5000/api';

export default function RegisterPage() {
  const [form, setForm]         = useState({ name: '', email: '', phone: '', password: '', confirm: '', role: 'customer' });
  const [showPass, setShowPass] = useState(false);
  const [error, setError]       = useState('');
  const [success, setSuccess]   = useState(false);
  const [loading, setLoading]   = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const update = (f) => setForm(p => ({ ...p, ...f }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) return setError('Passwords do not match.');
    if (form.password.length < 6)       return setError('Password must be at least 6 characters.');
    setLoading(true);
    try {
      const res  = await fetch(`${API}/auth/register`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ name: form.name, email: form.email, phone: form.phone, password: form.password, role: form.role }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Registration failed');
      } else {
        login(data.user, data.token);
        setSuccess(true);
        setTimeout(() => navigate(data.user.role === 'staff' ? '/staff' : '/dashboard'), 1500);
      }
    } catch (err) {
      setError('Cannot connect to server. Make sure the backend is running on port 5000.');
    }
    setLoading(false);
  };

  if (success) return (
    <div className="auth-wrapper" style={{ justifyContent: 'center', alignItems: 'center', background: 'var(--vs-light)' }}>
      <div className="text-center fade-in" style={{ maxWidth: 400 }}>
        <div style={{ width: 72, height: 72, background: '#d1fae5', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', fontSize: '2rem', color: '#065f46' }}>
          <i className="bi bi-check-circle-fill" />
        </div>
        <h3 style={{ fontFamily: 'var(--font-display)' }}>Account Created!</h3>
        <p style={{ color: 'var(--vs-muted)' }}>Redirecting to your dashboard...</p>
      </div>
    </div>
  );

  return (
    <div className="auth-wrapper">
      <div className="auth-panel-left">
        <div className="auth-logo">
          <div className="logo-icon"><i className="bi bi-shield-lock-fill" /></div>
          <span className="logo-text">VaultSure</span>
        </div>
        <h2 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.75rem', lineHeight: 1.2 }}>
          Join VaultSure<br />Today
        </h2>
        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.95rem', marginBottom: '2rem' }}>
          Create your account to securely manage and submit banking documents.
        </p>
        {[
          { icon: 'bi-upload',        text: 'Upload KYC, PAN, Aadhaar, and loan documents' },
          { icon: 'bi-bell',          text: 'Real-time status notifications on verification' },
          { icon: 'bi-clock-history', text: 'Full history of submitted and verified documents' },
          { icon: 'bi-headset',       text: '24/7 bank staff support for document queries' },
        ].map((f, i) => (
          <div className="feature-item" key={i}>
            <div className="feature-icon"><i className={"bi " + f.icon} /></div>
            <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.88rem' }}>{f.text}</div>
          </div>
        ))}
      </div>

      <div className="auth-panel-right fade-in" style={{ overflowY: 'auto' }}>
        <div style={{ marginBottom: '1.75rem' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', marginBottom: '0.25rem' }}>Create Account</h3>
          <p style={{ color: 'var(--vs-muted)', fontSize: '0.9rem' }}>Fill in your details to get started</p>
        </div>

        {error && <div className="vs-alert vs-alert-danger mb-3"><i className="bi bi-exclamation-circle" /> {error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--vs-navy)', marginBottom: 6, display: 'block' }}>Account Type</label>
            <div style={{ display: 'flex', gap: 10 }}>
              {['customer', 'staff'].map(r => (
                <div key={r} onClick={() => update({ role: r })}
                  style={{ flex: 1, padding: '0.65rem', border: '2px solid ' + (form.role === r ? 'var(--vs-blue)' : 'var(--vs-border)'), borderRadius: 10, cursor: 'pointer', textAlign: 'center', transition: 'all 0.18s', background: form.role === r ? 'rgba(26,58,107,0.04)' : 'white' }}>
                  <i className={"bi d-block mb-1 " + (r === 'customer' ? 'bi-person' : 'bi-building')}
                    style={{ fontSize: '1.2rem', color: form.role === r ? 'var(--vs-blue)' : 'var(--vs-muted)' }} />
                  <div style={{ fontSize: '0.8rem', fontWeight: 600, color: form.role === r ? 'var(--vs-blue)' : 'var(--vs-muted)' }}>
                    {r === 'customer' ? 'Customer' : 'Bank Staff'}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mb-3">
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--vs-navy)', marginBottom: 6, display: 'block' }}>Full Name</label>
            <input className="vs-input" type="text" placeholder="Arjun Sharma" value={form.name} onChange={e => update({ name: e.target.value })} required />
          </div>
          <div className="mb-3">
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--vs-navy)', marginBottom: 6, display: 'block' }}>Email Address</label>
            <input className="vs-input" type="email" placeholder="you@example.com" value={form.email} onChange={e => update({ email: e.target.value })} required />
          </div>
          <div className="mb-3">
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--vs-navy)', marginBottom: 6, display: 'block' }}>Phone Number</label>
            <input className="vs-input" type="tel" placeholder="+91 98765 43210" value={form.phone} onChange={e => update({ phone: e.target.value })} />
          </div>
          <div className="mb-3">
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--vs-navy)', marginBottom: 6, display: 'block' }}>Password</label>
            <div style={{ position: 'relative' }}>
              <input className="vs-input" type={showPass ? 'text' : 'password'} placeholder="Minimum 6 characters"
                value={form.password} onChange={e => update({ password: e.target.value })} required style={{ paddingRight: '2.8rem' }} />
              <button type="button" onClick={() => setShowPass(!showPass)}
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--vs-muted)', cursor: 'pointer' }}>
                <i className={"bi bi-eye" + (showPass ? '-slash' : '')} />
              </button>
            </div>
          </div>
          <div className="mb-4">
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--vs-navy)', marginBottom: 6, display: 'block' }}>Confirm Password</label>
            <input className="vs-input" type="password" placeholder="Re-enter your password" value={form.confirm} onChange={e => update({ confirm: e.target.value })} required />
          </div>

          <button className="vs-btn-primary" type="submit" disabled={loading}>
            {loading ? <><span className="spinner-border spinner-border-sm me-2" />Creating account...</> : 'Create Account'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--vs-muted)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--vs-blue)', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
        </div>
      </div>
    </div>
  );
}

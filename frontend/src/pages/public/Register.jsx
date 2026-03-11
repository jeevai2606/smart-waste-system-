import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const ROLES = [
  { value: 'citizen', label: '🧑 Citizen', desc: 'Register, train, and report waste issues' },
  { value: 'worker', label: '🚛 Waste Worker', desc: 'Manage collection routes and updates' },
  { value: 'champion', label: '🟢 Green Champion', desc: 'Inspect and monitor waste compliance' },
];

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'citizen', address: '', area: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/auth/register', form);
      login(data);
      const redirects = { citizen: '/citizen', worker: '/worker', champion: '/champion', admin: '/admin' };
      navigate(redirects[data.role] || '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card" style={{ maxWidth: '520px' }}>
        <div className="auth-logo">
          <div className="auth-logo-icon">♻️</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>WasteWise</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Smart Waste Governance</div>
          </div>
        </div>
        <h2 className="auth-title">Create Account</h2>
        <p className="auth-sub">Join the waste management movement</p>

        {error && <div className="alert alert-error">{error}</div>}

        {/* Role selector */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', marginBottom: '1.25rem' }}>
          {ROLES.map(r => (
            <button
              key={r.value}
              type="button"
              onClick={() => setForm({ ...form, role: r.value })}
              style={{
                background: form.role === r.value ? 'rgba(22,163,74,0.15)' : 'var(--bg-card2)',
                border: form.role === r.value ? '1px solid var(--primary)' : '1px solid var(--border)',
                borderRadius: 10, padding: '0.6rem 0.4rem', cursor: 'pointer',
                color: form.role === r.value ? 'var(--primary)' : 'var(--text-muted)',
                fontSize: '0.78rem', textAlign: 'center', lineHeight: 1.3,
                transition: 'all 0.2s'
              }}
            >
              <div style={{ fontSize: '1.2rem', marginBottom: 3 }}>{r.label.split(' ')[0]}</div>
              <div style={{ fontWeight: 600 }}>{r.label.split(' ').slice(1).join(' ')}</div>
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input id="reg-name" name="name" type="text" className="form-control" placeholder="Ramesh Kumar" value={form.name} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input id="reg-phone" name="phone" type="tel" className="form-control" placeholder="9876543210" value={form.phone} onChange={handleChange} required />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input id="reg-email" name="email" type="email" className="form-control" placeholder="you@example.com" value={form.email} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input id="reg-password" name="password" type="password" className="form-control" placeholder="Min 6 characters" value={form.password} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Home Address</label>
            <input id="reg-address" name="address" type="text" className="form-control" placeholder="45, MG Road, Pune" value={form.address} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Area / Zone</label>
            <input id="reg-area" name="area" type="text" className="form-control" placeholder="e.g. Koregaon Park, Ward 12" value={form.area} onChange={handleChange} />
          </div>
          <button id="reg-submit" type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }} disabled={loading}>
            {loading ? '⏳ Creating account...' : '🌿 Create Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}

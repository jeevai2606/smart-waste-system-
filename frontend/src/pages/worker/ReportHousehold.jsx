import React, { useState } from 'react';
import api from '../../services/api';
import Sidebar from '../../components/Sidebar';

export default function ReportHousehold() {
  const [form, setForm] = useState({ houseAddress: '', area: '', reason: '' });
  const [photo, setPhoto] = useState(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setMsg(''); setErr('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (photo) fd.append('photo', photo);
      await api.post('/worker/report-household', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setMsg('✅ Household reported successfully');
      setForm({ houseAddress: '', area: '', reason: '' });
      setPhoto(null);
    } catch (e) { setErr(e.response?.data?.message || 'Failed to submit'); }
    finally { setLoading(false); }
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header"><h1>⚠️ Report Non-Segregated Household</h1><p>Flag a household that is not following waste segregation rules</p></div>
        <div style={{ maxWidth: 600 }}>
          <div className="card">
            {msg && <div className="alert alert-success">{msg}</div>}
            {err && <div className="alert alert-error">{err}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-group"><label className="form-label">House Address</label><input className="form-control" placeholder="e.g. 23, Tilak Rd, Pune" value={form.houseAddress} onChange={e => setForm({ ...form, houseAddress: e.target.value })} required /></div>
              <div className="form-group"><label className="form-label">Area / Ward</label><input className="form-control" placeholder="e.g. Koregaon Park" value={form.area} onChange={e => setForm({ ...form, area: e.target.value })} required /></div>
              <div className="form-group"><label className="form-label">Reason for Violation</label><textarea className="form-control" placeholder="Mixed wet/dry waste, refuse to segregate, etc." value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} required /></div>
              <div className="form-group">
                <label className="form-label">Photo (optional)</label>
                <input type="file" accept="image/*" onChange={e => setPhoto(e.target.files[0])} className="form-control" style={{ padding: '0.4rem' }} />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>{loading ? '⏳ Submitting...' : '📤 Submit Report'}</button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}

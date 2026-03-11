import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import Sidebar from '../../components/Sidebar';
import { useAuth } from '../../context/AuthContext';

export default function ChampionDashboard() {
  const { user } = useAuth();
  const [areaData, setAreaData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ houseAddress: '', area: '', reason: '', penalty: 100 });
  const [photo, setPhoto] = useState(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [tab, setTab] = useState('inspect');

  useEffect(() => {
    api.get('/champion/area-status').then(r => { setAreaData(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true); setMsg(''); setErr('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (photo) fd.append('photo', photo);
      await api.post('/champion/inspection-report', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setMsg('✅ Inspection report submitted!');
      setForm({ houseAddress: '', area: '', reason: '', penalty: 100 });
      setPhoto(null);
    } catch (e) { setErr(e.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="dashboard-welcome">
          <div><h2>Green Champion Dashboard 🟢</h2><p>Welcome {user?.name?.split(' ')[0]}, monitor and report waste compliance in your area.</p></div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
          {[['inspect', '🔍 Submit Inspection'], ['area', '🗺️ Area Status']].map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)} className={`btn ${tab === key ? 'btn-primary' : 'btn-outline'}`}>{label}</button>
          ))}
        </div>

        {tab === 'inspect' && (
          <div style={{ maxWidth: 600 }}>
            <div className="card">
              {msg && <div className="alert alert-success">{msg}</div>}
              {err && <div className="alert alert-error">{err}</div>}
              <div className="card-title" style={{ marginBottom: '1rem' }}>New Inspection Report</div>
              <form onSubmit={handleSubmit}>
                <div className="form-group"><label className="form-label">House / Property Address</label><input className="form-control" placeholder="e.g. Flat 4B, Rose Apts, Baner" value={form.houseAddress} onChange={e => setForm({ ...form, houseAddress: e.target.value })} required /></div>
                <div className="form-group"><label className="form-label">Area</label><input className="form-control" placeholder="e.g. Ward 15, Baner" value={form.area} onChange={e => setForm({ ...form, area: e.target.value })} required /></div>
                <div className="form-group"><label className="form-label">Violation Reason</label><textarea className="form-control" placeholder="Describe the segregation violation..." value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} required /></div>
                <div className="form-group"><label className="form-label">Fine Amount (₹)</label><input type="number" className="form-control" value={form.penalty} onChange={e => setForm({ ...form, penalty: e.target.value })} /></div>
                <div className="form-group"><label className="form-label">Photo Evidence (optional)</label><input type="file" accept="image/*" onChange={e => setPhoto(e.target.files[0])} className="form-control" style={{ padding: '0.4rem' }} /></div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>{submitting ? '⏳ Submitting...' : '📤 Submit Report'}</button>
              </form>
            </div>
          </div>
        )}

        {tab === 'area' && (
          loading ? <div className="loading-page"><div className="spinner" /></div> : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div>
                <h3 style={{ marginBottom: '1rem' }}>⚠️ Violations ({areaData?.violations?.length || 0})</h3>
                {areaData?.violations?.length === 0 ? <div className="empty-state"><div className="icon">✅</div><p>No violations recorded</p></div>
                  : areaData?.violations?.map(v => (
                    <div key={v._id} className="card" style={{ marginBottom: '0.75rem' }}>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{v.houseAddress}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>📍 {v.area} · By {v.reportedBy?.name}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '0.3rem' }}>{v.reason}</div>
                      <div style={{ marginTop: '0.5rem', color: 'var(--danger)', fontWeight: 700 }}>₹{v.penalty} fine</div>
                    </div>
                  ))}
              </div>
              <div>
                <h3 style={{ marginBottom: '1rem' }}>📋 Complaints ({areaData?.complaints?.length || 0})</h3>
                {areaData?.complaints?.length === 0 ? <div className="empty-state"><div className="icon">📭</div><p>No complaints</p></div>
                  : areaData?.complaints?.map(c => (
                    <div key={c._id} className="card" style={{ marginBottom: '0.75rem' }}>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{c.description}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>By: {c.userId?.name} · {c.location?.address}</div>
                      <span className={`badge ${c.status === 'resolved' ? 'badge-green' : c.status === 'assigned' ? 'badge-blue' : 'badge-yellow'}`} style={{ marginTop: '0.5rem' }}>{c.status}</span>
                    </div>
                  ))}
              </div>
            </div>
          )
        )}
      </main>
    </div>
  );
}

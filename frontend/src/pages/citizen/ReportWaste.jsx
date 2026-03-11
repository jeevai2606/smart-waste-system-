import React, { useState } from 'react';
import api from '../../services/api';
import Sidebar from '../../components/Sidebar';

export default function ReportWaste() {
  const [form, setForm] = useState({ description: '', address: '', lat: '', lng: '' });
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState('');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);

  const handleFile = (e) => {
    const file = e.target.files[0];
    setPhoto(file);
    if (file) setPreview(URL.createObjectURL(file));
  };

  const getLocation = () => {
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm({ ...form, lat: pos.coords.latitude.toFixed(6), lng: pos.coords.longitude.toFixed(6) });
        setLocating(false);
      },
      () => { alert('Could not get location. Please enter manually.'); setLocating(false); }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const fd = new FormData();
      fd.append('description', form.description);
      fd.append('address', form.address);
      fd.append('lat', form.lat);
      fd.append('lng', form.lng);
      if (photo) fd.append('photo', photo);
      await api.post('/citizen/report-dumping', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setSuccess('✅ Complaint submitted! +10 points added to your account.');
      setForm({ description: '', address: '', lat: '', lng: '' });
      setPhoto(null);
      setPreview('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit complaint.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>📸 Report Illegal Dumping</h1>
          <p>Upload a photo and location of a garbage dump site to file a complaint</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          {/* Form */}
          <div className="card">
            {success && <div className="alert alert-success">{success}</div>}
            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Photo of Dump Site</label>
                <input id="report-photo" type="file" accept="image/*" onChange={handleFile} style={{ display: 'none' }} />
                <label htmlFor="report-photo" style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column',
                  padding: '2rem', border: '2px dashed var(--border-light)', borderRadius: 12,
                  cursor: 'pointer', color: 'var(--text-muted)', transition: 'all 0.2s',
                  background: 'var(--bg-card2)', gap: '0.5rem'
                }}>
                  {preview ? <img src={preview} alt="preview" style={{ width: '100%', borderRadius: 8, maxHeight: 200, objectFit: 'cover' }} />
                    : <><span style={{ fontSize: '2rem' }}>📷</span><span>Click to upload photo</span><span style={{ fontSize: '0.78rem' }}>Max 5MB, JPG/PNG</span></>}
                </label>
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  id="report-desc"
                  className="form-control"
                  placeholder="Describe the dumping issue — what kind of waste, how much, since when..."
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Location Address</label>
                <input
                  id="report-address"
                  className="form-control"
                  placeholder="e.g. Near City Park, MG Road"
                  value={form.address}
                  onChange={e => setForm({ ...form, address: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Latitude</label>
                  <input id="report-lat" className="form-control" placeholder="18.520430" value={form.lat} onChange={e => setForm({ ...form, lat: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Longitude</label>
                  <input id="report-lng" className="form-control" placeholder="73.856744" value={form.lng} onChange={e => setForm({ ...form, lng: e.target.value })} />
                </div>
              </div>

              <button type="button" className="btn btn-outline btn-sm" onClick={getLocation} style={{ marginBottom: '1rem' }} disabled={locating}>
                {locating ? '⏳ Getting location...' : '📍 Auto-detect My Location'}
              </button>

              <button id="report-submit" type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                {loading ? '⏳ Submitting...' : '📤 Submit Complaint'}
              </button>
            </form>
          </div>

          {/* Info panel */}
          <div>
            <div className="card" style={{ marginBottom: '1rem' }}>
              <div className="card-title">💡 How it Works</div>
              {['Upload a clear photo of the dump site', 'Enter or auto-detect the GPS location', 'Add a description of the problem', 'Admin reviews and assigns a worker', 'Track resolution status in your profile'].map((step, i) => (
                <div key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', marginTop: '0.75rem' }}>
                  <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'rgba(22,163,74,0.15)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, flexShrink: 0 }}>{i + 1}</div>
                  <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{step}</span>
                </div>
              ))}
            </div>
            <div className="stat-card gold">
              <div className="stat-icon">🏆</div>
              <div className="stat-value">+10</div>
              <div className="stat-label">Points earned per report</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

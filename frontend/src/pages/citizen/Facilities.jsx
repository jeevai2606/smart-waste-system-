import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import Sidebar from '../../components/Sidebar';

const TYPE_COLORS = { recycling: '#22c55e', scrap: '#f59e0b', plant: '#3b82f6', compost: '#8b5cf6' };
const TYPE_ICONS  = { recycling: '♻️', scrap: '🔧', plant: '🏭', compost: '🌿' };

export default function Facilities() {
  const [facilities, setFacilities] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/facilities').then(r => { setFacilities(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const filtered = filter ? facilities.filter(f => f.type === filter) : facilities;

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>📍 Waste Facilities Locator</h1>
          <p>Find recycling centers, scrap dealers, and waste plants near you</p>
        </div>

        {/* Filter */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          {['', 'recycling', 'scrap', 'plant', 'compost'].map(t => (
            <button key={t} onClick={() => setFilter(t)} className={`btn btn-sm ${filter === t ? 'btn-primary' : 'btn-outline'}`}>
              {t ? `${TYPE_ICONS[t]} ${t.charAt(0).toUpperCase() + t.slice(1)}` : '🗺️ All'}
            </button>
          ))}
        </div>

        {loading ? <div className="loading-page"><div className="spinner" /><p>Loading facilities...</p></div>
          : filtered.length === 0 ? (
            <div className="empty-state">
              <div className="icon">🏭</div>
              <h3>No facilities found</h3>
              <p>No facilities have been added yet. Check back later or contact your municipality.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
              {filtered.map(f => (
                <div key={f._id} className="card" style={{ borderColor: TYPE_COLORS[f.type] + '40' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                    <div style={{ fontSize: '1.8rem' }}>{TYPE_ICONS[f.type] || '🏭'}</div>
                    <span className="badge" style={{ background: TYPE_COLORS[f.type] + '20', color: TYPE_COLORS[f.type] }}>{f.type}</span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.25rem' }}>{f.name}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.83rem', marginBottom: '0.5rem' }}>📍 {f.address}</div>
                  {f.phone && <div style={{ color: 'var(--text-muted)', fontSize: '0.83rem', marginBottom: '0.25rem' }}>📞 {f.phone}</div>}
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.83rem' }}>🕐 {f.hours}</div>
                  {f.location?.lat && (
                    <a
                      href={`https://www.google.com/maps?q=${f.location.lat},${f.location.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline btn-sm"
                      style={{ marginTop: '0.75rem', width: '100%', justifyContent: 'center' }}
                    >
                      🗺️ Open in Google Maps
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
      </main>
    </div>
  );
}

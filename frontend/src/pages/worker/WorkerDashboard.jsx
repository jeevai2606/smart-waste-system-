import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import Sidebar from '../../components/Sidebar';
import { useAuth } from '../../context/AuthContext';

const statusBadge = (s) => {
  const map = { pending: 'badge-yellow', 'in-progress': 'badge-blue', completed: 'badge-green', collected: 'badge-green', missed: 'badge-red' };
  return <span className={`badge ${map[s] || 'badge-gray'}`}>{s}</span>;
};

export default function WorkerDashboard() {
  const { user } = useAuth();
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState({});
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/worker/assigned-route').then(r => { setRoutes(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const updateStop = async (collectionId, stopIndex, status) => {
    setUpdating({ [collectionId + stopIndex]: true });
    try {
      await api.post('/worker/update-collection', { collectionId, stopIndex, status });
      setMsg('✅ Stop updated!');
      setRoutes(prev => prev.map(c => {
        if (c._id !== collectionId) return c;
        const stops = [...c.stops];
        stops[stopIndex] = { ...stops[stopIndex], status };
        const allDone = stops.every(s => s.status !== 'pending');
        return { ...c, stops, overallStatus: allDone ? 'completed' : 'in-progress' };
      }));
      setTimeout(() => setMsg(''), 2000);
    } catch { setMsg('❌ Update failed'); }
    finally { setUpdating({}); }
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="dashboard-welcome">
          <div><h2>Worker Dashboard 🚛</h2><p>Hello {user?.name?.split(' ')[0]}, here are your assigned routes for today.</p></div>
        </div>
        {msg && <div className="alert alert-success">{msg}</div>}

        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <div className="stat-card green" style={{ flex: 1, minWidth: 140 }}><div className="stat-icon">🗺️</div><div className="stat-value">{routes.length}</div><div className="stat-label">Routes Today</div></div>
          <div className="stat-card blue" style={{ flex: 1, minWidth: 140 }}><div className="stat-icon">📍</div><div className="stat-value">{routes.reduce((a, c) => a + c.stops.length, 0)}</div><div className="stat-label">Total Stops</div></div>
          <div className="stat-card gold" style={{ flex: 1, minWidth: 140 }}><div className="stat-icon">✅</div><div className="stat-value">{routes.reduce((a, c) => a + c.stops.filter(s => s.status === 'collected').length, 0)}</div><div className="stat-label">Collected</div></div>
        </div>

        {loading ? <div className="loading-page"><div className="spinner" /><p>Loading routes...</p></div>
          : routes.length === 0 ? <div className="empty-state"><div className="icon">🗺️</div><h3>No routes assigned today</h3><p>Check back tomorrow or contact your supervisor.</p></div>
          : routes.map(route => (
            <div key={route._id} className="card" style={{ marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div><div className="card-title">🚛 {route.route}</div><div className="card-muted">📍 {route.area} · 📅 {route.date}</div></div>
                {statusBadge(route.overallStatus)}
              </div>
              <div>
                {route.stops.map((stop, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.65rem 0.75rem', background: 'var(--bg-card2)', borderRadius: 10, marginBottom: '0.5rem' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{stop.address}</div>
                      <div style={{ marginTop: '0.25rem' }}>{statusBadge(stop.status)}</div>
                    </div>
                    {stop.status === 'pending' && (
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button className="btn btn-sm btn-primary" disabled={updating[route._id + i]} onClick={() => updateStop(route._id, i, 'collected')}>✅ Collected</button>
                        <button className="btn btn-sm btn-danger" disabled={updating[route._id + i]} onClick={() => updateStop(route._id, i, 'missed')}>❌ Missed</button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
      </main>
    </div>
  );
}

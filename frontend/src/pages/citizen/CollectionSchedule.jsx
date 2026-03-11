import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import Sidebar from '../../components/Sidebar';

const statusBadge = (s) => {
  const map = { pending: 'badge-yellow', 'in-progress': 'badge-blue', completed: 'badge-green', missed: 'badge-red' };
  return <span className={`badge ${map[s] || 'badge-gray'}`}>{s}</span>;
};

export default function CollectionSchedule() {
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/citizen/collection-schedule').then(r => { setCollections(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>🚛 Garbage Collection Schedule</h1>
          <p>Scheduled and recent waste collections for your area</p>
        </div>
        {loading ? <div className="loading-page"><div className="spinner" /><p>Loading schedule...</p></div>
          : collections.length === 0 ? (
            <div className="empty-state">
              <div className="icon">📅</div>
              <h3>No schedule found</h3>
              <p>No collection schedule found for your registered area.<br />Contact your local municipality or update your area in your profile.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Route</th>
                    <th>Area</th>
                    <th>Worker</th>
                    <th>Status</th>
                    <th>Stops</th>
                  </tr>
                </thead>
                <tbody>
                  {collections.map(c => (
                    <tr key={c._id}>
                      <td>{c.date}</td>
                      <td><strong>{c.route}</strong></td>
                      <td>{c.area}</td>
                      <td>{c.workerId?.name || 'Assigned'}</td>
                      <td>{statusBadge(c.overallStatus)}</td>
                      <td>
                        {c.stops.map((s, i) => (
                          <div key={i} style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            {s.address} — {statusBadge(s.status)}
                          </div>
                        ))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </main>
    </div>
  );
}

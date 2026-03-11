import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import Sidebar from '../../components/Sidebar';

const statusBadge = (s) => {
  const map = { pending: 'badge-yellow', assigned: 'badge-blue', resolved: 'badge-green' };
  return <span className={`badge ${map[s] || 'badge-gray'}`}>{s}</span>;
};

export default function AdminDashboard() {
  const [reports, setReports] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [users, setUsers] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [collections, setCollections] = useState([]);
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [routeForm, setRouteForm] = useState({ workerId: '', route: '', area: '', stopsRaw: '', date: new Date().toISOString().split('T')[0] });
  const [facilityForm, setFacilityForm] = useState({ name: '', type: 'recycling', address: '', lat: '', lng: '', phone: '', hours: '' });
  const [msg, setMsg] = useState('');
  const [assignModal, setAssignModal] = useState(null);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [r, c, u, col] = await Promise.all([
        api.get('/admin/reports'), api.get('/admin/complaints'),
        api.get('/admin/users'), api.get('/admin/collections'),
      ]);
      setReports(r.data);
      setComplaints(c.data);
      setUsers(u.data);
      setWorkers(u.data.filter(u => u.role === 'worker'));
      setCollections(col.data);
    } catch(e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

  const toggleUser = async (id) => {
    await api.patch(`/admin/users/${id}/toggle`);
    setUsers(prev => prev.map(u => u._id === id ? { ...u, isActive: !u.isActive } : u));
  };

  const assignWorker = async (complaintId, workerId) => {
    await api.post('/admin/assign-worker', { complaintId, workerId });
    setComplaints(prev => prev.map(c => c._id === complaintId ? { ...c, status: 'assigned' } : c));
    setAssignModal(null);
  };

  const updateComplaintStatus = async (id, status) => {
    await api.patch(`/admin/complaints/${id}/status`, { status });
    setComplaints(prev => prev.map(c => c._id === id ? { ...c, status } : c));
  };

  const handleCreateRoute = async (e) => {
    e.preventDefault();
    const stops = routeForm.stopsRaw.split('\n').map(s => s.trim()).filter(Boolean);
    await api.post('/admin/create-route', { ...routeForm, stops });
    setMsg('✅ Route created!'); setRouteForm({ workerId: '', route: '', area: '', stopsRaw: '', date: new Date().toISOString().split('T')[0] });
    setTimeout(() => setMsg(''), 3000);
    fetchAll();
  };

  const handleAddFacility = async (e) => {
    e.preventDefault();
    await api.post('/facilities', facilityForm);
    setMsg('✅ Facility added!'); setFacilityForm({ name: '', type: 'recycling', address: '', lat: '', lng: '', phone: '', hours: '' });
    setTimeout(() => setMsg(''), 3000);
  };

  const tabs = [['overview', '📊 Overview'], ['users', '👥 Users'], ['complaints', '📋 Complaints'], ['routes', '🚛 Assign Routes'], ['collections', '📈 Collections'], ['facilities', '🏭 Facilities']];
  const s = reports?.summary;

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="dashboard-welcome"><div><h2>Admin Dashboard 🏛️</h2><p>Municipal Waste Management Command Center</p></div></div>

        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          {tabs.map(([key, label]) => <button key={key} onClick={() => setTab(key)} className={`btn btn-sm ${tab === key ? 'btn-primary' : 'btn-outline'}`}>{label}</button>)}
        </div>

        {msg && <div className="alert alert-success">{msg}</div>}

        {/* OVERVIEW TAB */}
        {tab === 'overview' && s && (
          <>
            <div className="stat-grid">
              <div className="stat-card green"><div className="stat-icon">👥</div><div className="stat-value">{s.totalUsers}</div><div className="stat-label">Total Users</div></div>
              <div className="stat-card blue"><div className="stat-icon">📋</div><div className="stat-value">{s.pendingComplaints}</div><div className="stat-label">Pending Complaints</div></div>
              <div className="stat-card gold"><div className="stat-icon">⚠️</div><div className="stat-value">{s.totalViolations}</div><div className="stat-label">Total Violations</div></div>
              <div className="stat-card red"><div className="stat-icon">✅</div><div className="stat-value">{s.completedCollections}</div><div className="stat-label">Collections Done</div></div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div className="card">
                <div className="card-title" style={{ marginBottom: '0.75rem' }}>User Breakdown</div>
                {[['🧑 Citizens', s.citizens, '#22c55e'], ['🚛 Workers', s.workers, '#3b82f6'], ['🟢 Champions', s.champions, '#f59e0b']].map(([l, v, c]) => (
                  <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border)' }}>
                    <span>{l}</span><span style={{ fontWeight: 700, color: c }}>{v}</span>
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0' }}>
                  <span>📚 Trained Citizens</span><span style={{ fontWeight: 700, color: 'var(--primary)' }}>{s.trainedUsers}</span>
                </div>
              </div>
              <div className="card">
                <div className="card-title" style={{ marginBottom: '0.75rem' }}>Recent Complaints</div>
                {reports?.recentComplaints?.slice(0, 4).map(c => (
                  <div key={c._id} style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--border)', fontSize: '0.85rem' }}>
                    <div style={{ fontWeight: 600 }}>{c.description?.slice(0, 40)}…</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>By {c.userId?.name}</div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* USERS TAB */}
        {tab === 'users' && (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Area</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id}>
                    <td><strong>{u.name}</strong></td>
                    <td style={{ color: 'var(--text-muted)' }}>{u.email}</td>
                    <td><span className={`badge ${u.role === 'admin' ? 'badge-red' : u.role === 'worker' ? 'badge-blue' : u.role === 'champion' ? 'badge-green' : 'badge-gray'}`}>{u.role}</span></td>
                    <td>{u.area || '—'}</td>
                    <td><span className={`badge ${u.isActive ? 'badge-green' : 'badge-red'}`}>{u.isActive ? 'Active' : 'Inactive'}</span></td>
                    <td><button className="btn btn-sm btn-outline" onClick={() => toggleUser(u._id)}>{u.isActive ? '🔒 Deactivate' : '✅ Activate'}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* COMPLAINTS TAB */}
        {tab === 'complaints' && (
          <>
            {assignModal && (
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: '1.5rem', marginBottom: '1rem' }}>
                <div className="card-title">Assign Worker to Complaint</div>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                  {workers.map(w => <button key={w._id} className="btn btn-outline btn-sm" onClick={() => assignWorker(assignModal, w._id)}>{w.name}</button>)}
                  <button className="btn btn-sm btn-danger" onClick={() => setAssignModal(null)}>Cancel</button>
                </div>
              </div>
            )}
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Description</th><th>Reported By</th><th>Location</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {complaints.map(c => (
                    <tr key={c._id}>
                      <td style={{ maxWidth: 200 }}>{c.description}</td>
                      <td>{c.userId?.name}</td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{c.location?.address || 'N/A'}</td>
                      <td>{statusBadge(c.status)}</td>
                      <td style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                        {c.status === 'pending' && <button className="btn btn-sm btn-outline" onClick={() => setAssignModal(c._id)}>👷 Assign</button>}
                        {c.status !== 'resolved' && <button className="btn btn-sm btn-primary btn-sm" onClick={() => updateComplaintStatus(c._id, 'resolved')}>✅ Resolve</button>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* ROUTES TAB */}
        {tab === 'routes' && (
          <div style={{ maxWidth: 600 }}>
            <div className="card">
              <div className="card-title" style={{ marginBottom: '1rem' }}>Create Collection Route</div>
              <form onSubmit={handleCreateRoute}>
                <div className="form-group"><label className="form-label">Assign Worker</label>
                  <select className="form-control" value={routeForm.workerId} onChange={e => setRouteForm({ ...routeForm, workerId: e.target.value })} required>
                    <option value="">Select Worker...</option>
                    {workers.map(w => <option key={w._id} value={w._id}>{w.name} — {w.area}</option>)}
                  </select>
                </div>
                <div className="form-group"><label className="form-label">Route Name</label><input className="form-control" placeholder="e.g. North Pune AM Route" value={routeForm.route} onChange={e => setRouteForm({ ...routeForm, route: e.target.value })} required /></div>
                <div className="form-group"><label className="form-label">Area</label><input className="form-control" placeholder="e.g. Koregaon Park" value={routeForm.area} onChange={e => setRouteForm({ ...routeForm, area: e.target.value })} required /></div>
                <div className="form-group"><label className="form-label">Date</label><input type="date" className="form-control" value={routeForm.date} onChange={e => setRouteForm({ ...routeForm, date: e.target.value })} required /></div>
                <div className="form-group"><label className="form-label">Stops (one per line)</label><textarea className="form-control" rows={5} placeholder={'12, MG Road\n34, Camp Road\n56, Nagar Road'} value={routeForm.stopsRaw} onChange={e => setRouteForm({ ...routeForm, stopsRaw: e.target.value })} required /></div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>🚛 Create Route</button>
              </form>
            </div>
          </div>
        )}

        {/* COLLECTIONS TAB */}
        {tab === 'collections' && (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Date</th><th>Route</th><th>Area</th><th>Worker</th><th>Status</th><th>Stops</th></tr></thead>
              <tbody>
                {collections.map(c => (
                  <tr key={c._id}>
                    <td>{c.date}</td><td>{c.route}</td><td>{c.area}</td>
                    <td>{c.workerId?.name || '—'}</td>
                    <td><span className={`badge ${c.overallStatus === 'completed' ? 'badge-green' : c.overallStatus === 'in-progress' ? 'badge-blue' : 'badge-yellow'}`}>{c.overallStatus}</span></td>
                    <td>{c.stops?.length} stops | ✅{c.stops?.filter(s=>s.status==='collected').length} ❌{c.stops?.filter(s=>s.status==='missed').length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* FACILITIES TAB */}
        {tab === 'facilities' && (
          <div style={{ maxWidth: 600 }}>
            <div className="card">
              <div className="card-title" style={{ marginBottom: '1rem' }}>Add Waste Facility</div>
              <form onSubmit={handleAddFacility}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
                  <div className="form-group"><label className="form-label">Name</label><input className="form-control" placeholder="Green Recycle Hub" value={facilityForm.name} onChange={e => setFacilityForm({ ...facilityForm, name: e.target.value })} required /></div>
                  <div className="form-group"><label className="form-label">Type</label>
                    <select className="form-control" value={facilityForm.type} onChange={e => setFacilityForm({ ...facilityForm, type: e.target.value })}>
                      <option value="recycling">♻️ Recycling</option><option value="scrap">🔧 Scrap Dealer</option><option value="plant">🏭 Waste Plant</option><option value="compost">🌿 Compost</option>
                    </select>
                  </div>
                </div>
                <div className="form-group"><label className="form-label">Address</label><input className="form-control" placeholder="Full address" value={facilityForm.address} onChange={e => setFacilityForm({ ...facilityForm, address: e.target.value })} required /></div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
                  <div className="form-group"><label className="form-label">Latitude</label><input className="form-control" placeholder="18.520" value={facilityForm.lat} onChange={e => setFacilityForm({ ...facilityForm, lat: e.target.value })} required /></div>
                  <div className="form-group"><label className="form-label">Longitude</label><input className="form-control" placeholder="73.856" value={facilityForm.lng} onChange={e => setFacilityForm({ ...facilityForm, lng: e.target.value })} required /></div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
                  <div className="form-group"><label className="form-label">Phone</label><input className="form-control" placeholder="9876543210" value={facilityForm.phone} onChange={e => setFacilityForm({ ...facilityForm, phone: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">Hours</label><input className="form-control" placeholder="Mon-Sat 8am-6pm" value={facilityForm.hours} onChange={e => setFacilityForm({ ...facilityForm, hours: e.target.value })} /></div>
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>📍 Add Facility</button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

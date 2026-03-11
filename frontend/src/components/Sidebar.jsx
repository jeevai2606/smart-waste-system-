import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navConfig = {
  citizen: [
    { to: '/citizen', icon: '🏠', label: 'Dashboard' },
    { to: '/citizen/training', icon: '📚', label: 'Waste Training' },
    { to: '/citizen/report', icon: '📸', label: 'Report Dumping' },
    { to: '/citizen/schedule', icon: '🚛', label: 'Collection Schedule' },
    { to: '/citizen/rewards', icon: '🏆', label: 'My Rewards' },
    { to: '/citizen/facilities', icon: '📍', label: 'Find Facilities' },
  ],
  worker: [
    { to: '/worker', icon: '🏠', label: 'Dashboard' },
    { to: '/worker/routes', icon: '🗺️', label: 'My Routes' },
    { to: '/worker/update', icon: '✅', label: 'Update Collection' },
    { to: '/worker/report', icon: '⚠️', label: 'Report Household' },
  ],
  champion: [
    { to: '/champion', icon: '🏠', label: 'Dashboard' },
    { to: '/champion/inspect', icon: '🔍', label: 'Submit Inspection' },
    { to: '/champion/area', icon: '🗺️', label: 'Area Status' },
  ],
  admin: [
    { to: '/admin', icon: '🏠', label: 'Dashboard' },
    { to: '/admin/users', icon: '👥', label: 'Manage Users' },
    { to: '/admin/complaints', icon: '📋', label: 'Complaints' },
    { to: '/admin/routes', icon: '🚛', label: 'Assign Routes' },
    { to: '/admin/collections', icon: '📊', label: 'Collection Monitor' },
    { to: '/admin/reports', icon: '📈', label: 'Analytics' },
    { to: '/admin/facilities', icon: '🏭', label: 'Manage Facilities' },
  ],
};

const roleLabels = { citizen: '🧑 Citizen', worker: '🚛 Waste Worker', champion: '🟢 Green Champion', admin: '🏛️ Admin' };

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;
  const links = navConfig[user.role] || [];

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">♻️</div>
        <div className="logo-text">Waste<span>Wise</span></div>
      </div>
      <nav className="sidebar-nav">
        <div className="sidebar-section-title">{roleLabels[user.role] || 'Navigation'}</div>
        {links.map(link => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to.split('/').length === 2}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <span className="icon">{link.icon}</span>
            {link.label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="user-info">
          <div className="user-avatar">{user.name?.[0]?.toUpperCase() || 'U'}</div>
          <div>
            <div className="user-name">{user.name}</div>
            <div className="user-role">{roleLabels[user.role]}</div>
          </div>
        </div>
        <button className="logout-btn" onClick={handleLogout}>🚪 Logout</button>
      </div>
    </aside>
  );
}

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import Sidebar from '../../components/Sidebar';

export default function CitizenDashboard() {
  const { user } = useAuth();
  const [rewards, setRewards] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/citizen/rewards').then(r => { setRewards(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="dashboard-welcome">
          <div>
            <h2>Welcome back, {user?.name?.split(' ')[0]} 👋</h2>
            <p>Track your waste management activity and earn rewards for responsible disposal.</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent)' }}>
              🏆 {loading ? '...' : rewards?.rewardPoints || 0}
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Reward Points</div>
          </div>
        </div>

        {/* Stats */}
        <div className="stat-grid">
          <div className="stat-card green">
            <div className="stat-icon">📚</div>
            <div className="stat-value">{rewards?.stats?.trainingCompleted ? '✅' : '❌'}</div>
            <div className="stat-label">Training Completed</div>
          </div>
          <div className="stat-card blue">
            <div className="stat-icon">📸</div>
            <div className="stat-value">{rewards?.stats?.complaintsReported || 0}</div>
            <div className="stat-label">Complaints Filed</div>
          </div>
          <div className="stat-card gold">
            <div className="stat-icon">🎯</div>
            <div className="stat-value">{rewards?.stats?.quizScore || 0}%</div>
            <div className="stat-label">Quiz Score</div>
          </div>
          <div className="stat-card red">
            <div className="stat-icon">🏆</div>
            <div className="stat-value">{rewards?.rewardPoints || 0}</div>
            <div className="stat-label">Total Points</div>
          </div>
        </div>

        {/* Quick Actions */}
        <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Quick Actions</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          {[
            { to: '/citizen/training', icon: '📚', title: 'Waste Training', desc: 'Learn proper waste segregation', color: 'rgba(22,163,74,0.1)', border: 'var(--primary)' },
            { to: '/citizen/report', icon: '📸', title: 'Report Dumping', desc: 'Upload photo + location', color: 'rgba(239,68,68,0.1)', border: 'var(--danger)' },
            { to: '/citizen/schedule', icon: '🚛', title: 'Collection Schedule', desc: 'View pickup dates for your area', color: 'rgba(59,130,246,0.1)', border: 'var(--info)' },
            { to: '/citizen/facilities', icon: '📍', title: 'Find Facilities', desc: 'Locate recycling centers nearby', color: 'rgba(245,158,11,0.1)', border: 'var(--accent)' },
          ].map((a) => (
            <Link key={a.to} to={a.to} style={{ background: a.color, border: `1px solid ${a.border}`, borderRadius: 14, padding: '1.25rem', display: 'block', transition: 'all 0.2s', textDecoration: 'none' }}>
              <div style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>{a.icon}</div>
              <div style={{ fontWeight: 700, color: 'var(--text)', marginBottom: '0.2rem' }}>{a.title}</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{a.desc}</div>
            </Link>
          ))}
        </div>

        {!rewards?.stats?.trainingCompleted && (
          <div className="alert alert-info" style={{ marginTop: '1.5rem' }}>
            ℹ️ <strong>Complete your training</strong> to earn 50 reward points and get your certificate!{' '}
            <Link to="/citizen/training" style={{ color: '#93c5fd', fontWeight: 600 }}>Start now →</Link>
          </div>
        )}
      </main>
    </div>
  );
}

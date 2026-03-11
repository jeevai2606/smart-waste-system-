import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import Sidebar from '../../components/Sidebar';
import { useAuth } from '../../context/AuthContext';

export default function Rewards() {
  const { user } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => { api.get('/citizen/rewards').then(r => setData(r.data)); }, []);

  const rewardTiers = [
    { min: 0, max: 99, label: 'Beginner 🌱', color: '#6b8f74' },
    { min: 100, max: 299, label: 'Active Citizen 🌿', color: '#22c55e' },
    { min: 300, max: 599, label: 'Green Hero 🏅', color: '#f59e0b' },
    { min: 600, max: Infinity, label: 'Eco Champion 🌟', color: '#8b5cf6' },
  ];
  const tier = rewardTiers.find(t => (data?.rewardPoints || 0) >= t.min && (data?.rewardPoints || 0) <= t.max);

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>🏆 My Rewards</h1>
          <p>Track your green points and citizenship tier</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          <div style={{ background: 'linear-gradient(135deg, rgba(22,163,74,0.15), rgba(245,158,11,0.08))', border: '1px solid var(--border)', borderRadius: 16, padding: '2rem', textAlign: 'center' }}>
            <div style={{ fontSize: '4rem', fontWeight: 800, color: tier?.color || 'var(--primary)' }}>
              {data?.rewardPoints || 0}
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Total Reward Points</div>
            <div style={{ display: 'inline-block', background: `${tier?.color}20`, border: `1px solid ${tier?.color}`, color: tier?.color, borderRadius: 30, padding: '0.3rem 1rem', fontWeight: 700, fontSize: '0.9rem' }}>
              {tier?.label || '🌱 Beginner'}
            </div>
          </div>
          <div className="card">
            <div className="card-title">How to Earn Points</div>
            {[
              { action: '✅ Complete Training', pts: '+50' },
              { action: '📸 File a Complaint', pts: '+10' },
              { action: '📅 Register on Platform', pts: '+5' },
              { action: '⚠️ Violation Recorded', pts: '-20' },
            ].map((r, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.65rem 0', borderBottom: '1px solid var(--border)', fontSize: '0.9rem' }}>
                <span>{r.action}</span>
                <span style={{ fontWeight: 700, color: r.pts.startsWith('+') ? 'var(--primary)' : 'var(--danger)' }}>{r.pts}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="stat-grid" style={{ marginTop: '1.5rem' }}>
          <div className="stat-card green"><div className="stat-icon">📚</div><div className="stat-value">{data?.stats?.trainingCompleted ? '✅' : '❌'}</div><div className="stat-label">Training Done</div></div>
          <div className="stat-card blue"><div className="stat-icon">📸</div><div className="stat-value">{data?.stats?.complaintsReported || 0}</div><div className="stat-label">Reports Filed</div></div>
          <div className="stat-card gold"><div className="stat-icon">🎯</div><div className="stat-value">{data?.stats?.quizScore?.toFixed(0) || 0}%</div><div className="stat-label">Quiz Score</div></div>
        </div>
      </main>
    </div>
  );
}

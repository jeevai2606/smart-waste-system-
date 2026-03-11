import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const features = [
  { icon: '📚', title: 'Segregation Training', desc: 'Interactive video lessons and quizzes with official certification upon completion.' },
  { icon: '📸', title: 'Illegal Dump Reporting', desc: 'Report dumping sites with photo and GPS location. Track resolution status live.' },
  { icon: '🚛', title: 'Route Tracking', desc: 'Know exactly when garbage collection is scheduled for your area in real time.' },
  { icon: '🔍', title: 'Green Champion Inspections', desc: 'Volunteer monitors inspect areas and record segregation violations.' },
  { icon: '🏆', title: 'Rewards & Penalties', desc: 'Earn points for good behavior. Penalties are issued for violations automatically.' },
  { icon: '📍', title: 'Waste Facility Locator', desc: 'Find nearest recycling centers, scrap dealers, and composting plants on a map.' },
];

const roles = [
  { emoji: '🧑', name: 'Citizen', desc: 'Register, get trained, report issues and track garbage collection.' },
  { emoji: '🚛', name: 'Waste Worker', desc: 'View assigned routes, update collection status, report households.' },
  { emoji: '🟢', name: 'Green Champion', desc: 'Inspect areas, verify segregation, report violations.' },
  { emoji: '🏛️', name: 'Municipality Admin', desc: 'Manage users, assign workers, monitor analytics and reports.' },
];

export default function Home() {
  const { isAuthenticated, user } = useAuth();

  const dashboardLink = user ? `/${user.role}` : '/register';

  return (
    <div className="hero">
      <div className="hero-bg-orbs">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
      </div>

      {/* Navbar */}
      <nav className="navbar">
        <div className="nav-logo">♻️ Waste<span className="dot">Wise</span></div>
        <div className="navbar-links">
          <a href="#features">Features</a>
          <a href="#roles">Roles</a>
          {isAuthenticated ? (
            <Link to={dashboardLink} className="btn btn-primary btn-sm">Go to Dashboard</Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero */}
      <div className="hero-content">
        <div className="hero-badge">🌿 Smart Waste Governance Platform</div>
        <h1 className="hero-title">
          Cleaner Cities,<br />
          <span className="highlight">Smarter Waste</span> Management
        </h1>
        <p className="hero-desc">
          A digital platform connecting citizens, waste workers, monitoring volunteers, and municipal authorities — all in one unified ecosystem.
        </p>
        <div className="hero-cta">
          <Link to="/register" className="btn btn-primary btn-lg">Get Started Free</Link>
          <Link to="/login" className="btn btn-outline btn-lg">Sign In</Link>
        </div>
      </div>

      {/* Features */}
      <section className="features-section" id="features">
        <h2>Everything You Need</h2>
        <p className="sub">A complete municipal waste management ecosystem</p>
        <div className="features-grid">
          {features.map((f, i) => (
            <div key={i} className="feature-card">
              <span className="feature-icon">{f.icon}</span>
              <div className="feature-title">{f.title}</div>
              <div className="feature-desc">{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Roles */}
      <section className="roles-section" id="roles">
        <h2>Built for Everyone</h2>
        <p className="sub">Role-based dashboards for every stakeholder in urban waste management</p>
        <div className="roles-grid">
          {roles.map((r, i) => (
            <div key={i} className="role-card">
              <span className="role-emoji">{r.emoji}</span>
              <div className="role-name">{r.name}</div>
              <div className="role-desc">{r.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <h2>Ready to Make Your City Cleaner?</h2>
        <p>Join thousands of citizens and officials already using WasteWise to transform municipal waste management.</p>
        <Link to="/register" className="btn btn-primary btn-lg">Create Your Account</Link>
      </section>

      <footer>
        <p>© 2024 <span>WasteWise</span> – Smart Waste Governance System | CAP463 Capstone Project</p>
      </footer>
    </div>
  );
}

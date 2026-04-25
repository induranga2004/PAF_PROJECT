import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Home = () => {
  const { user, isAdmin } = useAuth();

  const userCards = [
    { path: '/resources',    emoji: '🏛', label: 'Browse Resources',  desc: 'View lecture halls, labs, meeting rooms, and equipment.' },
    { path: '/booking',      emoji: '📅', label: 'Book a Resource',   desc: 'Submit a booking request for any available resource.' },
    { path: '/my-bookings',  emoji: '📋', label: 'My Bookings',       desc: 'View and cancel your existing reservations.' },
    { path: '/tickets',      emoji: '🎫', label: 'Support Tickets',   desc: 'Report campus issues and track resolution progress.' },
    { path: '/notifications',emoji: '🔔', label: 'Notifications',     desc: 'Stay updated on booking approvals and ticket updates.' },
  ];

  const adminCards = [
    { path: '/admin',             emoji: '⚙️', label: 'Admin Dashboard',    desc: 'Approve bookings, manage tickets, view statistics.' },
    { path: '/resources/manage',  emoji: '🔧', label: 'Manage Resources',   desc: 'Create, edit, enable or disable campus resources.' },
  ];

  return (
    <div className="page">
      {/* Hero */}
      <div style={{ textAlign: 'center', padding: '2rem 0 2.5rem' }}>
        <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🏫</div>
        <h1 style={{
          fontSize: '2rem',
          background: 'linear-gradient(135deg, var(--primary), var(--accent))',
          WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent',
          marginBottom: '0.5rem', fontWeight: 800, letterSpacing: '-0.02em',
        }}>
          Smart Campus Operations Hub
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', maxWidth: '560px', margin: '0 auto' }}>
          Welcome, <strong>{isAdmin ? 'Admin' : 'User'}</strong>!
        </p>
        <span style={{
          display: 'inline-block', marginTop: '0.75rem',
          padding: '0.3rem 0.9rem', borderRadius: '9999px', fontSize: '0.8rem', fontWeight: 700,
          background: isAdmin
            ? 'linear-gradient(135deg, #f59e0b, #f97316)'
            : 'linear-gradient(135deg, var(--primary-light), var(--accent-light))',
          color: 'white',
          boxShadow: isAdmin ? '0 2px 8px rgba(245,158,11,0.3)' : '0 2px 8px rgba(99,102,241,0.2)',
        }}>
          {isAdmin ? '⚡ Admin Access' : '👤 User Access'}
        </span>
      </div>

      {/* User section */}
      <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.75rem' }}>
        Quick Actions
      </h3>
      <div className="grid" style={{ marginBottom: '2rem' }}>
        {userCards.map(item => (
          <Link to={item.path} key={item.path} style={{ textDecoration: 'none' }}>
            <div className="card nav-card" style={{ borderTop: '3px solid var(--primary-light)' }}>
              <div style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>{item.emoji}</div>
              <h3 style={{ color: 'var(--primary-dark)', marginBottom: '0.4rem', fontSize: '1rem', fontWeight: 700 }}>{item.label}</h3>
              <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{item.desc}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Admin section — only shown to admins */}
      {isAdmin && (
        <>
          <h3 style={{ color: '#ea580c', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.75rem' }}>
            ⚡ Admin Tools
          </h3>
          <div className="grid">
            {adminCards.map(item => (
              <Link to={item.path} key={item.path} style={{ textDecoration: 'none' }}>
                <div className="card nav-card" style={{ borderTop: '3px solid #f97316' }}>
                  <div style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>{item.emoji}</div>
                  <h3 style={{ color: '#ea580c', marginBottom: '0.4rem', fontSize: '1rem', fontWeight: 700 }}>{item.label}</h3>
                  <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{item.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default Home;

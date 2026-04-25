import React from 'react';

const TYPE_ICONS = {
  BOOKING_APPROVED: '✅',
  BOOKING_REJECTED: '❌',
  BOOKING_CANCELLED: '🚫',
  TICKET_STATUS_CHANGED: '🔄',
  NEW_COMMENT: '💬',
};

const fmt = (dt) => dt ? new Date(dt).toLocaleString() : '';

const NotificationList = ({ notifications, onMarkRead }) => {
  if (notifications.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
        <p style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🔔</p>
        <p>No notifications yet.</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      {notifications.map(n => (
        <div
          key={n.id}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            padding: '1rem 1.25rem',
            borderRadius: '12px',
            border: `1px solid ${n.readStatus ? 'var(--border)' : 'rgba(99, 102, 241, 0.2)'}`,
            backgroundColor: n.readStatus ? 'rgba(255,255,255,0.5)' : 'rgba(99, 102, 241, 0.04)',
            opacity: n.readStatus ? 0.75 : 1,
            transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
            backdropFilter: 'blur(8px)',
          }}
        >
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              {!n.readStatus && (
                <span style={{
                  width: '8px', height: '8px',
                  background: 'linear-gradient(135deg, var(--primary), var(--accent))',
                  borderRadius: '50%', display: 'inline-block', flexShrink: 0,
                  boxShadow: '0 0 6px rgba(99, 102, 241, 0.4)',
                }} />
              )}
              <span style={{ fontSize: '1rem' }}>{TYPE_ICONS[n.type] || '🔔'}</span>
              <p style={{ margin: 0, fontWeight: n.readStatus ? 400 : 600, color: 'var(--text-primary)' }}>
                {n.message}
              </p>
            </div>
            <small style={{ color: 'var(--text-muted)', display: 'block', marginTop: '0.25rem' }}>
              {n.type?.replace(/_/g, ' ')}
              {n.createdAt && ` · ${fmt(n.createdAt)}`}
              {n.readStatus && ' · Read'}
            </small>
          </div>
          {!n.readStatus && (
            <button
              className="btn btn-small"
              style={{ background: '#6b7280', flexShrink: 0, marginLeft: '1rem', boxShadow: 'none' }}
              onClick={() => onMarkRead(n.id)}
            >
              Mark Read
            </button>
          )}
        </div>
      ))}
    </div>
  );
};

export default NotificationList;

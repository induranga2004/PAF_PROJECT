import React from 'react';

const TYPE_LABELS = {
  LECTURE_HALL: '🏛 Lecture Hall',
  LAB:          '🔬 Lab',
  MEETING_ROOM: '🤝 Meeting Room',
  EQUIPMENT:    '🔧 Equipment',
  ROOM:         '🚪 Room',
};

const ResourceCard = ({ resource }) => {
  const typeLabel = TYPE_LABELS[resource.type] || resource.type;

  const availabilityText = resource.availability
    ? `${resource.availability.startTime || '—'} – ${resource.availability.endTime || '—'}`
    : null;

  return (
    <div className="card resource-card" style={{ display: 'flex', flexDirection: 'column', gap: 0, borderTop: '3px solid var(--primary-light)' }}>
      <div className="card-header">
        <div>
          <h3 style={{ color: 'var(--primary-dark)', marginBottom: '0.2rem', fontSize: '1.05rem', fontWeight: 700, letterSpacing: '-0.01em' }}>
            {resource.name}
          </h3>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
            {typeLabel}
          </span>
        </div>
        <span className={`status-badge ${resource.bookable ? 'bg-approved' : 'bg-rejected'}`}>
          {resource.status === 'ACTIVE' ? 'Active' : 'Out of Service'}
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
        <p>📍 <strong>Location:</strong> {resource.location}</p>
        {resource.capacity && (
          <p>👥 <strong>Capacity:</strong> {resource.capacity} people</p>
        )}
        {availabilityText && (
          <p>🕐 <strong>Available:</strong> {availabilityText}</p>
        )}
        {resource.createdAt && (
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Added: {new Date(resource.createdAt).toLocaleDateString()}
          </p>
        )}
      </div>
    </div>
  );
};

export default ResourceCard;

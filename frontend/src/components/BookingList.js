import React from 'react';

const STATUS_STYLES = {
  PENDING:   { bg: 'linear-gradient(135deg, #fef3c7, #fde68a)', color: '#92400e' },
  APPROVED:  { bg: 'linear-gradient(135deg, #d1fae5, #a7f3d0)', color: '#065f46' },
  REJECTED:  { bg: 'linear-gradient(135deg, #fee2e2, #fecaca)', color: '#991b1b' },
  CANCELLED: { bg: 'linear-gradient(135deg, #f3f4f6, #e5e7eb)', color: '#4b5563' },
};

const fmt = (dt) => dt ? new Date(dt).toLocaleString(undefined, {
  month: 'short', day: 'numeric', year: 'numeric',
  hour: '2-digit', minute: '2-digit',
}) : '—';

const BookingList = ({ bookings, onCancel, onApprove, onReject, onEdit, showActions }) => {
  if (!bookings || bookings.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
        <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>📅</div>
        <p style={{ margin: 0 }}>No bookings found.</p>
      </div>
    );
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <table className="data-table">
        <thead>
          <tr>
            <th>Resource</th>
            <th>Purpose</th>
            <th>Date & Time</th>
            <th>Attendees</th>
            <th>Status</th>
            {showActions && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {bookings.map(b => {
            const style = STATUS_STYLES[b.status] || {};
            return (
              <tr key={b.id}>
                <td>
                  <strong style={{ color: 'var(--primary-dark)', fontWeight: 600 }}>{b.resourceName || '—'}</strong>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                    {b.resourceId?.slice(-8)}
                  </div>
                </td>
                <td style={{ maxWidth: '200px' }}>
                  <span style={{ fontWeight: 500 }}>{b.purpose}</span>
                </td>
                <td style={{ fontSize: '0.85rem', whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>
                  <div>{fmt(b.startTime)}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>→ {fmt(b.endTime)}</div>
                </td>
                <td style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>{b.attendees ?? '—'}</td>
                <td>
                  <span style={{
                    display: 'inline-block', padding: '0.25rem 0.7rem',
                    borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 700,
                    background: style.bg, color: style.color,
                  }}>
                    {b.status}
                  </span>
                  {b.rejectionReason && (
                    <div style={{ fontSize: '0.75rem', color: 'var(--danger)', marginTop: '0.25rem' }}>
                      Reason: {b.rejectionReason}
                    </div>
                  )}
                </td>
                {showActions && (
                  <td>
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                      {onApprove && b.status === 'PENDING' && (
                        <button className="btn btn-small btn-success"
                          onClick={() => onApprove(b.id)}>
                          ✓ Approve
                        </button>
                      )}
                      {onReject && b.status === 'PENDING' && (
                        <button className="btn btn-small btn-danger"
                          onClick={() => onReject(b.id)}>
                          ✕ Reject
                        </button>
                      )}
                      {onCancel && (b.status === 'PENDING' || b.status === 'APPROVED') && (
                        <button className="btn btn-small"
                          style={{ background: '#6b7280', boxShadow: 'none' }}
                          onClick={() => onCancel(b.id)}>
                          Cancel
                        </button>
                      )}
                      {onEdit && (b.status === 'PENDING' || b.status === 'APPROVED') && (
                        <button className="btn btn-small"
                          style={{ background: 'var(--primary)', boxShadow: 'none' }}
                          onClick={() => onEdit(b)}>
                          Edit
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default BookingList;

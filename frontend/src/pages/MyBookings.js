import React, { useState, useEffect, useCallback } from 'react';
import { apiService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import BookingList from '../components/BookingList';

const toDateTimeLocal = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (num) => String(num).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const MyBookings = () => {
  const { user } = useAuth();
  const [bookings, setBookings]     = useState([]);
  const [resources, setResources]   = useState([]);
  const [loading,  setLoading]      = useState(true);
  const [error,    setError]        = useState('');
  const [message,  setMessage]      = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [editState, setEditState] = useState({
    open: false,
    bookingId: null,
    originalStatus: null,
    form: { resourceId: '', startTime: '', endTime: '', purpose: '', attendees: '' },
    errors: {},
    loading: false,
  });

  const fetchBookings = useCallback(async () => {
    if (!user?.userId) return;
    try {
      setLoading(true);
      const res = await apiService.getUserBookings(user.userId);
      setBookings(res.data);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user?.userId]);

  useEffect(() => { fetchBookings(); }, [fetchBookings]);

  useEffect(() => {
    apiService.getResources({ status: 'ACTIVE' })
      .then(res => setResources(res.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (message) { const t = setTimeout(() => setMessage(''), 4000); return () => clearTimeout(t); }
  }, [message]);
  useEffect(() => {
    if (error)   { const t = setTimeout(() => setError(''),   6000); return () => clearTimeout(t); }
  }, [error]);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    setError('');
    try {
      await apiService.cancelBooking(id);
      setMessage('Booking cancelled successfully.');
      fetchBookings();
    } catch (err) {
      setError(err.message);
    }
  };

  const openEdit = (booking) => {
    setEditState({
      open: true,
      bookingId: booking.id,
      originalStatus: booking.status,
      form: {
        resourceId: booking.resourceId || '',
        startTime: toDateTimeLocal(booking.startTime),
        endTime: toDateTimeLocal(booking.endTime),
        purpose: booking.purpose || '',
        attendees: booking.attendees ? String(booking.attendees) : '',
      },
      errors: {},
      loading: false,
    });
    setError('');
    setMessage('');
  };

  const closeEdit = () => {
    setEditState({
      open: false,
      bookingId: null,
      originalStatus: null,
      form: { resourceId: '', startTime: '', endTime: '', purpose: '', attendees: '' },
      errors: {},
      loading: false,
    });
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditState(prev => ({
      ...prev,
      form: { ...prev.form, [name]: value },
      errors: { ...prev.errors, [name]: '' },
    }));
  };

  const validateEdit = () => {
    const currentForm = editState.form;
    const validationErrors = {};
    const now = new Date();
    const selectedResource = resources.find(r => r.id === currentForm.resourceId);

    if (!currentForm.resourceId) validationErrors.resourceId = 'Please select a resource.';
    if (!currentForm.startTime) {
      validationErrors.startTime = 'Start time is required.';
    } else if (new Date(currentForm.startTime) <= now) {
      validationErrors.startTime = 'Start time must be in the future.';
    }
    if (!currentForm.endTime) {
      validationErrors.endTime = 'End time is required.';
    } else if (currentForm.startTime && new Date(currentForm.endTime) <= new Date(currentForm.startTime)) {
      validationErrors.endTime = 'End time must be after start time.';
    }
    if (!currentForm.purpose.trim()) validationErrors.purpose = 'Purpose is required.';
    const attendeesNum = parseInt(currentForm.attendees, 10);
    if (!currentForm.attendees || Number.isNaN(attendeesNum) || attendeesNum < 1) {
      validationErrors.attendees = 'Attendees must be at least 1.';
    } else if (selectedResource?.capacity && attendeesNum > selectedResource.capacity) {
      validationErrors.attendees = `Exceeds resource capacity of ${selectedResource.capacity}.`;
    }

    return validationErrors;
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateEdit();
    if (Object.keys(validationErrors).length > 0) {
      setEditState(prev => ({ ...prev, errors: validationErrors }));
      return;
    }

    try {
      setEditState(prev => ({ ...prev, loading: true }));
      await apiService.updateBooking(editState.bookingId, {
        userId: user.userId,
        resourceId: editState.form.resourceId,
        startTime: editState.form.startTime,
        endTime: editState.form.endTime,
        purpose: editState.form.purpose,
        attendees: parseInt(editState.form.attendees, 10),
      });

      if (editState.originalStatus === 'APPROVED') {
        setMessage('Booking updated and sent back to admin as PENDING for re-approval.');
      } else {
        setMessage('Booking details updated successfully.');
      }
      closeEdit();
      fetchBookings();
    } catch (err) {
      setError(err.message);
      setEditState(prev => ({ ...prev, loading: false }));
    }
  };

  const filtered = statusFilter ? bookings.filter(b => b.status === statusFilter) : bookings;

  const counts = bookings.reduce((acc, b) => {
    acc[b.status] = (acc[b.status] || 0) + 1;
    return acc;
  }, {});

  const statusColors = {
    PENDING:   { bg: 'linear-gradient(135deg, #fef3c7, #fde68a)', color: '#92400e' },
    APPROVED:  { bg: 'linear-gradient(135deg, #d1fae5, #a7f3d0)', color: '#065f46' },
    REJECTED:  { bg: 'linear-gradient(135deg, #fee2e2, #fecaca)', color: '#991b1b' },
    CANCELLED: { bg: 'linear-gradient(135deg, #f3f4f6, #e5e7eb)', color: '#4b5563' },
  };

  return (
    <div className="page">
      <h2 className="page-header">📋 My Bookings</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
        Logged in as <strong>{user?.name || user?.email}</strong>
      </p>

      {/* Summary badges */}
      {bookings.length > 0 && (
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
          {['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'].map(s =>
            counts[s] ? (
              <span key={s} onClick={() => setStatusFilter(statusFilter === s ? '' : s)}
                style={{
                  padding: '0.35rem 0.9rem', borderRadius: '9999px', fontSize: '0.8rem',
                  fontWeight: 600, cursor: 'pointer', border: '2px solid',
                  borderColor: statusFilter === s ? 'var(--primary)' : 'transparent',
                  background: statusColors[s].bg, color: statusColors[s].color,
                  transition: 'all 0.2s ease',
                  boxShadow: statusFilter === s ? '0 0 0 3px rgba(99,102,241,0.15)' : 'none',
                }}>
                {s} ({counts[s]})
              </span>
            ) : null
          )}
          {statusFilter && (
            <button onClick={() => setStatusFilter('')}
              style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.82rem', textDecoration: 'underline', fontWeight: 500 }}>
              Clear filter
            </button>
          )}
        </div>
      )}

      {message && <div className="alert alert-success">{message}</div>}
      {error   && <div className="alert alert-error">{error}</div>}

      {editState.open && (
        <form onSubmit={handleEditSubmit} className="card" style={{ marginBottom: '1rem' }}>
          <h3 style={{ marginTop: 0 }}>✏️ Edit Booking</h3>
          <div className="form-group">
            <label className="form-label">Resource *</label>
            <select name="resourceId" value={editState.form.resourceId} onChange={handleEditChange} className="form-select">
              <option value="">— Select a bookable resource —</option>
              {resources.map(r => (
                <option key={r.id} value={r.id}>
                  {r.name} · {r.type?.replace(/_/g, ' ')} · 📍 {r.location}{r.capacity ? ` · 👥 ${r.capacity}` : ''}
                </option>
              ))}
            </select>
            {editState.errors.resourceId && <span className="validation-error">{editState.errors.resourceId}</span>}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Start Date &amp; Time *</label>
              <input type="datetime-local" name="startTime" value={editState.form.startTime} onChange={handleEditChange}
                className="form-input" min={new Date().toISOString().slice(0, 16)} />
              {editState.errors.startTime && <span className="validation-error">{editState.errors.startTime}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">End Date &amp; Time *</label>
              <input type="datetime-local" name="endTime" value={editState.form.endTime} onChange={handleEditChange}
                className="form-input" min={editState.form.startTime || new Date().toISOString().slice(0, 16)} />
              {editState.errors.endTime && <span className="validation-error">{editState.errors.endTime}</span>}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Purpose *</label>
            <input type="text" name="purpose" value={editState.form.purpose} onChange={handleEditChange}
              className="form-input" placeholder="e.g. Team meeting, Lecture, Lab session..." />
            {editState.errors.purpose && <span className="validation-error">{editState.errors.purpose}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Number of Attendees *</label>
            <input type="number" name="attendees" value={editState.form.attendees} onChange={handleEditChange}
              className="form-input" placeholder="e.g. 15" min="1" />
            {editState.errors.attendees && <span className="validation-error">{editState.errors.attendees}</span>}
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'flex-end' }}>
            <button type="button" className="btn" style={{ background: '#6b7280' }} onClick={closeEdit}>Cancel</button>
            <button type="submit" className="btn" disabled={editState.loading}>
              {editState.loading ? '⏳ Updating...' : 'Update Booking'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="loading-text">Loading your bookings...</p>
      ) : (
        <BookingList bookings={filtered} onCancel={handleCancel} onEdit={openEdit} showActions />
      )}
    </div>
  );
};

export default MyBookings;

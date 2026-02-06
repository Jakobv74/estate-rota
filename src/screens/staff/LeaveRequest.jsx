import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useApi } from '../../hooks/useApi';
import { LEAVE_TYPES } from '../../utils/theme';
import Card from '../../components/Card';
import Btn from '../../components/Btn';

const QUICK_DAYS = [0.5, 1, 1.5, 2, 3, 5];

export default function LeaveRequest() {
  const { user } = useAuth();
  const { post } = useApi();
  const navigate = useNavigate();

  const [type, setType] = useState('Holiday');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [days, setDays] = useState(1);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const remaining = user?.remaining ?? 0;
  const overBalance = days > remaining;

  async function handleSubmit() {
    if (!startDate || !endDate) {
      setError('Please select start and end dates.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await post('submitLeave', { type, startDate, endDate, days, notes });
      setSuccess(true);
    } catch (err) {
      setError(err?.message || 'Failed to submit leave request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <div
        style={{
          minHeight: '80dvh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: 64, marginBottom: 16 }}>✅</div>
        <h2 style={{ margin: '0 0 8px', fontWeight: 900, fontSize: '1.4rem' }}>
          Leave request submitted!
        </h2>
        <p style={{ color: 'var(--text-muted, #8B7D6B)', marginBottom: 32 }}>
          You'll be notified once it's reviewed.
        </p>
        <Btn variant="primary" onClick={() => navigate('/staff/home')} style={{ minHeight: 48 }}>
          Back to Home
        </Btn>
      </div>
    );
  }

  const pillStyle = (active) => ({
    minHeight: 48,
    padding: '10px 16px',
    borderRadius: 999,
    border: active ? 'none' : '2px solid var(--border, #E5DDD3)',
    backgroundColor: active ? 'var(--accent, #4A7C59)' : '#fff',
    color: active ? '#fff' : 'var(--text, #2C2416)',
    fontWeight: 700,
    fontSize: '0.85rem',
    cursor: 'pointer',
    transition: 'all 0.15s',
  });

  const inputStyle = {
    width: '100%',
    minHeight: 48,
    padding: '12px 14px',
    borderRadius: 12,
    border: '2px solid var(--border, #E5DDD3)',
    fontSize: '0.95rem',
    fontFamily: 'inherit',
    backgroundColor: '#fff',
    boxSizing: 'border-box',
  };

  return (
    <div style={{ padding: 20, paddingBottom: 100, maxWidth: 600, margin: '0 auto' }}>
      <h1 style={{ margin: '0 0 24px', fontSize: '1.5rem', fontWeight: 900 }}>Request Leave</h1>

      {/* Leave type pills */}
      <label style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 8, display: 'block' }}>
        Leave Type
      </label>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 24 }}>
        {LEAVE_TYPES.map((t) => (
          <button key={t} style={pillStyle(type === t)} onClick={() => setType(t)}>
            {t}
          </button>
        ))}
      </div>

      {/* Dates */}
      <label style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 8, display: 'block' }}>
        Dates
      </label>
      <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
        <div style={{ flex: 1 }}>
          <label style={{ fontSize: '0.8rem', color: 'var(--text-muted, #8B7D6B)', marginBottom: 4, display: 'block' }}>
            Start
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            style={inputStyle}
          />
        </div>
        <div style={{ flex: 1 }}>
          <label style={{ fontSize: '0.8rem', color: 'var(--text-muted, #8B7D6B)', marginBottom: 4, display: 'block' }}>
            End
          </label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            style={inputStyle}
          />
        </div>
      </div>

      {/* Days */}
      <label style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 8, display: 'block' }}>
        Days
      </label>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        {QUICK_DAYS.map((d) => (
          <button
            key={d}
            style={{
              minHeight: 48,
              minWidth: 48,
              padding: '10px 14px',
              borderRadius: 12,
              border: days === d ? 'none' : '2px solid var(--border, #E5DDD3)',
              backgroundColor: days === d ? 'var(--accent, #4A7C59)' : '#fff',
              color: days === d ? '#fff' : 'var(--text, #2C2416)',
              fontWeight: 700,
              fontSize: '0.95rem',
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
            onClick={() => setDays(d)}
          >
            {d}
          </button>
        ))}
      </div>
      <input
        type="number"
        step="0.5"
        min="0.5"
        value={days}
        onChange={(e) => setDays(parseFloat(e.target.value) || 0.5)}
        style={{ ...inputStyle, marginBottom: 24 }}
        placeholder="Custom days"
      />

      {/* Notes */}
      <label style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 8, display: 'block' }}>
        Notes <span style={{ fontWeight: 400, color: 'var(--text-muted, #8B7D6B)' }}>(optional)</span>
      </label>
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        rows={3}
        placeholder="Any additional details..."
        style={{
          ...inputStyle,
          resize: 'vertical',
          minHeight: 80,
          marginBottom: 24,
        }}
      />

      {/* Balance reminder */}
      <Card
        style={{
          backgroundColor: overBalance ? 'var(--red-bg, #FDECEA)' : 'var(--green-bg, #E8F5E9)',
          borderColor: overBalance ? 'var(--red, #C0392B)' : 'var(--green, #27AE60)',
          marginBottom: 24,
        }}
      >
        <div
          style={{
            fontWeight: 700,
            fontSize: '0.9rem',
            color: overBalance ? 'var(--red, #C0392B)' : 'var(--green, #27AE60)',
          }}
        >
          {overBalance
            ? `Warning: You only have ${remaining} days remaining`
            : `You have ${remaining} days remaining`}
        </div>
      </Card>

      {/* Error */}
      {error && (
        <div
          style={{
            padding: 12,
            borderRadius: 12,
            backgroundColor: 'var(--red-bg, #FDECEA)',
            color: 'var(--red, #C0392B)',
            fontSize: '0.9rem',
            fontWeight: 600,
            marginBottom: 16,
          }}
        >
          {error}
        </div>
      )}

      {/* Submit */}
      <Btn
        variant="primary"
        fullWidth
        onClick={handleSubmit}
        disabled={submitting}
        style={{ minHeight: 52 }}
      >
        {submitting ? 'Submitting...' : 'Submit Leave Request'}
      </Btn>
    </div>
  );
}

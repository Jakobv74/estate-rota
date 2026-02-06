import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useApi } from '../../hooks/useApi';
import { BLOCKS } from '../../utils/theme';
import Card from '../../components/Card';
import Btn from '../../components/Btn';

export default function SwapCover() {
  const { user } = useAuth();
  const { get, post } = useApi();
  const navigate = useNavigate();

  const [swapType, setSwapType] = useState('Swap');
  const [myDate, setMyDate] = useState('');
  const [myBlock, setMyBlock] = useState('Full Day');
  const [targetEmail, setTargetEmail] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [notes, setNotes] = useState('');
  const [team, setTeam] = useState([]);
  const [teamLoading, setTeamLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function loadTeam() {
      try {
        const data = await get('getStaffList');
        if (cancelled) return;
        const filtered = Array.isArray(data)
          ? data.filter((m) => m.email !== user?.email)
          : [];
        setTeam(filtered);
      } catch (err) {
        console.error('Failed to load team:', err);
      } finally {
        if (!cancelled) setTeamLoading(false);
      }
    }
    loadTeam();
    return () => { cancelled = true; };
  }, []);

  async function handleSubmit() {
    if (!myDate || !targetEmail) {
      setError('Please select a date and team member.');
      return;
    }
    if (swapType === 'Swap' && !targetDate) {
      setError('Please select their shift date for the swap.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await post('submitSwap', {
        type: swapType,
        myDate,
        myBlock,
        targetEmail,
        targetDate: swapType === 'Swap' ? targetDate : undefined,
        notes,
      });
      setSuccess(true);
    } catch (err) {
      setError(err?.message || 'Failed to submit. Please try again.');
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
          {swapType} request submitted!
        </h2>
        <p style={{ color: 'var(--text-muted, #8B7D6B)', marginBottom: 32 }}>
          Your colleague will be notified.
        </p>
        <Btn variant="primary" onClick={() => navigate('/staff/home')} style={{ minHeight: 48 }}>
          Back to Home
        </Btn>
      </div>
    );
  }

  const toggleBtnStyle = (active) => ({
    flex: 1,
    minHeight: 56,
    borderRadius: 14,
    border: active ? 'none' : '2px solid var(--border, #E5DDD3)',
    backgroundColor: active ? 'var(--accent, #4A7C59)' : '#fff',
    color: active ? '#fff' : 'var(--text, #2C2416)',
    fontWeight: 800,
    fontSize: '1rem',
    cursor: 'pointer',
    transition: 'all 0.15s',
  });

  const blockPillStyle = (active) => ({
    minHeight: 48,
    padding: '10px 18px',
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

  const memberBtnStyle = (active) => ({
    minHeight: 48,
    padding: '10px 16px',
    borderRadius: 12,
    border: active ? 'none' : '2px solid var(--border, #E5DDD3)',
    backgroundColor: active ? 'var(--accent, #4A7C59)' : '#fff',
    color: active ? '#fff' : 'var(--text, #2C2416)',
    fontWeight: 700,
    fontSize: '0.85rem',
    cursor: 'pointer',
    transition: 'all 0.15s',
  });

  return (
    <div style={{ padding: 20, paddingBottom: 100, maxWidth: 600, margin: '0 auto' }}>
      <h1 style={{ margin: '0 0 24px', fontSize: '1.5rem', fontWeight: 900 }}>Swap / Cover</h1>

      {/* Type toggle */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
        <button style={toggleBtnStyle(swapType === 'Swap')} onClick={() => setSwapType('Swap')}>
          🔄 Swap
        </button>
        <button style={toggleBtnStyle(swapType === 'Cover')} onClick={() => setSwapType('Cover')}>
          🤝 Cover
        </button>
      </div>

      {/* Explanation card */}
      <Card
        style={{
          backgroundColor: 'var(--blue-bg, #E3F2FD)',
          borderColor: 'var(--blue, #2E86AB)',
          marginBottom: 24,
        }}
      >
        <div style={{ fontSize: '0.85rem', color: 'var(--blue, #2E86AB)', fontWeight: 600 }}>
          {swapType === 'Swap'
            ? 'Exchange your shift with a colleague'
            : 'Ask someone to cover your shift'}
        </div>
      </Card>

      {/* Your shift date */}
      <label style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 8, display: 'block' }}>
        Your Shift Date
      </label>
      <input
        type="date"
        value={myDate}
        onChange={(e) => setMyDate(e.target.value)}
        style={{ ...inputStyle, marginBottom: 20 }}
      />

      {/* Block selector */}
      <label style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 8, display: 'block' }}>
        Block
      </label>
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {BLOCKS.map((b) => (
          <button key={b} style={blockPillStyle(myBlock === b)} onClick={() => setMyBlock(b)}>
            {b}
          </button>
        ))}
      </div>

      {/* Team member selector */}
      <label style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 8, display: 'block' }}>
        Who
      </label>
      {teamLoading ? (
        <p style={{ color: 'var(--text-muted, #8B7D6B)', fontSize: '0.9rem', marginBottom: 24 }}>
          Loading team...
        </p>
      ) : team.length === 0 ? (
        <p style={{ color: 'var(--text-muted, #8B7D6B)', fontSize: '0.9rem', marginBottom: 24 }}>
          No team members found
        </p>
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 24 }}>
          {team.map((m) => (
            <button
              key={m.email}
              style={memberBtnStyle(targetEmail === m.email)}
              onClick={() => setTargetEmail(m.email)}
            >
              {m.name || m.email}
            </button>
          ))}
        </div>
      )}

      {/* Their shift date (Swap only) */}
      {swapType === 'Swap' && (
        <>
          <label style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 8, display: 'block' }}>
            Their Shift Date
          </label>
          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            style={{ ...inputStyle, marginBottom: 24 }}
          />
        </>
      )}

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
        {submitting ? 'Submitting...' : `Submit ${swapType} Request`}
      </Btn>
    </div>
  );
}

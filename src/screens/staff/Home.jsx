import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useApi } from '../../hooks/useApi';
import { STATUS_MAP } from '../../utils/theme';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import SectionTitle from '../../components/SectionTitle';

export default function Home() {
  const { user } = useAuth();
  const { get } = useApi();
  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [todayShift, setTodayShift] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [reqData, shiftData] = await Promise.all([
          get('getMyRequests'),
          get('getMyShifts'),
        ]);
        if (cancelled) return;

        setRequests(Array.isArray(reqData) ? reqData.slice(0, 3) : []);

        if (Array.isArray(shiftData)) {
          const todayStr = new Date().toISOString().split('T')[0];
          const match = shiftData.find((s) => s.date === todayStr);
          setTodayShift(match || null);
        }
      } catch (err) {
        console.error('Home load error:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  const firstName = user?.name?.split(' ')[0] || 'there';
  const today = new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const entitlement = user?.entitlement ?? 0;
  const used = user?.used ?? 0;
  const pending = user?.pending ?? 0;
  const remaining = user?.remaining ?? 0;
  const usedPct = entitlement > 0 ? ((used + pending) / entitlement) * 100 : 0;

  return (
    <div style={{ padding: 20, paddingBottom: 100, maxWidth: 600, margin: '0 auto' }}>
      {/* Greeting */}
      <h1 style={{ margin: 0, fontSize: '1.6rem', fontWeight: 900 }}>
        Hi {firstName} 👋
      </h1>
      <p
        style={{
          margin: '4px 0 20px',
          fontSize: '0.9rem',
          color: 'var(--text-muted, #8B7D6B)',
          fontWeight: 500,
        }}
      >
        {today}
      </p>

      {/* Holiday balance */}
      <div
        style={{
          background: 'linear-gradient(135deg, #27AE60 0%, #4A7C59 100%)',
          borderRadius: 16,
          padding: 24,
          color: '#fff',
          marginBottom: 20,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontSize: '2.8rem', fontWeight: 900, lineHeight: 1 }}>
              {remaining}
            </div>
            <div style={{ fontSize: '0.85rem', opacity: 0.9, marginTop: 4, fontWeight: 600 }}>
              days remaining
            </div>
          </div>
          <div style={{ textAlign: 'right', fontSize: '0.8rem', opacity: 0.85, lineHeight: 1.6 }}>
            <div>{used} used</div>
            <div>{pending} pending</div>
            <div>{entitlement} total</div>
          </div>
        </div>
        {/* Progress bar */}
        <div
          style={{
            marginTop: 16,
            height: 8,
            borderRadius: 4,
            backgroundColor: 'rgba(255,255,255,0.3)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${Math.min(usedPct, 100)}%`,
              background: 'rgba(255,255,255,0.8)',
              borderRadius: 4,
              transition: 'width 0.4s ease',
            }}
          />
        </div>
      </div>

      {/* Quick actions */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
        <Card
          onClick={() => navigate('/staff/leave')}
          style={{
            flex: 1,
            textAlign: 'center',
            padding: 16,
          }}
        >
          <div style={{ fontSize: 28, marginBottom: 4 }}>🏖️</div>
          <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>Request Leave</div>
        </Card>
        <Card
          onClick={() => navigate('/staff/swap')}
          style={{
            flex: 1,
            textAlign: 'center',
            padding: 16,
          }}
        >
          <div style={{ fontSize: 28, marginBottom: 4 }}>🔄</div>
          <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>Swap Shift</div>
        </Card>
      </div>

      {/* Today's shift */}
      {todayShift && (
        <div style={{ marginBottom: 24 }}>
          <SectionTitle title="Today's Shift" />
          <Card style={{ marginTop: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <Badge color="green">{todayShift.block}</Badge>
                <div
                  style={{
                    marginTop: 8,
                    fontSize: '0.9rem',
                    color: 'var(--text-muted, #8B7D6B)',
                    fontWeight: 500,
                  }}
                >
                  {todayShift.area || 'No area assigned'}
                </div>
              </div>
              {todayShift.hours && (
                <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--accent, #4A7C59)' }}>
                  {todayShift.hours}h
                </div>
              )}
            </div>
          </Card>
        </div>
      )}

      {/* Recent requests */}
      <SectionTitle
        title="Recent Requests"
        action={
          <span
            onClick={() => navigate('/staff/requests')}
            style={{
              fontSize: '0.85rem',
              fontWeight: 700,
              color: 'var(--accent, #4A7C59)',
              cursor: 'pointer',
            }}
          >
            View all
          </span>
        }
      />

      <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {loading ? (
          <p style={{ color: 'var(--text-muted, #8B7D6B)', fontSize: '0.9rem' }}>Loading...</p>
        ) : requests.length === 0 ? (
          <p style={{ color: 'var(--text-muted, #8B7D6B)', fontSize: '0.9rem' }}>
            No recent requests
          </p>
        ) : (
          requests.map((req, i) => {
            const status = STATUS_MAP[req.status] || STATUS_MAP.Pending;
            return (
              <Card
                key={req.requestId || i}
                style={{ borderLeft: `4px solid`, borderLeftColor: `var(--${status.color}, #D4850A)` }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span>{status.emoji}</span>
                    <Badge color={status.color}>{req.type}</Badge>
                  </div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted, #8B7D6B)' }}>
                    {req.days ? `${req.days}d` : ''}
                  </span>
                </div>
                <div
                  style={{
                    marginTop: 6,
                    fontSize: '0.85rem',
                    color: 'var(--text-muted, #8B7D6B)',
                  }}
                >
                  {req.startDate}
                  {req.endDate && req.endDate !== req.startDate ? ` - ${req.endDate}` : ''}
                </div>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import StatCard from '../../components/StatCard';
import SectionTitle from '../../components/SectionTitle';

export default function Today() {
  const { get } = useApi();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    get('getTodayOverview')
      .then((res) => setData(res))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="screen fade-in" style={{ textAlign: 'center', paddingTop: 60 }}>
        <div style={{ fontSize: '2rem', marginBottom: 12 }}>{'\u23F3'}</div>
        <div style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Loading today...</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="screen fade-in" style={{ textAlign: 'center', paddingTop: 60 }}>
        <div style={{ fontSize: '2rem', marginBottom: 12 }}>{'\u26A0\uFE0F'}</div>
        <div style={{ color: 'var(--text-muted)', fontWeight: 600 }}>
          Could not load today's overview. Try again later.
        </div>
      </div>
    );
  }

  const working = data.working || [];
  const off = data.off || [];
  const alerts = data.alerts || [];
  const pendingCount = data.pendingRequests ?? 0;

  const alertBg = (severity) => {
    if (severity === 'red') return 'var(--red-bg, #FDEDEC)';
    if (severity === 'amber') return 'var(--amber-bg, #FEF5E7)';
    return 'var(--green-bg, #E8F8E9)';
  };

  const alertBorder = (severity) => {
    if (severity === 'red') return 'var(--red, #C0392B)';
    if (severity === 'amber') return 'var(--amber, #D4850A)';
    return 'var(--green, #27AE60)';
  };

  const alertEmoji = (severity) => {
    if (severity === 'red') return '\uD83D\uDD34';
    if (severity === 'amber') return '\u26A0\uFE0F';
    return '\u2705';
  };

  return (
    <div className="screen fade-in">
      <SectionTitle title="Today" />

      {/* Stat Cards */}
      <div style={{ display: 'flex', gap: 12 }}>
        <div style={{ flex: 1 }}>
          <StatCard value={working.length} label="Working" color="var(--green, #27AE60)" />
        </div>
        <div style={{ flex: 1 }}>
          <StatCard value={off.length} label="Off" color="var(--red, #C0392B)" />
        </div>
        <div style={{ flex: 1 }}>
          <StatCard value={pendingCount} label="Pending Requests" color="var(--amber, #D4850A)" />
        </div>
      </div>

      {/* Alerts */}
      {alerts.length > 0 && (
        <>
          <SectionTitle title="Alerts" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {alerts.map((alert, i) => (
              <Card
                key={i}
                style={{
                  background: alertBg(alert.severity),
                  borderLeft: `4px solid ${alertBorder(alert.severity)}`,
                  padding: 14,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 10,
                    fontSize: '0.95rem',
                    fontWeight: 600,
                    lineHeight: 1.5,
                  }}
                >
                  <span style={{ fontSize: '1.2rem', flexShrink: 0 }}>
                    {alertEmoji(alert.severity)}
                  </span>
                  <span>{alert.message}</span>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      {/* Who's Working */}
      <SectionTitle title="Who's Working" />
      {working.length === 0 ? (
        <Card>
          <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 16, fontWeight: 600 }}>
            No one is scheduled to work today.
          </div>
        </Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {working.map((person, i) => (
            <Card key={i} style={{ padding: 16 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                <div>
                  <div style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: 4 }}>
                    {person.name}
                  </div>
                  {person.area && (
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                      {person.area}
                    </div>
                  )}
                </div>
                <Badge color={person.block === 'AM' ? 'blue' : person.block === 'PM' ? 'amber' : 'green'}>
                  {person.block || 'Full Day'}
                </Badge>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Who's Off */}
      <SectionTitle title="Who's Off" />
      {off.length === 0 ? (
        <Card>
          <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 16, fontWeight: 600 }}>
            {'\u2705'} Nobody is off today. Full team available!
          </div>
        </Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {off.map((person, i) => (
            <Card key={i} style={{ padding: 16 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>{person.name}</div>
                <Badge
                  color={
                    person.reason === 'Sick'
                      ? 'red'
                      : person.reason === 'Holiday'
                      ? 'green'
                      : person.reason === 'Personal'
                      ? 'blue'
                      : 'grey'
                  }
                >
                  {person.reason || 'Off'}
                </Badge>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

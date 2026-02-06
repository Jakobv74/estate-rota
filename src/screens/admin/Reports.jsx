import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';
import Card from '../../components/Card';
import StatCard from '../../components/StatCard';
import Btn from '../../components/Btn';
import SectionTitle from '../../components/SectionTitle';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function barColor(used, total) {
  if (total === 0) return 'var(--green, #27AE60)';
  const pct = used / total;
  if (pct > 0.8) return 'var(--red, #C0392B)';
  if (pct > 0.6) return 'var(--amber, #D4850A)';
  return 'var(--green, #27AE60)';
}

export default function Reports() {
  const { get } = useApi();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    get('getReports', { month: month + 1, year })
      .then((res) => setData(res))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [month, year]);

  const goBack = () => {
    if (month === 0) {
      setMonth(11);
      setYear(year - 1);
    } else {
      setMonth(month - 1);
    }
  };

  const goForward = () => {
    if (month === 11) {
      setMonth(0);
      setYear(year + 1);
    } else {
      setMonth(month + 1);
    }
  };

  if (loading) {
    return (
      <div className="screen fade-in" style={{ textAlign: 'center', paddingTop: 60 }}>
        <div style={{ fontSize: '2rem', marginBottom: 12 }}>{'\u23F3'}</div>
        <div style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Loading reports...</div>
      </div>
    );
  }

  const approved = data?.approved ?? 0;
  const rejected = data?.rejected ?? 0;
  const pending = data?.pending ?? 0;
  const cancelled = data?.cancelled ?? 0;
  const sickDays = data?.sickDays ?? 0;
  const swaps = data?.swaps ?? 0;
  const balances = data?.balances || [];

  return (
    <div className="screen fade-in">
      {/* Month navigation */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 4,
        }}
      >
        <Btn variant="ghost" onClick={goBack} style={{ minHeight: 48, minWidth: 48, fontSize: '1.3rem' }}>
          {'\u2190'}
        </Btn>
        <h2 style={{ margin: 0, fontWeight: 900, fontSize: '1.2rem' }}>
          {MONTH_NAMES[month]} {year}
        </h2>
        <Btn variant="ghost" onClick={goForward} style={{ minHeight: 48, minWidth: 48, fontSize: '1.3rem' }}>
          {'\u2192'}
        </Btn>
      </div>

      {/* 2x2 Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <StatCard value={approved} label="Approved" color="var(--green, #27AE60)" />
        <StatCard value={rejected} label="Rejected" color="var(--red, #C0392B)" />
        <StatCard value={pending} label="Pending" color="var(--amber, #D4850A)" />
        <StatCard value={cancelled} label="Cancelled" color="var(--text-muted, #8B7D6B)" />
      </div>

      {/* Additional stats */}
      <div style={{ display: 'flex', gap: 12 }}>
        <Card style={{ flex: 1, textAlign: 'center' }}>
          <div style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--red)' }}>{sickDays}</div>
          <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', marginTop: 4 }}>
            Sick Days
          </div>
        </Card>
        <Card style={{ flex: 1, textAlign: 'center' }}>
          <div style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--blue)' }}>{swaps}</div>
          <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', marginTop: 4 }}>
            Swaps
          </div>
        </Card>
      </div>

      {/* Holiday Balances */}
      {balances.length > 0 && (
        <>
          <SectionTitle title="Holiday Balances" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {balances.map((person, i) => {
              const used = person.used ?? 0;
              const total = person.entitlement ?? 1;
              const pct = total > 0 ? Math.min((used / total) * 100, 100) : 0;
              const color = barColor(used, total);

              return (
                <Card key={i} style={{ padding: 14 }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 8,
                    }}
                  >
                    <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{person.name}</span>
                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                      {used} of {total} days used
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div
                    style={{
                      width: '100%',
                      height: 12,
                      borderRadius: 6,
                      backgroundColor: 'var(--bg, #F5F0EB)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${pct}%`,
                        height: '100%',
                        borderRadius: 6,
                        backgroundColor: color,
                        transition: 'width 0.4s ease',
                      }}
                    />
                  </div>
                </Card>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

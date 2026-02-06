import { useState, useEffect, useMemo } from 'react';
import { useApi } from '../../hooks/useApi';
import Card from '../../components/Card';
import Btn from '../../components/Btn';
import SectionTitle from '../../components/SectionTitle';

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const LEGEND = [
  { color: 'var(--green, #27AE60)', label: 'Approved Leave' },
  { color: 'var(--amber, #D4850A)', label: 'Pending' },
  { color: 'var(--blue, #2E86AB)', label: 'Personal' },
  { color: 'var(--red, #C0392B)', label: 'Sick' },
];

function getMonthGrid(year, month) {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();

  // Monday = 0, Sunday = 6
  let startDow = firstDay.getDay() - 1;
  if (startDow < 0) startDow = 6;

  const cells = [];

  // Blanks before first day
  for (let i = 0; i < startDow; i++) {
    cells.push(null);
  }

  // Days in month
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(d);
  }

  // Pad to fill last week
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }

  return cells;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export default function Calendar() {
  const { get } = useApi();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    get('getTeamCalendar', { month: month + 1, year })
      .then((data) => setEvents(data.events || data || []))
      .catch(() => setEvents([]))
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

  const cells = useMemo(() => getMonthGrid(year, month), [year, month]);

  const todayDate = now.getDate();
  const todayMonth = now.getMonth();
  const todayYear = now.getFullYear();
  const isCurrentMonth = month === todayMonth && year === todayYear;

  // Build lookup: day number -> list of events
  const dayEventsMap = useMemo(() => {
    const map = {};
    events.forEach((ev) => {
      const days = ev.days || [];
      days.forEach((d) => {
        if (!map[d]) map[d] = [];
        map[d].push(ev);
      });
      // Also handle single-day with .day property
      if (ev.day && !ev.days) {
        if (!map[ev.day]) map[ev.day] = [];
        map[ev.day].push(ev);
      }
    });
    return map;
  }, [events]);

  const dotColor = (type, status) => {
    if (type === 'Sick') return 'var(--red, #C0392B)';
    if (type === 'Personal') return 'var(--blue, #2E86AB)';
    if (status === 'Pending') return 'var(--amber, #D4850A)';
    return 'var(--green, #27AE60)';
  };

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

      {/* Calendar grid */}
      <Card style={{ padding: 10, overflow: 'hidden' }}>
        {/* Day labels */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2 }}>
          {DAY_LABELS.map((d) => (
            <div
              key={d}
              style={{
                textAlign: 'center',
                fontWeight: 800,
                fontSize: '0.75rem',
                color: 'var(--text-muted)',
                padding: '6px 0',
              }}
            >
              {d}
            </div>
          ))}
        </div>

        {/* Day cells */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontWeight: 600 }}>
            Loading...
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2 }}>
            {cells.map((day, idx) => {
              if (day === null) {
                return <div key={`blank-${idx}`} style={{ minHeight: 60 }} />;
              }

              const isToday = isCurrentMonth && day === todayDate;
              const dayEvents = dayEventsMap[day] || [];

              return (
                <div
                  key={day}
                  style={{
                    minHeight: 60,
                    border: isToday ? '2px solid var(--accent, #4A7C59)' : '1px solid var(--border, #E5DDD3)',
                    borderRadius: 8,
                    padding: 4,
                    backgroundColor: isToday ? 'var(--accent-light)' : 'transparent',
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: isToday ? 900 : 600,
                      color: isToday ? 'var(--accent)' : 'var(--text)',
                      marginBottom: 2,
                    }}
                  >
                    {day}
                  </div>

                  {/* Events in cell */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 1, flex: 1 }}>
                    {dayEvents.slice(0, 3).map((ev, ei) => (
                      <div
                        key={ei}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 3,
                        }}
                      >
                        <span
                          style={{
                            width: 6,
                            height: 6,
                            borderRadius: '50%',
                            backgroundColor: dotColor(ev.type, ev.status),
                            flexShrink: 0,
                          }}
                        />
                        <span
                          style={{
                            fontSize: '0.6rem',
                            fontWeight: 600,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            color: 'var(--text)',
                          }}
                        >
                          {ev.firstName || ev.name?.split(' ')[0] || ''}
                        </span>
                      </div>
                    ))}
                    {dayEvents.length > 3 && (
                      <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                        +{dayEvents.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Legend */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 16,
          justifyContent: 'center',
          padding: '8px 0',
        }}
      >
        {LEGEND.map((item) => (
          <div
            key={item.label}
            style={{ display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                backgroundColor: item.color,
              }}
            />
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

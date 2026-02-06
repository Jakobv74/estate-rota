import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useApi } from '../../hooks/useApi';
import { STATUS_MAP } from '../../utils/theme';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import SectionTitle from '../../components/SectionTitle';

const VIEWS = ['Week', 'Month', 'Leave'];
const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function getMonday(d) {
  const date = new Date(d);
  const day = date.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  date.setDate(date.getDate() + diff);
  return date;
}

function formatDateStr(d) {
  return d.toISOString().split('T')[0];
}

function addDays(d, n) {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

export default function MyRota() {
  const { user } = useAuth();
  const { get } = useApi();

  const [view, setView] = useState('Week');
  const [shifts, setShifts] = useState([]);
  const [requests, setRequests] = useState([]);
  const [teamCalendar, setTeamCalendar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [monthOffset, setMonthOffset] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [shiftData, reqData, teamData] = await Promise.all([
          get('getMyShifts'),
          get('getMyRequests'),
          get('getTeamCalendar'),
        ]);
        if (cancelled) return;
        setShifts(Array.isArray(shiftData) ? shiftData : []);
        setRequests(Array.isArray(reqData) ? reqData : []);
        setTeamCalendar(Array.isArray(teamData) ? teamData : []);
      } catch (err) {
        console.error('MyRota load error:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  const today = new Date();
  const todayStr = formatDateStr(today);

  // Build lookup maps
  const shiftMap = useMemo(() => {
    const m = {};
    shifts.forEach((s) => { m[s.date] = s; });
    return m;
  }, [shifts]);

  const leaveMap = useMemo(() => {
    const m = {};
    requests.forEach((r) => {
      if (r.type === 'Holiday' || r.type === 'Sick' || r.type === 'Personal' || r.type === 'Other') {
        // Mark each date in range
        if (r.startDate) {
          let d = new Date(r.startDate);
          const end = r.endDate ? new Date(r.endDate) : d;
          while (d <= end) {
            m[formatDateStr(d)] = r;
            d = addDays(d, 1);
          }
        }
      }
    });
    return m;
  }, [requests]);

  const pillStyle = (active) => ({
    minHeight: 48,
    flex: 1,
    borderRadius: 999,
    border: active ? 'none' : '2px solid var(--border, #E5DDD3)',
    backgroundColor: active ? 'var(--accent, #4A7C59)' : '#fff',
    color: active ? '#fff' : 'var(--text, #2C2416)',
    fontWeight: 700,
    fontSize: '0.85rem',
    cursor: 'pointer',
    transition: 'all 0.15s',
  });

  if (loading) {
    return (
      <div style={{ padding: 20, maxWidth: 600, margin: '0 auto' }}>
        <h1 style={{ margin: '0 0 24px', fontSize: '1.5rem', fontWeight: 900 }}>My Rota</h1>
        <p style={{ color: 'var(--text-muted, #8B7D6B)', fontSize: '0.9rem' }}>Loading...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: 20, paddingBottom: 100, maxWidth: 600, margin: '0 auto' }}>
      <h1 style={{ margin: '0 0 16px', fontSize: '1.5rem', fontWeight: 900 }}>My Rota</h1>

      {/* View toggle */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {VIEWS.map((v) => (
          <button key={v} style={pillStyle(view === v)} onClick={() => setView(v)}>
            {v}
          </button>
        ))}
      </div>

      {view === 'Week' && <WeekView todayStr={todayStr} shiftMap={shiftMap} leaveMap={leaveMap} />}
      {view === 'Month' && (
        <MonthView
          todayStr={todayStr}
          shiftMap={shiftMap}
          leaveMap={leaveMap}
          monthOffset={monthOffset}
          setMonthOffset={setMonthOffset}
          requests={requests}
        />
      )}
      {view === 'Leave' && (
        <LeaveView user={user} requests={requests} teamCalendar={teamCalendar} />
      )}
    </div>
  );
}

/* =================== WEEK VIEW =================== */
function WeekView({ todayStr, shiftMap, leaveMap }) {
  const monday = getMonday(new Date());

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(monday, i);
    return {
      date: d,
      dateStr: formatDateStr(d),
      dayName: DAY_NAMES[i],
      dayNum: d.getDate(),
    };
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {days.map((day) => {
        const shift = shiftMap[day.dateStr];
        const leave = leaveMap[day.dateStr];
        const isToday = day.dateStr === todayStr;

        if (leave) {
          return (
            <Card
              key={day.dateStr}
              style={{
                backgroundColor: 'var(--amber-bg, #FFF8E1)',
                borderColor: isToday ? 'var(--accent, #4A7C59)' : undefined,
                borderWidth: isToday ? 2 : undefined,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>
                    {day.dayName} {day.dayNum}
                    {isToday && <span style={{ color: 'var(--accent, #4A7C59)', marginLeft: 6 }}>Today</span>}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--amber, #D4850A)', fontWeight: 600, marginTop: 4 }}>
                    {leave.type} Leave
                  </div>
                </div>
                <Badge color="amber">{leave.type}</Badge>
              </div>
            </Card>
          );
        }

        if (shift) {
          return (
            <Card
              key={day.dateStr}
              style={{
                borderColor: isToday ? 'var(--accent, #4A7C59)' : undefined,
                borderWidth: isToday ? 2 : undefined,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>
                    {day.dayName} {day.dayNum}
                    {isToday && <span style={{ color: 'var(--accent, #4A7C59)', marginLeft: 6 }}>Today</span>}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted, #8B7D6B)', marginTop: 4 }}>
                    {shift.area || 'No area assigned'}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Badge color="green">{shift.block}</Badge>
                  {shift.hours && (
                    <span style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--accent, #4A7C59)' }}>
                      {shift.hours}h
                    </span>
                  )}
                </div>
              </div>
            </Card>
          );
        }

        // No shift day
        return (
          <Card
            key={day.dateStr}
            style={{
              opacity: 0.5,
              borderColor: isToday ? 'var(--accent, #4A7C59)' : undefined,
              borderWidth: isToday ? 2 : undefined,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>
                {day.dayName} {day.dayNum}
                {isToday && <span style={{ color: 'var(--accent, #4A7C59)', marginLeft: 6 }}>Today</span>}
              </div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted, #8B7D6B)' }}>No shift</span>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

/* =================== MONTH VIEW =================== */
function MonthView({ todayStr, shiftMap, leaveMap, monthOffset, setMonthOffset, requests }) {
  const baseDate = new Date();
  const viewYear = new Date(baseDate.getFullYear(), baseDate.getMonth() + monthOffset, 1).getFullYear();
  const viewMonth = new Date(baseDate.getFullYear(), baseDate.getMonth() + monthOffset, 1).getMonth();

  const firstDay = new Date(viewYear, viewMonth, 1);
  const lastDay = new Date(viewYear, viewMonth + 1, 0);

  // Monday-start offset: JS getDay() returns 0=Sun. We want Mon=0.
  let startDow = firstDay.getDay() - 1;
  if (startDow < 0) startDow = 6;

  const totalCells = startDow + lastDay.getDate();
  const rows = Math.ceil(totalCells / 7);

  const cells = [];
  for (let i = 0; i < rows * 7; i++) {
    const dayNum = i - startDow + 1;
    if (dayNum < 1 || dayNum > lastDay.getDate()) {
      cells.push(null);
    } else {
      const d = new Date(viewYear, viewMonth, dayNum);
      cells.push({
        dayNum,
        dateStr: formatDateStr(d),
      });
    }
  }

  // Build approved/pending leave lookup
  const approvedLeaveSet = new Set();
  const pendingLeaveSet = new Set();
  requests.forEach((r) => {
    if (!r.startDate) return;
    let d = new Date(r.startDate);
    const end = r.endDate ? new Date(r.endDate) : d;
    while (d <= end) {
      const ds = formatDateStr(d);
      if (r.status === 'Approved') approvedLeaveSet.add(ds);
      if (r.status === 'Pending') pendingLeaveSet.add(ds);
      d = addDays(d, 1);
    }
  });

  const navBtnStyle = {
    minHeight: 48,
    minWidth: 48,
    borderRadius: 12,
    border: '2px solid var(--border, #E5DDD3)',
    backgroundColor: '#fff',
    fontSize: '1.2rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  };

  return (
    <div>
      {/* Month nav */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16,
        }}
      >
        <button style={navBtnStyle} onClick={() => setMonthOffset((o) => o - 1)}>
          ‹
        </button>
        <span style={{ fontWeight: 800, fontSize: '1.1rem' }}>
          {MONTH_NAMES[viewMonth]} {viewYear}
        </span>
        <button style={navBtnStyle} onClick={() => setMonthOffset((o) => o + 1)}>
          ›
        </button>
      </div>

      {/* Day headers */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2, marginBottom: 4 }}>
        {DAY_NAMES.map((d) => (
          <div
            key={d}
            style={{
              textAlign: 'center',
              fontSize: '0.75rem',
              fontWeight: 700,
              color: 'var(--text-muted, #8B7D6B)',
              padding: '6px 0',
            }}
          >
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2 }}>
        {cells.map((cell, i) => {
          if (!cell) {
            return <div key={i} style={{ aspectRatio: '1', padding: 4 }} />;
          }

          const isToday = cell.dateStr === todayStr;
          const hasShift = !!shiftMap[cell.dateStr];
          const hasPending = pendingLeaveSet.has(cell.dateStr);
          const hasApproved = approvedLeaveSet.has(cell.dateStr);

          return (
            <div
              key={i}
              style={{
                aspectRatio: '1',
                borderRadius: 10,
                border: isToday ? '2px solid var(--accent, #4A7C59)' : '1px solid transparent',
                backgroundColor: isToday ? 'var(--green-bg, #E8F5E9)' : 'transparent',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 3,
                padding: 2,
              }}
            >
              <span
                style={{
                  fontSize: '0.8rem',
                  fontWeight: isToday ? 800 : 500,
                  color: isToday ? 'var(--accent, #4A7C59)' : 'var(--text, #2C2416)',
                }}
              >
                {cell.dayNum}
              </span>
              <div style={{ display: 'flex', gap: 3 }}>
                {hasShift && (
                  <div
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      backgroundColor: '#27AE60',
                    }}
                  />
                )}
                {hasPending && (
                  <div
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      backgroundColor: '#D4850A',
                    }}
                  />
                )}
                {hasApproved && (
                  <div
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      backgroundColor: '#27AE60',
                      border: '1px solid #fff',
                    }}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div
        style={{
          display: 'flex',
          gap: 16,
          marginTop: 16,
          justifyContent: 'center',
          fontSize: '0.75rem',
          color: 'var(--text-muted, #8B7D6B)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#27AE60' }} />
          Shift
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#D4850A' }} />
          Pending
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#27AE60', border: '1px solid #ccc' }} />
          Approved
        </div>
      </div>
    </div>
  );
}

/* =================== LEAVE VIEW =================== */
function LeaveView({ user, requests, teamCalendar }) {
  const entitlement = user?.entitlement ?? 0;
  const used = user?.used ?? 0;
  const pending = user?.pending ?? 0;
  const remaining = user?.remaining ?? 0;
  const usedPct = entitlement > 0 ? ((used + pending) / entitlement) * 100 : 0;

  const leaveRequests = requests.filter(
    (r) => r.type === 'Holiday' || r.type === 'Sick' || r.type === 'Personal' || r.type === 'Other'
  );

  // Filter team calendar: only approved Holiday (no sickness for privacy)
  const teamHoliday = teamCalendar.filter(
    (t) => t.status === 'Approved' && t.type === 'Holiday'
  );

  return (
    <div>
      {/* Holiday balance card */}
      <div
        style={{
          background: 'linear-gradient(135deg, #27AE60 0%, #4A7C59 100%)',
          borderRadius: 16,
          padding: 24,
          color: '#fff',
          marginBottom: 24,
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

      {/* Booked leave */}
      <SectionTitle title="My Leave" />
      <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 28 }}>
        {leaveRequests.length === 0 ? (
          <p style={{ color: 'var(--text-muted, #8B7D6B)', fontSize: '0.9rem' }}>No leave booked</p>
        ) : (
          leaveRequests.map((req, i) => {
            const status = STATUS_MAP[req.status] || STATUS_MAP.Pending;
            return (
              <Card key={req.requestId || i}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span>{status.emoji}</span>
                    <Badge color={status.color}>{req.type}</Badge>
                  </div>
                  <span
                    style={{
                      fontSize: '0.85rem',
                      fontWeight: 700,
                      color: 'var(--text-muted, #8B7D6B)',
                    }}
                  >
                    {req.days} day{req.days !== 1 ? 's' : ''}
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

      {/* Team holiday */}
      <SectionTitle title="Team Holiday" />
      <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {teamHoliday.length === 0 ? (
          <p style={{ color: 'var(--text-muted, #8B7D6B)', fontSize: '0.9rem' }}>
            No team holiday to show
          </p>
        ) : (
          teamHoliday.map((t, i) => (
            <Card key={i}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{t.name || t.email}</div>
                  <div
                    style={{
                      fontSize: '0.8rem',
                      color: 'var(--text-muted, #8B7D6B)',
                      marginTop: 2,
                    }}
                  >
                    {t.startDate}
                    {t.endDate && t.endDate !== t.startDate ? ` - ${t.endDate}` : ''}
                  </div>
                </div>
                <Badge color="green">Holiday</Badge>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Privacy note */}
      <div
        style={{
          marginTop: 20,
          padding: 12,
          borderRadius: 12,
          backgroundColor: 'var(--blue-bg, #E3F2FD)',
          fontSize: '0.8rem',
          color: 'var(--blue, #2E86AB)',
          fontWeight: 500,
          lineHeight: 1.5,
        }}
      >
        Showing approved holiday from your team. Sickness is never shared.
      </div>
    </div>
  );
}

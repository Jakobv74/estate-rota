import { useState } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import Header from './components/Header';
import BottomNav from './components/BottomNav';

// Staff screens
import Login from './screens/staff/Login';
import StaffHome from './screens/staff/Home';
import LeaveRequest from './screens/staff/LeaveRequest';
import SwapCover from './screens/staff/SwapCover';
import MyRequests from './screens/staff/MyRequests';
import MyRota from './screens/staff/MyRota';

// Admin screens
import AdminHome from './screens/admin/AdminHome';
import Today from './screens/admin/Today';
import Todo from './screens/admin/Todo';
import Requests from './screens/admin/Requests';
import Calendar from './screens/admin/Calendar';
import Staff from './screens/admin/Staff';
import Reports from './screens/admin/Reports';
import Settings from './screens/admin/Settings';

const STAFF_NAV = [
  { key: '/staff/home', label: 'Home', icon: '\uD83C\uDFE0' },
  { key: '/staff/leave', label: 'Request', icon: '\uD83C\uDFD6\uFE0F' },
  { key: '/staff/requests', label: 'Requests', icon: '\uD83D\uDCCB' },
  { key: '/staff/rota', label: 'My Rota', icon: '\uD83D\uDCC5' },
];

const ADMIN_NAV = [
  { key: '/admin/home', label: 'Home', icon: '\uD83E\uDDE0' },
  { key: '/admin/today', label: 'Today', icon: '\uD83D\uDC40' },
  { key: '/admin/todo', label: 'To-Do', icon: '\u2705' },
  { key: '/admin/requests', label: 'Requests', icon: '\uD83D\uDCCB' },
  { key: '/admin/more', label: 'More', icon: '\u2022\u2022\u2022' },
];

function MoreSheet({ onClose, onNavigate }) {
  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 200,
        background: 'rgba(0,0,0,0.4)',
        display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%', maxWidth: 480, background: '#fff',
          borderRadius: '20px 20px 0 0', padding: '24px 20px 40px',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <div style={{
            width: 40, height: 4, borderRadius: 2,
            background: 'var(--border)', margin: '0 auto 12px',
          }} />
          <h3 style={{ fontWeight: 900 }}>More</h3>
        </div>
        {[
          { path: '/admin/calendar', icon: '\uD83D\uDCC5', label: 'Calendar' },
          { path: '/admin/staff', icon: '\uD83D\uDC65', label: 'Staff' },
          { path: '/admin/reports', icon: '\uD83D\uDCCA', label: 'Reports' },
          { path: '/admin/settings', icon: '\u2699\uFE0F', label: 'Settings' },
        ].map((item) => (
          <button
            key={item.path}
            onClick={() => { onNavigate(item.path); onClose(); }}
            style={{
              display: 'flex', alignItems: 'center', gap: 12,
              width: '100%', padding: '16px 12px', border: 'none',
              background: 'none', fontSize: '1.05rem', fontWeight: 600,
              cursor: 'pointer', borderRadius: 12, color: 'var(--text)',
            }}
          >
            <span style={{ fontSize: '1.3rem' }}>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const { user, loading, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);

  if (loading) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        height: '100dvh', color: 'var(--text-muted)',
      }}>
        Loading...
      </div>
    );
  }

  if (!user) {
    return (
      <Routes>
        <Route path="*" element={<Login />} />
      </Routes>
    );
  }

  const navItems = isAdmin ? ADMIN_NAV : STAFF_NAV;

  const handleNav = (key) => {
    if (key === '/admin/more') {
      setMoreOpen(true);
    } else {
      navigate(key);
    }
  };

  return (
    <>
      <Header user={user} />
      <div className="app-container">
        <Routes>
          <Route path="/staff/home" element={<StaffHome />} />
          <Route path="/staff/leave" element={<LeaveRequest />} />
          <Route path="/staff/swap" element={<SwapCover />} />
          <Route path="/staff/requests" element={<MyRequests />} />
          <Route path="/staff/rota" element={<MyRota />} />

          <Route path="/admin/home" element={<AdminHome />} />
          <Route path="/admin/today" element={<Today />} />
          <Route path="/admin/todo" element={<Todo />} />
          <Route path="/admin/requests" element={<Requests />} />
          <Route path="/admin/calendar" element={<Calendar />} />
          <Route path="/admin/staff" element={<Staff />} />
          <Route path="/admin/reports" element={<Reports />} />
          <Route path="/admin/settings" element={<Settings />} />

          <Route path="*" element={
            <Navigate to={isAdmin ? '/admin/home' : '/staff/home'} replace />
          } />
        </Routes>
      </div>
      <BottomNav
        items={navItems}
        active={location.pathname}
        onNavigate={handleNav}
      />
      {moreOpen && (
        <MoreSheet
          onClose={() => setMoreOpen(false)}
          onNavigate={navigate}
        />
      )}
    </>
  );
}

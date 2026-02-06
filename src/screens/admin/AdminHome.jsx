import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApi } from '../../hooks/useApi';
import Card from '../../components/Card';
import SectionTitle from '../../components/SectionTitle';

export default function AdminHome() {
  const navigate = useNavigate();
  const { get } = useApi();
  const [briefing, setBriefing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    get('getBriefing')
      .then((data) => setBriefing(data))
      .catch(() => setBriefing(null))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const severityEmoji = (severity) => {
    if (severity === 'red') return '\uD83D\uDD34';
    if (severity === 'amber') return '\u26A0\uFE0F';
    return '\u2705';
  };

  const quickActions = [
    { label: 'Review Requests', icon: '\uD83D\uDCCB', path: '/admin/requests' },
    { label: 'See Today', icon: '\uD83D\uDC40', path: '/admin/today' },
    { label: 'Check To-Do', icon: '\u2705', path: '/admin/todo' },
  ];

  const parseAndRespond = async (text) => {
    const lower = text.toLowerCase().trim();

    // "who" + "off" / "working" / "today"
    if (
      (lower.includes('who') && (lower.includes('off') || lower.includes('working'))) ||
      lower.includes('today')
    ) {
      try {
        const data = await get('getTodayOverview');
        const working = data.working || [];
        const off = data.off || [];

        if (lower.includes('off')) {
          if (off.length === 0) return 'Nobody is off today. Full team working!';
          const names = off.map((p) => p.name).join(', ');
          return `Off today: ${names} (${off.length} ${off.length === 1 ? 'person' : 'people'})`;
        }
        if (lower.includes('working')) {
          if (working.length === 0) return 'No one is listed as working today.';
          const names = working.map((p) => p.name).join(', ');
          return `Working today: ${names} (${working.length} ${working.length === 1 ? 'person' : 'people'})`;
        }
        // general "today"
        const workNames = working.map((p) => p.name).join(', ');
        const offNames = off.length > 0 ? off.map((p) => p.name).join(', ') : 'nobody';
        return `Today: ${working.length} working (${workNames}). Off: ${offNames}.`;
      } catch {
        return 'Sorry, I could not fetch today\'s overview right now.';
      }
    }

    // "holiday" / "leave" + name
    if (lower.includes('holiday') || lower.includes('leave')) {
      const words = lower.replace(/[^a-z\s]/g, '').split(/\s+/);
      const nameWord = words.find(
        (w) => !['holiday', 'leave', 'has', 'does', 'any', 'for', 'what', 'show', 'get', 'the', 'is'].includes(w)
      );
      if (nameWord) {
        try {
          const data = await get('getMyRequests', { name: nameWord });
          const requests = data.requests || data || [];
          if (requests.length === 0) return `No leave requests found for "${nameWord}".`;
          const summary = requests
            .slice(0, 5)
            .map((r) => `${r.type || 'Leave'}: ${r.startDate} - ${r.endDate} (${r.status})`)
            .join('\n');
          return `Leave for ${nameWord}:\n${summary}`;
        } catch {
          return `Sorry, I could not look up leave for "${nameWord}".`;
        }
      }
      return 'Please include a name, e.g. "holiday for Jake"';
    }

    // "balance" + name
    if (lower.includes('balance')) {
      const words = lower.replace(/[^a-z\s]/g, '').split(/\s+/);
      const nameWord = words.find(
        (w) => !['balance', 'holiday', 'show', 'get', 'what', 'is', 'the', 'for', 'of', 'has'].includes(w)
      );
      if (nameWord) {
        try {
          const data = await get('getStaffList');
          const staff = (data.staff || data || []).find(
            (s) => s.name.toLowerCase().includes(nameWord)
          );
          if (!staff) return `No staff member found matching "${nameWord}".`;
          return `${staff.name}: ${staff.remaining ?? '?'} days remaining out of ${staff.entitlement ?? '?'}. Used: ${staff.used ?? '?'}, Pending: ${staff.pending ?? '?'}.`;
        } catch {
          return `Sorry, I could not look up the balance for "${nameWord}".`;
        }
      }
      return 'Please include a name, e.g. "balance Jake"';
    }

    return 'I can help with:\n- "Who\'s working today?"\n- "Who\'s off today?"\n- "Holiday for [name]"\n- "Balance [name]"';
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text) return;

    const userMsg = { from: 'user', text };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setChatLoading(true);

    const reply = await parseAndRespond(text);
    setMessages((prev) => [...prev, { from: 'bot', text: reply }]);
    setChatLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (loading) {
    return (
      <div className="screen fade-in" style={{ textAlign: 'center', paddingTop: 60 }}>
        <div style={{ fontSize: '2rem', marginBottom: 12 }}>{'\u23F3'}</div>
        <div style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Loading your briefing...</div>
      </div>
    );
  }

  return (
    <div className="screen fade-in">
      {/* Daily Briefing */}
      <SectionTitle title="Good Morning, Tom" />

      <Card style={{ background: 'var(--accent-light)' }}>
        <div style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: 12 }}>
          {'\uD83D\uDCCB'} Today's Briefing
        </div>
        {briefing && briefing.lines ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {briefing.lines.map((line, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 8,
                  fontSize: '0.95rem',
                  lineHeight: 1.5,
                }}
              >
                <span>{severityEmoji(line.severity)}</span>
                <span>{line.text}</span>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ color: 'var(--text-muted)' }}>No briefing available today.</div>
        )}
      </Card>

      {/* Quick Actions */}
      <div style={{ display: 'flex', gap: 12 }}>
        {quickActions.map((action) => (
          <Card
            key={action.path}
            onClick={() => navigate(action.path)}
            style={{
              flex: 1,
              textAlign: 'center',
              padding: 16,
              minHeight: 90,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <span style={{ fontSize: '1.8rem' }}>{action.icon}</span>
            <span style={{ fontWeight: 700, fontSize: '0.85rem', lineHeight: 1.3 }}>
              {action.label}
            </span>
          </Card>
        ))}
      </div>

      {/* Chat Interface */}
      <SectionTitle title="Ask Me Anything" />

      <Card style={{ padding: 0, overflow: 'hidden' }}>
        {/* Chat messages area */}
        <div
          style={{
            minHeight: 180,
            maxHeight: 320,
            overflowY: 'auto',
            padding: 16,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          {messages.length === 0 && (
            <div
              style={{
                color: 'var(--text-muted)',
                textAlign: 'center',
                padding: 24,
                fontSize: '0.9rem',
                lineHeight: 1.6,
              }}
            >
              Try asking:{'\n'}
              <br />
              "Who's working today?"
              <br />
              "Balance Jake"
              <br />
              "Holiday for Sarah"
            </div>
          )}

          {messages.map((msg, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                justifyContent: msg.from === 'user' ? 'flex-end' : 'flex-start',
              }}
            >
              <div
                style={{
                  maxWidth: '80%',
                  padding: '10px 14px',
                  borderRadius: 14,
                  fontSize: '0.95rem',
                  lineHeight: 1.5,
                  whiteSpace: 'pre-wrap',
                  backgroundColor:
                    msg.from === 'user' ? 'var(--accent, #4A7C59)' : '#FFFFFF',
                  color: msg.from === 'user' ? '#fff' : 'var(--text)',
                  border: msg.from === 'bot' ? '1px solid var(--border)' : 'none',
                }}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {chatLoading && (
            <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
              <div
                style={{
                  padding: '10px 14px',
                  borderRadius: 14,
                  backgroundColor: '#FFFFFF',
                  border: '1px solid var(--border)',
                  color: 'var(--text-muted)',
                  fontSize: '0.95rem',
                }}
              >
                Thinking...
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Input row */}
        <div
          style={{
            display: 'flex',
            gap: 8,
            padding: 12,
            borderTop: '1px solid var(--border)',
            background: 'var(--bg)',
          }}
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about today, leave, balances..."
            style={{
              flex: 1,
              padding: '12px 16px',
              borderRadius: 12,
              border: '1px solid var(--border)',
              background: 'var(--card)',
              fontSize: '1rem',
              outline: 'none',
            }}
          />
          <button
            onClick={handleSend}
            disabled={chatLoading || !input.trim()}
            style={{
              minHeight: 48,
              minWidth: 48,
              borderRadius: 12,
              border: 'none',
              backgroundColor: 'var(--accent, #4A7C59)',
              color: '#fff',
              fontSize: '1.3rem',
              cursor: chatLoading || !input.trim() ? 'not-allowed' : 'pointer',
              opacity: chatLoading || !input.trim() ? 0.5 : 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {'\u2191'}
          </button>
        </div>
      </Card>
    </div>
  );
}

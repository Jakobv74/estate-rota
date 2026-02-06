import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Btn from '../../components/Btn';
import SectionTitle from '../../components/SectionTitle';
import { STATUS_MAP } from '../../utils/theme';

const severityOrder = { red: 0, amber: 1, green: 2 };

export default function Requests() {
  const { get, post } = useApi();
  const [requests, setRequests] = useState([]);
  const [recentDecisions, setRecentDecisions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [rejectingId, setRejectingId] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [actioning, setActioning] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [pendingRes, decisionsRes] = await Promise.all([
        get('getPendingRequests'),
        get('getRecentDecisions'),
      ]);
      const pending = pendingRes.requests || pendingRes || [];
      // Sort by severity: red first, then amber, then green
      pending.sort(
        (a, b) =>
          (severityOrder[a.severity] ?? 2) - (severityOrder[b.severity] ?? 2)
      );
      setRequests(pending);
      setRecentDecisions(decisionsRes.decisions || decisionsRes || []);
    } catch {
      setRequests([]);
      setRecentDecisions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (requestId) => {
    setActioning(requestId);
    try {
      await post('approveRequest', { requestId });
      setRequests((prev) => prev.filter((r) => r.id !== requestId));
      setExpandedId(null);
      // Refresh recent decisions
      const decisionsRes = await get('getRecentDecisions');
      setRecentDecisions(decisionsRes.decisions || decisionsRes || []);
    } catch {
      // keep showing
    } finally {
      setActioning(null);
    }
  };

  const handleReject = async (requestId) => {
    setActioning(requestId);
    try {
      await post('rejectRequest', { requestId, reason: rejectReason.trim() || undefined });
      setRequests((prev) => prev.filter((r) => r.id !== requestId));
      setExpandedId(null);
      setRejectingId(null);
      setRejectReason('');
      const decisionsRes = await get('getRecentDecisions');
      setRecentDecisions(decisionsRes.decisions || decisionsRes || []);
    } catch {
      // keep showing
    } finally {
      setActioning(null);
    }
  };

  const toggleExpand = (id) => {
    if (expandedId === id) {
      setExpandedId(null);
      setRejectingId(null);
      setRejectReason('');
    } else {
      setExpandedId(id);
      setRejectingId(null);
      setRejectReason('');
    }
  };

  const severityBorderColor = (severity) => {
    if (severity === 'red') return 'var(--red, #C0392B)';
    if (severity === 'amber') return 'var(--amber, #D4850A)';
    return 'var(--green, #27AE60)';
  };

  const warningBg = (severity) => {
    if (severity === 'red') return 'var(--red-bg, #FDEDEC)';
    if (severity === 'amber') return 'var(--amber-bg, #FEF5E7)';
    return 'var(--green-bg, #E8F8E9)';
  };

  const warningEmoji = (severity) => {
    if (severity === 'red') return '\uD83D\uDD34';
    if (severity === 'amber') return '\u26A0\uFE0F';
    return '\u2705';
  };

  const typeColor = (type) => {
    if (type === 'Holiday') return 'green';
    if (type === 'Sick') return 'red';
    if (type === 'Personal') return 'blue';
    if (type === 'Swap') return 'amber';
    return 'grey';
  };

  if (loading) {
    return (
      <div className="screen fade-in" style={{ textAlign: 'center', paddingTop: 60 }}>
        <div style={{ fontSize: '2rem', marginBottom: 12 }}>{'\u23F3'}</div>
        <div style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Loading requests...</div>
      </div>
    );
  }

  return (
    <div className="screen fade-in">
      <SectionTitle title="Requests to Review" />

      {/* Pending Requests */}
      {requests.length === 0 ? (
        <Card>
          <div
            style={{
              textAlign: 'center',
              padding: 24,
              fontSize: '1.1rem',
              fontWeight: 700,
              color: 'var(--green, #27AE60)',
            }}
          >
            {'\u2705'} All caught up! No requests waiting.
          </div>
        </Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {requests.map((req) => {
            const isExpanded = expandedId === req.id;
            const isRejecting = rejectingId === req.id;
            const isActioning = actioning === req.id;
            const warnings = req.warnings || [];
            const hasNoWarnings = warnings.length === 0;

            return (
              <Card
                key={req.id}
                onClick={() => toggleExpand(req.id)}
                style={{
                  borderLeft: `4px solid ${severityBorderColor(req.severity)}`,
                  padding: 16,
                  cursor: 'pointer',
                }}
              >
                {/* Header row */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: 12,
                    marginBottom: 8,
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 800, fontSize: '1.2rem', lineHeight: 1.3 }}>
                      {req.name}
                    </div>
                    <div
                      style={{
                        fontSize: '0.8rem',
                        color: 'var(--text-muted)',
                        marginTop: 2,
                      }}
                    >
                      #{req.id}
                    </div>
                  </div>
                  <Badge color={typeColor(req.type)}>{req.type || 'Leave'}</Badge>
                </div>

                {/* Date range + days */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    marginBottom: 10,
                    fontSize: '1rem',
                    fontWeight: 600,
                  }}
                >
                  <span>{req.startDate}</span>
                  <span style={{ color: 'var(--text-muted)' }}>{'\u2192'}</span>
                  <span>{req.endDate}</span>
                  {req.days != null && (
                    <Badge color="grey" style={{ fontSize: '0.85rem' }}>
                      {req.days} {req.days === 1 ? 'day' : 'days'}
                    </Badge>
                  )}
                </div>

                {/* Swap detail */}
                {req.type === 'Swap' && req.swapDetail && (
                  <div
                    style={{
                      fontSize: '0.95rem',
                      fontWeight: 700,
                      color: 'var(--accent)',
                      marginBottom: 10,
                      padding: '8px 12px',
                      background: 'var(--accent-light)',
                      borderRadius: 8,
                    }}
                  >
                    {req.swapDetail}
                  </div>
                )}

                {/* Warnings */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: isExpanded ? 12 : 0 }}>
                  {hasNoWarnings ? (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '8px 12px',
                        borderRadius: 8,
                        background: 'var(--green-bg, #E8F8E9)',
                        fontSize: '0.9rem',
                        fontWeight: 600,
                      }}
                    >
                      <span>{'\u2705'}</span>
                      <span>No issues found</span>
                    </div>
                  ) : (
                    warnings.map((w, wi) => (
                      <div
                        key={wi}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          padding: '8px 12px',
                          borderRadius: 8,
                          background: warningBg(w.severity),
                          fontSize: '0.9rem',
                          fontWeight: 600,
                        }}
                      >
                        <span>{warningEmoji(w.severity)}</span>
                        <span>{w.message}</span>
                      </div>
                    ))
                  )}
                </div>

                {/* Expanded area */}
                {isExpanded && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    style={{ marginTop: 8 }}
                  >
                    {/* Notes */}
                    {req.notes && (
                      <div
                        style={{
                          padding: '10px 14px',
                          background: 'var(--bg)',
                          borderRadius: 8,
                          marginBottom: 12,
                          fontSize: '0.9rem',
                          color: 'var(--text-muted)',
                          lineHeight: 1.5,
                          fontStyle: 'italic',
                        }}
                      >
                        "{req.notes}"
                      </div>
                    )}

                    {/* Reject textarea */}
                    {isRejecting && (
                      <div style={{ marginBottom: 12 }}>
                        <label
                          style={{
                            fontWeight: 700,
                            fontSize: '0.9rem',
                            display: 'block',
                            marginBottom: 6,
                          }}
                        >
                          Reason for rejecting (optional):
                        </label>
                        <textarea
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          placeholder="e.g. Not enough cover that week"
                          style={{
                            width: '100%',
                            padding: '12px 16px',
                            borderRadius: 12,
                            border: '1px solid var(--border)',
                            background: 'var(--card)',
                            fontSize: '1rem',
                            minHeight: 80,
                            resize: 'vertical',
                            outline: 'none',
                          }}
                        />
                        <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
                          <Btn
                            variant="danger"
                            fullWidth
                            onClick={() => handleReject(req.id)}
                            disabled={isActioning}
                          >
                            {isActioning ? 'Rejecting...' : 'Confirm Reject'}
                          </Btn>
                          <Btn
                            variant="ghost"
                            onClick={() => {
                              setRejectingId(null);
                              setRejectReason('');
                            }}
                            style={{ minWidth: 80 }}
                          >
                            Back
                          </Btn>
                        </div>
                      </div>
                    )}

                    {/* Action buttons (only show if not in reject mode) */}
                    {!isRejecting && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <Btn
                          variant="primary"
                          fullWidth
                          onClick={() => handleApprove(req.id)}
                          disabled={isActioning}
                          style={{
                            minHeight: 56,
                            fontSize: '1.1rem',
                            backgroundColor: 'var(--green, #27AE60)',
                          }}
                        >
                          {isActioning ? 'Approving...' : '\u2705  Approve'}
                        </Btn>
                        <Btn
                          variant="danger"
                          fullWidth
                          onClick={() => setRejectingId(req.id)}
                          disabled={isActioning}
                          style={{ minHeight: 56, fontSize: '1.1rem' }}
                        >
                          {'\u274C  Reject'}
                        </Btn>
                      </div>
                    )}
                  </div>
                )}

                {/* Tap hint when collapsed */}
                {!isExpanded && (
                  <div
                    style={{
                      textAlign: 'center',
                      color: 'var(--text-muted)',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      marginTop: 8,
                    }}
                  >
                    Tap to review
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Recent Decisions */}
      {recentDecisions.length > 0 && (
        <>
          <SectionTitle title="Recent Decisions" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {recentDecisions.slice(0, 5).map((dec, i) => {
              const statusInfo = STATUS_MAP[dec.status] || STATUS_MAP.Pending;
              return (
                <Card key={i} style={{ opacity: 0.6, padding: 14 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                    }}
                  >
                    <div>
                      <span style={{ fontWeight: 700 }}>{dec.name}</span>
                      <span style={{ color: 'var(--text-muted)', marginLeft: 8, fontSize: '0.85rem' }}>
                        {dec.type} {'\u2022'} {dec.startDate}
                      </span>
                    </div>
                    <Badge color={statusInfo.color}>
                      {statusInfo.emoji} {dec.status}
                    </Badge>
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

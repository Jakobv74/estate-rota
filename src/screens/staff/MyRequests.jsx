import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';
import { STATUS_MAP, SEVERITY_COLORS } from '../../utils/theme';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Btn from '../../components/Btn';
import SectionTitle from '../../components/SectionTitle';

const BORDER_COLORS = {
  amber: '#D4850A',
  green: '#27AE60',
  red: '#C0392B',
  grey: '#B0A89E',
};

export default function MyRequests() {
  const { get, post } = useApi();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  async function loadRequests() {
    try {
      const data = await get('getMyRequests');
      const sorted = Array.isArray(data)
        ? data.sort((a, b) => {
            const dateA = a.createdAt || a.startDate || '';
            const dateB = b.createdAt || b.startDate || '';
            return dateB.localeCompare(dateA);
          })
        : [];
      setRequests(sorted);
    } catch (err) {
      console.error('Failed to load requests:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRequests();
  }, []);

  async function handleCancel(requestId) {
    setActionLoading(requestId);
    try {
      await post('cancelRequest', { requestId });
      await loadRequests();
    } catch (err) {
      console.error('Failed to cancel:', err);
    } finally {
      setActionLoading(null);
    }
  }

  async function handleAccept(requestId) {
    setActionLoading(requestId);
    try {
      await post('acceptSwap', { requestId });
      await loadRequests();
    } catch (err) {
      console.error('Failed to accept swap:', err);
    } finally {
      setActionLoading(null);
    }
  }

  async function handleDecline(requestId) {
    setActionLoading(requestId);
    try {
      await post('declineSwap', { requestId });
      await loadRequests();
    } catch (err) {
      console.error('Failed to decline swap:', err);
    } finally {
      setActionLoading(null);
    }
  }

  if (loading) {
    return (
      <div style={{ padding: 20, maxWidth: 600, margin: '0 auto' }}>
        <h1 style={{ margin: '0 0 24px', fontSize: '1.5rem', fontWeight: 900 }}>My Requests</h1>
        <p style={{ color: 'var(--text-muted, #8B7D6B)', fontSize: '0.9rem' }}>Loading...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: 20, paddingBottom: 100, maxWidth: 600, margin: '0 auto' }}>
      <SectionTitle title="My Requests" />

      <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {requests.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: 40,
              color: 'var(--text-muted, #8B7D6B)',
            }}
          >
            <div style={{ fontSize: 40, marginBottom: 12 }}>📋</div>
            <p style={{ fontWeight: 600 }}>No requests yet</p>
          </div>
        ) : (
          requests.map((req) => {
            const status = STATUS_MAP[req.status] || STATUS_MAP.Pending;
            const borderColor = BORDER_COLORS[status.color] || BORDER_COLORS.grey;
            const isLoading = actionLoading === req.requestId;

            return (
              <Card
                key={req.requestId}
                style={{
                  borderLeft: `4px solid ${borderColor}`,
                }}
              >
                {/* Top row: status + type + dates */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: '1.1rem' }}>{status.emoji}</span>
                    <Badge color={status.color}>{req.type}</Badge>
                  </div>
                  {req.days != null && (
                    <span
                      style={{
                        fontSize: '0.85rem',
                        fontWeight: 700,
                        color: 'var(--text-muted, #8B7D6B)',
                      }}
                    >
                      {req.days} day{req.days !== 1 ? 's' : ''}
                    </span>
                  )}
                </div>

                {/* Dates */}
                <div
                  style={{
                    fontSize: '0.85rem',
                    color: 'var(--text-muted, #8B7D6B)',
                    marginBottom: 4,
                  }}
                >
                  {req.startDate}
                  {req.endDate && req.endDate !== req.startDate ? ` - ${req.endDate}` : ''}
                </div>

                {/* Swap detail */}
                {req.swapDetail && (
                  <div
                    style={{
                      fontSize: '0.85rem',
                      color: 'var(--text, #2C2416)',
                      fontWeight: 600,
                      marginTop: 6,
                    }}
                  >
                    {req.swapDetail}
                  </div>
                )}

                {/* Rejection reason */}
                {req.status === 'Rejected' && req.rejectionReason && (
                  <div
                    style={{
                      marginTop: 10,
                      padding: 10,
                      borderRadius: 10,
                      backgroundColor: 'var(--red-bg, #FDECEA)',
                      color: 'var(--red, #C0392B)',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                    }}
                  >
                    {req.rejectionReason}
                  </div>
                )}

                {/* Notes */}
                {req.notes && req.status !== 'Rejected' && (
                  <div
                    style={{
                      marginTop: 6,
                      fontSize: '0.8rem',
                      color: 'var(--text-muted, #8B7D6B)',
                      fontStyle: 'italic',
                    }}
                  >
                    {req.notes}
                  </div>
                )}

                {/* Actions */}
                {req.status === 'Pending' && !req.needsMyAction && (
                  <div style={{ marginTop: 12 }}>
                    <Btn
                      variant="ghost"
                      onClick={() => handleCancel(req.requestId)}
                      disabled={isLoading}
                      style={{ minHeight: 48, fontSize: '0.85rem' }}
                    >
                      {isLoading ? 'Cancelling...' : 'Cancel Request'}
                    </Btn>
                  </div>
                )}

                {req.needsMyAction && (
                  <div style={{ marginTop: 12, display: 'flex', gap: 10 }}>
                    <Btn
                      variant="primary"
                      onClick={() => handleAccept(req.requestId)}
                      disabled={isLoading}
                      style={{ minHeight: 48, flex: 1, fontSize: '0.85rem' }}
                    >
                      {isLoading ? '...' : 'Accept'}
                    </Btn>
                    <Btn
                      variant="danger"
                      onClick={() => handleDecline(req.requestId)}
                      disabled={isLoading}
                      style={{ minHeight: 48, flex: 1, fontSize: '0.85rem' }}
                    >
                      {isLoading ? '...' : 'Decline'}
                    </Btn>
                  </div>
                )}
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}

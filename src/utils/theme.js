export const SEVERITY_COLORS = {
  red: { bg: 'var(--red-bg)', text: 'var(--red)', border: 'var(--red)' },
  amber: { bg: 'var(--amber-bg)', text: 'var(--amber)', border: 'var(--amber)' },
  green: { bg: 'var(--green-bg)', text: 'var(--green)', border: 'var(--green)' },
  blue: { bg: 'var(--blue-bg)', text: 'var(--blue)', border: 'var(--blue)' },
  grey: { bg: '#F0EDEA', text: 'var(--text-muted)', border: 'var(--border)' },
};

export const STATUS_MAP = {
  Pending: { color: 'amber', emoji: '\u23F3' },
  Approved: { color: 'green', emoji: '\u2705' },
  Rejected: { color: 'red', emoji: '\u274C' },
  Cancelled: { color: 'grey', emoji: '\uD83D\uDEAB' },
};

export const LEAVE_TYPES = ['Holiday', 'Sick', 'Personal', 'Other'];
export const BLOCKS = ['AM', 'PM', 'Full Day'];

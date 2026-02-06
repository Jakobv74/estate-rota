const COLOR_MAP = {
  red:   { bg: '#C0392B', text: '#fff' },
  amber: { bg: '#D4850A', text: '#fff' },
  green: { bg: '#27AE60', text: '#fff' },
  blue:  { bg: '#2E86AB', text: '#fff' },
  grey:  { bg: '#E5DDD3', text: '#2C2416' },
};

export default function Badge({ children, color = 'grey', style }) {
  const palette = COLOR_MAP[color] || COLOR_MAP.grey;

  const baseStyle = {
    display: 'inline-block',
    padding: '4px 12px',
    borderRadius: 999,
    fontSize: '0.8rem',
    fontWeight: 700,
    backgroundColor: palette.bg,
    color: palette.text,
    lineHeight: 1.4,
    ...style,
  };

  return <span style={baseStyle}>{children}</span>;
}

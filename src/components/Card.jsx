export default function Card({ children, style, onClick, className }) {
  const baseStyle = {
    background: 'var(--card, #FFFFFF)',
    borderRadius: 16,
    padding: 20,
    border: '1px solid var(--border, #E5DDD3)',
    ...(onClick ? { cursor: 'pointer' } : {}),
    ...style,
  };

  return (
    <div className={className} style={baseStyle} onClick={onClick}>
      {children}
    </div>
  );
}

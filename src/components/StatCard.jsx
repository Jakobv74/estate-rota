import Card from './Card';

export default function StatCard({ value, label, color }) {
  const valueColor = color || 'var(--accent, #4A7C59)';

  return (
    <Card style={{ textAlign: 'center' }}>
      <div
        style={{
          fontSize: '2rem',
          fontWeight: 900,
          color: valueColor,
          lineHeight: 1.2,
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontSize: '0.85rem',
          color: 'var(--text-muted, #8B7D6B)',
          fontWeight: 600,
          marginTop: 4,
        }}
      >
        {label}
      </div>
    </Card>
  );
}

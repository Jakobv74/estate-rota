export default function SectionTitle({ title, action }) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}
    >
      <h2 style={{ margin: 0, fontWeight: 900 }}>{title}</h2>
      {action && <div>{action}</div>}
    </div>
  );
}

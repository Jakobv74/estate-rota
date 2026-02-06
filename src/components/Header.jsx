export default function Header({ user }) {
  const initial = user?.name ? user.name.charAt(0).toUpperCase() : null;

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        width: '100%',
        height: 56,
        backgroundColor: '#2C2416',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 16px',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          color: '#fff',
          fontWeight: 800,
          fontSize: '1.1rem',
        }}
      >
        <span role="img" aria-label="house">🏠</span>
        <span>Estate Rota</span>
      </div>

      {initial && (
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            backgroundColor: 'var(--accent, #4A7C59)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: '0.95rem',
          }}
        >
          {initial}
        </div>
      )}
    </header>
  );
}

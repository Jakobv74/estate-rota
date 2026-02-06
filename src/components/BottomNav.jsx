export default function BottomNav({ items = [], active, onNavigate }) {
  return (
    <nav
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        backgroundColor: '#2C2416',
        minHeight: 60,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-evenly',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      {items.map((item) => {
        const isActive = item.key === active;
        const color = isActive ? '#4A7C59' : '#8B7D6B';

        return (
          <button
            key={item.key}
            onClick={() => onNavigate?.(item.key)}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2,
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '8px 0',
              position: 'relative',
              color,
            }}
          >
            {isActive && (
              <span
                style={{
                  position: 'absolute',
                  top: 4,
                  width: 5,
                  height: 5,
                  borderRadius: '50%',
                  backgroundColor: '#4A7C59',
                }}
              />
            )}
            <span style={{ fontSize: '1.3rem', lineHeight: 1, marginTop: isActive ? 6 : 0 }}>
              {item.icon}
            </span>
            <span style={{ fontSize: '0.65rem', fontWeight: 600 }}>
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

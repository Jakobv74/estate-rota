const VARIANTS = {
  primary: {
    backgroundColor: 'var(--accent, #4A7C59)',
    color: '#fff',
    border: 'none',
  },
  danger: {
    backgroundColor: 'var(--red, #C0392B)',
    color: '#fff',
    border: 'none',
  },
  outline: {
    backgroundColor: '#fff',
    color: 'var(--accent, #4A7C59)',
    border: '2px solid var(--accent, #4A7C59)',
  },
  ghost: {
    backgroundColor: 'transparent',
    color: 'var(--accent, #4A7C59)',
    border: 'none',
  },
};

export default function Btn({
  children,
  variant = 'primary',
  onClick,
  disabled = false,
  style,
  type = 'button',
  fullWidth = false,
}) {
  const variantStyle = VARIANTS[variant] || VARIANTS.primary;

  const baseStyle = {
    minHeight: 48,
    borderRadius: 12,
    fontWeight: 700,
    fontSize: '1rem',
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    padding: '0 20px',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'opacity 0.15s',
    ...(fullWidth ? { width: '100%' } : {}),
    ...variantStyle,
    ...style,
  };

  return (
    <button
      type={type}
      style={baseStyle}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

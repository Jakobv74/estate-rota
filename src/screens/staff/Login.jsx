import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Btn from '../../components/Btn';

export default function Login() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user && !loading) {
      navigate('/staff/home', { replace: true });
    }
  }, [user, loading, navigate]);

  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        background: 'linear-gradient(180deg, #F5F1EB 0%, #E8E0D4 100%)',
      }}
    >
      <div
        style={{
          textAlign: 'center',
          maxWidth: 360,
          width: '100%',
        }}
      >
        <div style={{ fontSize: 64, marginBottom: 8 }}>🏡</div>

        <h1
          style={{
            margin: 0,
            fontSize: '2rem',
            fontWeight: 900,
            color: 'var(--text, #2C2416)',
          }}
        >
          Estate Rota
        </h1>

        <p
          style={{
            margin: '4px 0 40px',
            fontSize: '1.1rem',
            color: 'var(--text-muted, #8B7D6B)',
            fontWeight: 600,
          }}
        >
          Staff Portal
        </p>

        {loading ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                border: '4px solid var(--border, #E5DDD3)',
                borderTopColor: 'var(--accent, #4A7C59)',
                borderRadius: '50%',
                animation: 'spin 0.8s linear infinite',
              }}
            />
            <span style={{ color: 'var(--text-muted, #8B7D6B)', fontSize: '0.9rem' }}>
              Signing you in...
            </span>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        ) : (
          <Btn
            variant="primary"
            fullWidth
            onClick={login}
            style={{
              minHeight: 56,
              fontSize: '1.05rem',
              gap: 10,
              borderRadius: 14,
            }}
          >
            <svg width="20" height="20" viewBox="0 0 48 48" style={{ flexShrink: 0 }}>
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
              <path fill="#FBBC05" d="M10.53 28.59a14.5 14.5 0 010-9.18l-7.98-6.19a24.01 24.01 0 000 21.56l7.98-6.19z"/>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
            </svg>
            Sign in with Google
          </Btn>
        )}

        <p
          style={{
            marginTop: 48,
            fontSize: '0.8rem',
            color: 'var(--text-muted, #8B7D6B)',
            lineHeight: 1.5,
          }}
        >
          Sign in with your work Google account
        </p>
      </div>
    </div>
  );
}

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { GoogleOAuthProvider, useGoogleLogin } from '@react-oauth/google';
import { apiGet } from '../utils/api';

const AuthContext = createContext(null);

function AuthProviderInner({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem('er_token');
    const savedProfile = localStorage.getItem('er_profile');
    if (savedToken && savedProfile) {
      setToken(savedToken);
      setUser(JSON.parse(savedProfile));
    }
    setLoading(false);
  }, []);

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      const accessToken = tokenResponse.access_token;
      setToken(accessToken);
      localStorage.setItem('er_token', accessToken);
      try {
        setLoading(true);
        const profile = await apiGet('getProfile', {}, accessToken);
        setUser(profile);
        localStorage.setItem('er_profile', JSON.stringify(profile));
      } catch (err) {
        console.error('Failed to fetch profile:', err);
        setToken(null);
        localStorage.removeItem('er_token');
      } finally {
        setLoading(false);
      }
    },
    onError: (err) => {
      console.error('Google login failed:', err);
    },
  });

  const login = useCallback(() => {
    googleLogin();
  }, [googleLogin]);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('er_token');
    localStorage.removeItem('er_profile');
  }, []);

  const isAdmin = user?.isAdmin === true;
  const isStaff = user != null && !user.isAdmin;

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, isAdmin, isStaff }}>
      {children}
    </AuthContext.Provider>
  );
}

export function AuthProvider({ children }) {
  return (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
      <AuthProviderInner>{children}</AuthProviderInner>
    </GoogleOAuthProvider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

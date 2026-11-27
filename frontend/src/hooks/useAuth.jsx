import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchUser = useCallback(async () => {
    if (!api.accessToken) {
      setLoading(false);
      return;
    }

    try {
      const data = await api.getMe();
      setUser(data);
    } catch (err) {
      // Token might be expired, try to refresh
      if (api.refreshToken) {
        try {
          const tokens = await api.refresh(api.refreshToken);
          api.setTokens(tokens.access_token, tokens.refresh_token);
          const userData = await api.getMe();
          setUser(userData);
        } catch (refreshErr) {
          api.clearTokens();
          setUser(null);
        }
      } else {
        api.clearTokens();
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const login = async (email, password) => {
    setError(null);
    try {
      const tokens = await api.login({ email, password });
      api.setTokens(tokens.access_token, tokens.refresh_token);
      const userData = await api.getMe();
      setUser(userData);
      return { success: true };
    } catch (err) {
      setError(err.message || 'Login failed');
      return { success: false, error: err.message };
    }
  };

  const register = async (data) => {
    setError(null);
    try {
      const tokens = await api.register(data);
      api.setTokens(tokens.access_token, tokens.refresh_token);
      const userData = await api.getMe();
      setUser(userData);
      return { success: true };
    } catch (err) {
      setError(err.message || 'Registration failed');
      return { success: false, error: err.message };
    }
  };

  const logout = async () => {
    if (api.refreshToken) {
      try {
        await api.logout(api.refreshToken);
      } catch (err) {
        console.warn('Logout error:', err);
      }
    }
    api.clearTokens();
    setUser(null);
  };

  const value = {
    user,
    loading,
    error,
    login,
    register,
    logout,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
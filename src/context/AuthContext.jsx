import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getStorageItem, removeStorageItem, setStorageItem, STORAGE_KEYS } from '../utils/storage';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [token, setToken] = useState(() => getStorageItem(STORAGE_KEYS.ADMIN_TOKEN, null));
  const [loading, setLoading] = useState(Boolean(getStorageItem(STORAGE_KEYS.ADMIN_TOKEN, null)));

  const logout = useCallback(async () => {
    try {
      if (token) await authService.logout();
    } catch {
      // Ignore network errors on logout
    } finally {
      removeStorageItem(STORAGE_KEYS.ADMIN_TOKEN);
      setToken(null);
      setAdmin(null);
    }
  }, [token]);

  useEffect(() => {
    let active = true;
    async function verify() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const profile = await authService.me();
        if (active) setAdmin(profile);
      } catch {
        if (active) {
          removeStorageItem(STORAGE_KEYS.ADMIN_TOKEN);
          setToken(null);
          setAdmin(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    verify();
    return () => {
      active = false;
    };
  }, [token]);

  const login = async (email, password) => {
    const data = await authService.login(email, password);
    setStorageItem(STORAGE_KEYS.ADMIN_TOKEN, data.access_token);
    setToken(data.access_token);
    setAdmin(data.admin);
    return data;
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        token,
        isAuthenticated: Boolean(token && admin),
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

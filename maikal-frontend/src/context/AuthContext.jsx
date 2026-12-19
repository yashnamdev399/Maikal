import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { toast } from '../components/Toast';

const AuthContext = createContext();

function isTokenExpired(tok) {
  if (!tok) return true;
  try {
    const parts = tok.split('.');
    if (parts.length !== 3) return true;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));
    if (!payload.exp) return false;
    return payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    const stored = localStorage.getItem('maikal_token');
    if (!stored || isTokenExpired(stored)) {
      localStorage.removeItem('maikal_token');
      localStorage.removeItem('maikal_admin');
      return null;
    }
    return stored;
  });

  const [admin, setAdmin] = useState(() => {
    const stored = localStorage.getItem('maikal_token');
    if (!stored || isTokenExpired(stored)) return null;
    try {
      return JSON.parse(localStorage.getItem('maikal_admin') || 'null');
    } catch {
      return null;
    }
  });

  const login = useCallback((tok, adminData) => {
    setToken(tok);
    setAdmin(adminData);
    localStorage.setItem('maikal_token', tok);
    localStorage.setItem('maikal_admin', JSON.stringify(adminData));
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setAdmin(null);
    localStorage.removeItem('maikal_token');
    localStorage.removeItem('maikal_admin');
  }, []);

  // Auto-logout immediately when session expires or API returns 401
  useEffect(() => {
    if (!token) return;

    const handleSessionExpired = () => {
      logout();
      toast('Session expired. Please login again.', 'error');
    };

    if (isTokenExpired(token)) {
      handleSessionExpired();
      return;
    }

    const interval = setInterval(() => {
      if (isTokenExpired(token)) {
        handleSessionExpired();
      }
    }, 15000);

    window.addEventListener('maikal:unauthorized', handleSessionExpired);
    return () => {
      clearInterval(interval);
      window.removeEventListener('maikal:unauthorized', handleSessionExpired);
    };
  }, [token, logout]);

  return (
    <AuthContext.Provider value={{ token, admin, login, logout, isAuth: !!token }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

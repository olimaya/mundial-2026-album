'use client';

import { useState, useEffect, useCallback, createContext, useContext } from 'react';

interface User {
  id: number;
  username: string;
  displayName: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (username: string, password: string, displayName?: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  resetPassword: (username: string, newPassword: string) => Promise<{ success: boolean; error?: string }>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; error?: string }>;
  authHeaders: () => { Authorization: string } | {};
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  loading: true,
  login: async () => ({ success: false }),
  register: async () => ({ success: false }),
  logout: async () => {},
  resetPassword: async () => ({ success: false }),
  changePassword: async () => ({ success: false }),
  authHeaders: () => ({}),
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    try {
      const storedToken = typeof window !== 'undefined' ? localStorage.getItem('panini_token') : null;
      if (storedToken) {
        fetch('/api/auth/me', {
          headers: { Authorization: `Bearer ${storedToken}` },
        })
          .then(res => {
            if (res.ok) return res.json();
            throw new Error('Invalid token');
          })
          .then(data => {
            setUser(data.user);
            setToken(storedToken);
          })
          .catch(() => {
            if (typeof window !== 'undefined') localStorage.removeItem('panini_token');
          })
          .finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    } catch {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (data.success) {
        if (typeof window !== 'undefined') localStorage.setItem('panini_token', data.token);
        setUser(data.user);
        setToken(data.token);
        return { success: true };
      }
      return { success: false, error: data.error || 'Error al iniciar sesión' };
    } catch {
      return { success: false, error: 'Error de conexión' };
    }
  }, []);

  const register = useCallback(async (username: string, password: string, displayName?: string) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, displayName }),
      });
      const data = await res.json();
      if (data.success) {
        if (typeof window !== 'undefined') localStorage.setItem('panini_token', data.token);
        setUser(data.user);
        setToken(data.token);
        return { success: true };
      }
      return { success: false, error: data.error || 'Error al registrar' };
    } catch {
      return { success: false, error: 'Error de conexión' };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      if (token) {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      }
    } finally {
      if (typeof window !== 'undefined') localStorage.removeItem('panini_token');
      setUser(null);
      setToken(null);
    }
  }, [token]);

  const authHeaders = useCallback(() => {
    if (!token) return {};
    return { Authorization: `Bearer ${token}` };
  }, [token]);

  const resetPassword = useCallback(async (username: string, newPassword: string) => {
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, newPassword }),
      });
      const data = await res.json();
      if (data.success) {
        if (typeof window !== 'undefined') localStorage.removeItem('panini_token');
        setUser(null);
        setToken(null);
        return { success: true };
      }
      return { success: false, error: data.error || 'Error al cambiar contraseña' };
    } catch {
      return { success: false, error: 'Error de conexión' };
    }
  }, []);

  const changePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    try {
      // First verify current password by trying to login
      const loginRes = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: user?.username, password: currentPassword }),
      });
      const loginData = await loginRes.json();

      if (!loginData.success) {
        return { success: false, error: 'Contraseña actual incorrecta' };
      }

      // Then reset password
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: user?.username, newPassword }),
      });
      const data = await res.json();
      if (data.success) {
        return { success: true };
      }
      return { success: false, error: data.error || 'Error al cambiar contraseña' };
    } catch {
      return { success: false, error: 'Error de conexión' };
    }
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, resetPassword, changePassword, authHeaders }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

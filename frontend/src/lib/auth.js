'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from './apiClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize and synchronize session with backend
  const verifySession = useCallback(async () => {
    try {
      const stored = localStorage.getItem('skillority_user');
      const isNodeTestEnv =
        typeof process !== 'undefined' &&
        (process.env.NODE_ENV === 'test' || typeof document === 'undefined');
      const token = isNodeTestEnv ? localStorage.getItem('skillority_token') : null;

      if (stored) {
        try {
          setUser(JSON.parse(stored));
        } catch {
          localStorage.removeItem('skillority_user');
        }
      }

      // Verify session via HttpOnly cookie (or Bearer token if present in test harness)
      if (token || stored) {
        const res = await api.get('/auth/me');
        if (res.data && res.data.user) {
          setUser(res.data.user);
          localStorage.setItem('skillority_user', JSON.stringify(res.data.user));
        } else if (res.error && res.status === 401) {
          setUser(null);
          localStorage.removeItem('skillority_user');
          localStorage.removeItem('skillority_token');
        }
      }
    } catch {
      // Fail safely to cached state or null
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    verifySession();
  }, [verifySession]);

  const loginUser = (userData) => {
    setUser(userData);
    if (typeof window !== 'undefined') {
      localStorage.setItem('skillority_user', JSON.stringify(userData));
      localStorage.removeItem('skillority_token');
    }
  };

  const logoutUser = async () => {
    try {
      await api.post('/auth/logout', {});
    } catch {
      // Ignore network errors during logout
    } finally {
      setUser(null);
      if (typeof window !== 'undefined') {
        localStorage.removeItem('skillority_user');
        localStorage.removeItem('skillority_token');
      }
    }
  };

  const updateWalletBalance = useCallback((newBalance) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = {
        ...prev,
        wallet: {
          ...(prev.wallet || {}),
          balance: newBalance,
        },
      };
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem('skillority_user', JSON.stringify(updated));
        } catch {
          // Ignore storage quota errors
        }
      }
      return updated;
    });
  }, []);

  useEffect(() => {
    const handleWalletUpdated = (e) => {
      if (typeof e.detail?.balance === 'number') {
        updateWalletBalance(e.detail.balance);
      }
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('skillority:wallet-updated', handleWalletUpdated);
      return () => window.removeEventListener('skillority:wallet-updated', handleWalletUpdated);
    }
  }, [updateWalletBalance]);

  const refreshUser = async () => {
    const res = await api.get('/auth/me');
    if (res.data && res.data.user) {
      setUser(res.data.user);
      localStorage.setItem('skillority_user', JSON.stringify(res.data.user));
      return res.data.user;
    }
    return null;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        loginUser,
        logoutUser,
        refreshUser,
        updateWalletBalance,
        isAuthenticated: !!user,
      }}
    >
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

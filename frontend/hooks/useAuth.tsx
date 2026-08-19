'use client';

import { useState, useEffect, useCallback, createContext, useContext } from 'react';
import { api } from '@/lib/api';
import type { User, UserProfile } from '@/types';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, language?: string) => Promise<void>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
  updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('agrigrow_token');
    const savedUser = localStorage.getItem('agrigrow_user');
    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {}
    }
    setIsLoading(false);
  }, []);

  const refreshProfile = useCallback(async () => {
    try {
      const p = await api.getProfile();
      setProfile(p);
    } catch {}
  }, []);

  const login = async (email: string, password: string) => {
    const result = await api.login({ email, password });
    localStorage.setItem('agrigrow_token', result.access_token);
    localStorage.setItem('agrigrow_user', JSON.stringify(result.user));
    setUser(result.user);
    await refreshProfile();
  };

  const register = async (name: string, email: string, password: string, language?: string) => {
    const result = await api.register({ name, email, password, language });
    localStorage.setItem('agrigrow_token', result.access_token);
    localStorage.setItem('agrigrow_user', JSON.stringify(result.user));
    setUser(result.user);
    await refreshProfile();
  };

  const logout = () => {
    localStorage.removeItem('agrigrow_token');
    localStorage.removeItem('agrigrow_user');
    setUser(null);
    setProfile(null);
  };

  const updateUser = (u: User) => {
    setUser(u);
    localStorage.setItem('agrigrow_user', JSON.stringify(u));
  };

  return (
    <AuthContext.Provider value={{ user, profile, isLoading, login, register, logout, refreshProfile, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}

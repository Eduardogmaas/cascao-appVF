import React, { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // { id, nome, email, tipo: 'tutor' | 'dogwalker' }
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authService
      .getStoredUser()
      .then((stored) => setUser(stored))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  async function login(credentials) {
    const logged = await authService.login(credentials);
    setUser(logged);
    return logged;
  }

  async function register(data) {
    const created = await authService.register(data);
    setUser(created);
    return created;
  }

  async function logout() {
    await authService.logout();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth precisa ser usado dentro de um AuthProvider');
  return ctx;
}

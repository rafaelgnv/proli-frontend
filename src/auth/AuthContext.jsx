import { createContext, useContext, useEffect, useState } from 'react';
import * as authService from './authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Ao abrir o app, tenta restaurar a sessão via refresh token (cookie httpOnly).
    authService.tryRestoreSession()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const loggedUser = await authService.login(email, password);
    setUser(loggedUser);
    return loggedUser;
  }

  async function logout() {
    await authService.logout();
    setUser(null);
  }

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    // RBAC: os papéis vêm do backend dentro do objeto user (ex.: user.roles = ['USER'])
    hasRole: (role) => !!user?.roles?.includes(role),
    login,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth precisa estar dentro de <AuthProvider>');
  return ctx;
}

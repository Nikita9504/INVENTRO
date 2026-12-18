import { createContext, useContext, useEffect, useState } from 'react';
import api from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('inventory_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('inventory_token');
    if (!token) {
      setLoading(false);
      return;
    }
    api.get('/auth/me')
      .then(({ data }) => setUser(data.user))
      .catch(() => logout())
      .finally(() => setLoading(false));
  }, []);

  function login(email, password) {
    return api.post('/auth/login', { email, password }).then(({ data }) => {
      localStorage.setItem('inventory_token', data.token);
      localStorage.setItem('inventory_user', JSON.stringify(data.user));
      setUser(data.user);
      return data;
    });
  }

  function logout() {
    localStorage.removeItem('inventory_token');
    localStorage.removeItem('inventory_user');
    setUser(null);
  }

  function updateSession(updatedUser, token) {
    localStorage.setItem('inventory_user', JSON.stringify(updatedUser));
    if (token) localStorage.setItem('inventory_token', token);
    setUser(updatedUser);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateSession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('medibook_user') || 'null'));
  const [loading, setLoading] = useState(true);

  const save = ({ token, user: u }) => {
    localStorage.setItem('medibook_token', token);
    localStorage.setItem('medibook_user', JSON.stringify(u));
    setUser(u);
    return u;
  };

  const logout = useCallback(() => {
    localStorage.removeItem('medibook_token');
    localStorage.removeItem('medibook_user');
    setUser(null);
  }, []);

  // Validate the stored token on first load
  useEffect(() => {
    if (!localStorage.getItem('medibook_token')) return setLoading(false);
    api
      .get('/auth/me')
      .then(({ data }) => {
        localStorage.setItem('medibook_user', JSON.stringify(data.user));
        setUser(data.user);
      })
      .catch(logout)
      .finally(() => setLoading(false));
  }, [logout]);

  const login = async (email, password) => save((await api.post('/auth/login', { email, password })).data);
  const adminLogin = async (email, password) => save((await api.post('/auth/admin/login', { email, password })).data);
  const register = async (form) => save((await api.post('/auth/register', form)).data);

  return <AuthContext.Provider value={{ user, loading, login, adminLogin, register, logout }}>{children}</AuthContext.Provider>;
}

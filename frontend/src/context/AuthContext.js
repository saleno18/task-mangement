import React, { createContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : false;
  });

  const setAuthToken = (tok) => {
    if (tok) {
      localStorage.setItem('token', tok);
      api.defaults.headers.common['Authorization'] = `Bearer ${tok}`;
      setToken(tok);
    } else {
      localStorage.removeItem('token');
      delete api.defaults.headers.common['Authorization'];
      setToken(null);
    }
  };

  const loadProfile = async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const res = await api.get('/profile/me');
      setUser(res.data);
    } catch (err) {
      console.error('Failed to load profile', err);
      setAuthToken(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
  const token = localStorage.getItem('token');
  if (token) loadProfile();
}, []);


  const login = (tok) => {
    setAuthToken(tok);
    return loadProfile();
  };

  const logout = () => {
    setAuthToken(null);
    setUser(null);
  };

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    localStorage.setItem('darkMode', JSON.stringify(newDarkMode));
  };

  return (
    <AuthContext.Provider value={{ token, user, loading, login, logout, setAuthToken, darkMode, toggleDarkMode }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;

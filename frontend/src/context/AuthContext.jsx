import React, { createContext, useState, useCallback } from 'react';
import api from '../utils/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const signup = useCallback(async (username, email, password, confirmPassword) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/auth/signup', {
        username,
        email,
        password,
        confirmPassword,
      });

      localStorage.setItem('token', response.data.token);
      localStorage.setItem('userId', response.data.user.id || response.data.user._id);
      localStorage.setItem('userName', response.data.user.username || response.data.user.email);
      setToken(response.data.token);
      setUser(response.data.user);
      return response.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Signup failed';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/auth/login', {
        email,
        password,
      });

      localStorage.setItem('token', response.data.token);
      localStorage.setItem('userId', response.data.user.id || response.data.user._id);
      localStorage.setItem('userName', response.data.user.username || response.data.user.email);
      setToken(response.data.token);
      setUser(response.data.user);
      return response.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Login failed';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    setToken(null);
    setUser(null);
  }, []);

  const getProfile = useCallback(async () => {
    if (!token) return;
    try {
      const response = await api.get('/auth/profile');
      setUser(response.data.user);
      return response.data.user;
    } catch (err) {
      console.error('Error fetching profile:', err);
      if (err.response?.status === 401) {
        logout();
      }
    }
  }, [token, logout]);

  const value = {
    user,
    token,
    loading,
    error,
    signup,
    login,
    logout,
    getProfile,
    isAuthenticated: !!token,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

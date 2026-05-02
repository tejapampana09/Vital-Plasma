import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI, userAPI } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('vp_token'));
  const [refreshToken, setRefreshToken] = useState(localStorage.getItem('vp_refresh_token'));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch user profile
  useEffect(() => {
    const fetchProfile = async () => {
      if (token) {
        try {
          const { data } = await userAPI.getProfile();
          setUser(data.user || data);
          setError(null);
        } catch (err) {
          console.error('Profile fetch error:', err);
          localStorage.removeItem('vp_token');
          setToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    };

    fetchProfile();
  }, [token]);

  const register = useCallback(async (userData) => {
    try {
      const { data } = await authAPI.register(userData);
      localStorage.setItem('vp_token', data.token);
      localStorage.setItem('vp_refresh_token', data.refreshToken);
      setToken(data.token);
      setRefreshToken(data.refreshToken);
      setUser(data.user);
      setError(null);
      return data;
    } catch (err) {
      const message = err.response?.data?.message || 'Registration failed';
      setError(message);
      throw err;
    }
  }, []);

  const login = useCallback(async (email, password) => {
    try {
      const { data } = await authAPI.login({ email, password });
      localStorage.setItem('vp_token', data.token);
      localStorage.setItem('vp_refresh_token', data.refreshToken);
      setToken(data.token);
      setRefreshToken(data.refreshToken);
      setUser(data.user);
      setError(null);
      return data;
    } catch (err) {
      const message = err.response?.data?.message || 'Login failed';
      setError(message);
      throw err;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await authAPI.logout();
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      localStorage.removeItem('vp_token');
      localStorage.removeItem('vp_refresh_token');
      setToken(null);
      setRefreshToken(null);
      setUser(null);
      setError(null);
    }
  }, []);

  const updateProfile = useCallback(async (profileData) => {
    try {
      const { data } = await userAPI.updateProfile(profileData);
      setUser(data.user || data);
      setError(null);
      return data;
    } catch (err) {
      const message = err.response?.data?.message || 'Profile update failed';
      setError(message);
      throw err;
    }
  }, []);

  const refreshAccessToken = useCallback(async () => {
    if (!refreshToken) {
      logout();
      return null;
    }

    try {
      const { data } = await authAPI.refreshToken({ refreshToken });
      localStorage.setItem('vp_token', data.token);
      setToken(data.token);
      setError(null);
      return data.token;
    } catch (err) {
      console.error('Token refresh failed:', err);
      logout();
      return null;
    }
  }, [refreshToken, logout]);

  const value = {
    user,
    token,
    refreshToken,
    loading,
    error,
    register,
    login,
    logout,
    updateProfile,
    refreshAccessToken,
    isAuthenticated: !!user
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

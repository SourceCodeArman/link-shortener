import React, { createContext, useState, useEffect, useContext } from 'react';
import * as authAPI from '../api/auth';
import { setTokens, clearTokens, getAccessToken, isAuthenticated } from '../utils/token';
import { clearSessionToken } from '../utils/session';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check if user is authenticated on mount
  useEffect(() => {
    const checkAuth = async () => {
      if (isAuthenticated()) {
        try {
          const response = await authAPI.getCurrentUser();
          setUser(response.data);
        } catch (err) {
          // Token might be invalid
          clearTokens();
          setUser(null);
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  /**
   * Register a new user
   */
  const register = async (username, email, password, password2) => {
    try {
      setError(null);
      const response = await authAPI.register(username, email, password, password2);
      const { access, refresh, user: userData, links_transferred } = response.data;
      
      // Store tokens
      setTokens(access, refresh);
      
      // Clear session token after successful registration
      clearSessionToken();
      
      // Set user data
      setUser(userData);
      
      return { success: true, links_transferred: links_transferred || 0 };
    } catch (err) {
      const errorMessage = err.response?.data?.error || err.response?.data || 'Registration failed';
      setError(errorMessage);
      throw err;
    }
  };

  /**
   * Login user
   */
  const login = async (username, password) => {
    try {
      setError(null);
      const response = await authAPI.login(username, password);
      const { access, refresh, links_transferred } = response.data;
      
      // Store tokens
      setTokens(access, refresh);
      
      // Clear session token after successful login
      clearSessionToken();
      
      // Get user data
      const userResponse = await authAPI.getCurrentUser();
      setUser(userResponse.data);
      
      return { success: true, links_transferred: links_transferred || 0 };
    } catch (err) {
      const errorMessage = err.response?.data?.error || err.response?.data?.non_field_errors?.[0] || 'Login failed';
      setError(errorMessage);
      throw err;
    }
  };

  /**
   * Logout user
   */
  const logout = () => {
    clearTokens();
    setUser(null);
    setError(null);
  };

  /**
   * Update user data
   */
  const updateUser = (userData) => {
    setUser(userData);
  };

  const value = {
    user,
    loading,
    error,
    isAuthenticated: !!user,
    register,
    login,
    logout,
    updateUser,
    setError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * Custom hook to use auth context
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};


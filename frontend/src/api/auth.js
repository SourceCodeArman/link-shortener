import axios from 'axios';
import api from './axios';
import { getSessionToken } from '../utils/session';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

/**
 * Register a new user
 */
export const register = async (username, email, password, password2) => {
  const sessionToken = getSessionToken();
  const response = await api.post('/auth/register/', {
    username,
    email,
    password,
    password2,
    session_token: sessionToken,
  });
  return response;
};

/**
 * Login user
 */
export const login = async (username, password) => {
  const sessionToken = getSessionToken();
  const response = await api.post('/auth/login/', {
    username,
    password,
    session_token: sessionToken,
  });
  return response;
};

/**
 * Get current user info
 */
export const getCurrentUser = async () => {
  const response = await api.get('/auth/user/');
  return response;
};

/**
 * Refresh access token
 * Note: This uses a separate axios instance without interceptors to avoid infinite loops
 */
export const refreshToken = async (refreshTokenValue) => {
  // Use a separate axios instance for refresh to avoid interceptors
  const response = await axios.post(`${API_URL}/auth/token/refresh/`, {
    refresh: refreshTokenValue,
  }, {
    headers: {
      'Content-Type': 'application/json',
    },
  });
  return response;
};

/**
 * Logout user (clear tokens on client side)
 */
export const logout = () => {
  // Note: Backend doesn't have a logout endpoint, we just clear tokens client-side
  // If using token blacklist, you would call the backend here
};


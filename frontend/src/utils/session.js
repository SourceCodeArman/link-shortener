import { v4 as uuidv4 } from 'uuid';

const SESSION_TOKEN_KEY = 'session_token';

/**
 * Generate a new session token (UUID)
 */
export const generateSessionToken = () => {
  return uuidv4();
};

/**
 * Get session token from localStorage, generate if it doesn't exist
 */
export const getSessionToken = () => {
  let token = localStorage.getItem(SESSION_TOKEN_KEY);
  if (!token) {
    token = generateSessionToken();
    localStorage.setItem(SESSION_TOKEN_KEY, token);
  }
  return token;
};

/**
 * Set session token in localStorage
 */
export const setSessionToken = (token) => {
  localStorage.setItem(SESSION_TOKEN_KEY, token);
};

/**
 * Clear session token from localStorage
 */
export const clearSessionToken = () => {
  localStorage.removeItem(SESSION_TOKEN_KEY);
};

/**
 * Initialize session token (call on app load)
 */
export const initializeSession = () => {
  return getSessionToken();
};


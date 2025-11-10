/**
 * Form validation utilities
 */

/**
 * Validate URL format
 */
export const validateURL = (url) => {
  if (!url || url.trim() === '') {
    return { isValid: false, error: 'URL is required' };
  }
  
  const urlPattern = /^(https?:\/\/)/i;
  if (!urlPattern.test(url)) {
    return { isValid: false, error: 'URL must start with http:// or https://' };
  }
  
  try {
    new URL(url);
    return { isValid: true, error: null };
  } catch (error) {
    return { isValid: false, error: 'Please enter a valid URL' };
  }
};

/**
 * Validate email format
 */
export const validateEmail = (email) => {
  if (!email || email.trim() === '') {
    return { isValid: false, error: 'Email is required' };
  }
  
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    return { isValid: false, error: 'Please enter a valid email address' };
  }
  
  return { isValid: true, error: null };
};

/**
 * Validate password
 */
export const validatePassword = (password) => {
  if (!password || password.trim() === '') {
    return { isValid: false, error: 'Password is required' };
  }
  
  if (password.length < 8) {
    return { isValid: false, error: 'Password must be at least 8 characters long' };
  }
  
  return { isValid: true, error: null };
};

/**
 * Validate short code
 */
export const validateShortCode = (code) => {
  if (!code || code.trim() === '') {
    return { isValid: false, error: 'Short code is required' };
  }
  
  if (code.length < 3) {
    return { isValid: false, error: 'Short code must be at least 3 characters' };
  }
  
  if (code.length > 20) {
    return { isValid: false, error: 'Short code must be no more than 20 characters' };
  }
  
  if (!/^[a-zA-Z0-9]+$/.test(code)) {
    return { isValid: false, error: 'Short code can only contain letters and numbers' };
  }
  
  const reservedPaths = ['admin', 'api', 'static', 'media', 'links', 'auth', 'login', 'logout', 'register'];
  if (reservedPaths.includes(code.toLowerCase())) {
    return { isValid: false, error: `Short code '${code}' is reserved` };
  }
  
  return { isValid: true, error: null };
};

/**
 * Validate username
 */
export const validateUsername = (username) => {
  if (!username || username.trim() === '') {
    return { isValid: false, error: 'Username is required' };
  }
  
  if (username.length < 3) {
    return { isValid: false, error: 'Username must be at least 3 characters long' };
  }
  
  if (username.length > 150) {
    return { isValid: false, error: 'Username must be no more than 150 characters' };
  }
  
  return { isValid: true, error: null };
};


import api from './axios';
import { getSessionToken } from '../utils/session';

/**
 * Create an anonymous short link
 */
export const createAnonymousLink = async (originalUrl, customShortCode = null) => {
  const sessionToken = getSessionToken();
  const data = {
    original_url: originalUrl,
    session_token: sessionToken,
  };
  
  if (customShortCode) {
    data.short_code = customShortCode;
  }
  
  const response = await api.post('/links/shorten/', data);
  return response;
};

/**
 * Get all user's links (paginated)
 */
export const getUserLinks = async (page = 1) => {
  const response = await api.get('/links/', {
    params: { page },
  });
  return response;
};

/**
 * Create a link (authenticated)
 */
export const createLink = async (originalUrl, customShortCode = null, expiresAt = null) => {
  const data = {
    original_url: originalUrl,
  };
  
  if (customShortCode) {
    data.short_code = customShortCode;
  }
  
  if (expiresAt) {
    data.expires_at = expiresAt;
  }
  
  const response = await api.post('/links/', data);
  return response;
};

/**
 * Get link details by ID
 */
export const getLink = async (linkId) => {
  const response = await api.get(`/links/${linkId}/`);
  return response;
};

/**
 * Update link (disable/enable, expires_at)
 */
export const updateLink = async (linkId, updates) => {
  const response = await api.patch(`/links/${linkId}/`, updates);
  return response;
};

/**
 * Delete a link
 */
export const deleteLink = async (linkId) => {
  const response = await api.delete(`/links/${linkId}/`);
  return response;
};

/**
 * Claim an anonymous link by short code
 */
export const claimLink = async (shortCode) => {
  const response = await api.post('/links/claim/', {
    short_code: shortCode,
  });
  return response;
};


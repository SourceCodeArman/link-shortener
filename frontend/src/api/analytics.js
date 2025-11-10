import api from './axios';

/**
 * Get analytics for a specific link
 */
export const getLinkAnalytics = async (linkId) => {
  const response = await api.get(`/links/${linkId}/analytics/`);
  return response;
};


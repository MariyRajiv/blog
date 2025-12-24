import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Articles API
export const articlesApi = {
  // Get all articles with optional filters
  getAll: async (params = {}) => {
    const response = await api.get('/articles', { params });
    return response.data;
  },

  // Get single article by ID
  getById: async (id) => {
    const response = await api.get(`/articles/${id}`);
    return response.data;
  },

  // Get article by slug
  getBySlug: async (slug) => {
    const response = await api.get(`/articles/slug/${slug}`);
    return response.data;
  },

  // Get latest article
  getLatest: async () => {
    const response = await api.get('/articles/latest');
    return response.data;
  },

  // Create new article
  create: async (data) => {
    const response = await api.post('/articles', data);
    return response.data;
  },

  // Update article
  update: async (id, data) => {
    const response = await api.put(`/articles/${id}`, data);
    return response.data;
  },

  // Delete article
  delete: async (id) => {
    const response = await api.delete(`/articles/${id}`);
    return response.data;
  },

  // Enrich article
  enrich: async (id, data) => {
    const response = await api.post(`/articles/${id}/enrich`, data);
    return response.data;
  },

  // Reset enrichment
  reset: async (id) => {
    const response = await api.post(`/articles/${id}/reset`);
    return response.data;
  },
};

// Enrichment API
export const enrichmentApi = {
  // Get pending articles
  getPending: async () => {
    const response = await api.get('/enrichment/pending');
    return response.data;
  },

  // Get enriched articles
  getEnriched: async () => {
    const response = await api.get('/enrichment/enriched');
    return response.data;
  },
};

// Scraping API
export const scrapingApi = {
  // Trigger scraping
  scrape: async () => {
    const response = await api.post('/scrape');
    return response.data;
  },
};

// Statistics API
export const statsApi = {
  // Get stats
  getStats: async () => {
    const response = await api.get('/stats');
    return response.data;
  },

  // Health check
  health: async () => {
    const response = await api.get('/health');
    return response.data;
  },
};

// Citations API
export const citationsApi = {
  // Get citations for an article
  getByArticle: async (articleId) => {
    const response = await api.get(`/articles/${articleId}/citations`);
    return response.data;
  },

  // Add citation
  create: async (articleId, data) => {
    const response = await api.post(`/articles/${articleId}/citations`, data);
    return response.data;
  },

  // Add multiple citations
  createBulk: async (articleId, citations) => {
    const response = await api.post(`/articles/${articleId}/citations/bulk`, { citations });
    return response.data;
  },

  // Delete citation
  delete: async (articleId, citationId) => {
    const response = await api.delete(`/articles/${articleId}/citations/${citationId}`);
    return response.data;
  },
};

export default api;

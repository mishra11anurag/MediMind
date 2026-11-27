/**
 * MediMind API Client
 * Connects to the existing FastAPI backend authentication endpoints
 */

const API_BASE = '/api/v1';

class ApiClient {
  constructor() {
    this.baseUrl = API_BASE;
    this.accessToken = null;
    this.refreshToken = null;
  }

  setTokens(accessToken, refreshToken) {
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;
    if (typeof window !== 'undefined') {
      localStorage.setItem('access_token', accessToken);
      localStorage.setItem('refresh_token', refreshToken);
    }
  }

  clearTokens() {
    this.accessToken = null;
    this.refreshToken = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
    }
  }

  loadStoredTokens() {
    if (typeof window !== 'undefined') {
      this.accessToken = localStorage.getItem('access_token');
      this.refreshToken = localStorage.getItem('refresh_token');
    }
  }

  getHeaders(includeAuth = true) {
    const headers = {
      'Content-Type': 'application/json',
    };

    if (includeAuth && this.accessToken) {
      headers['Authorization'] = `Bearer ${this.accessToken}`;
    }

    return headers;
  }

  async handleResponse(response) {
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const error = new Error(
        data.error ||
        data.detail?.error ||
        data.detail?.message ||
        (typeof data.detail === 'string' ? data.detail : 'An error occurred')
      );
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const config = {
      headers: this.getHeaders(options.auth !== false),
      credentials: 'include',
      ...options,
    };

    if (options.body && typeof options.body === 'object') {
      config.body = JSON.stringify(options.body);
    }

    const response = await fetch(url, config);
    return this.handleResponse(response);
  }

  // Auth endpoints
  async register(data) {
    return this.request('/auth/register', {
      method: 'POST',
      body: data,
    });
  }

  async login(data) {
    return this.request('/auth/login', {
      method: 'POST',
      body: data,
    });
  }

  async refresh(refreshToken) {
    return this.request('/auth/refresh', {
      method: 'POST',
      body: { refresh_token: refreshToken },
    });
  }

  async logout(refreshToken) {
    return this.request('/auth/logout', {
      method: 'POST',
      body: { refresh_token: refreshToken },
    });
  }

  async getMe() {
    return this.request('/auth/me');
  }
}

// Singleton instance
export const api = new ApiClient();

// Load stored tokens on initialization
if (typeof window !== 'undefined') {
  api.loadStoredTokens();
}

export default api;
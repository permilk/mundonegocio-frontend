// services/apiService.js
/**
 * Servicio de API - Wrapper para todas las llamadas HTTP
 * Incluye: retry logic, error handling, authentication
 */
import authService from './authService';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

class ApiService {
  constructor() {
    this.baseURL = API_URL;
    this.retryAttempts = 3;
    this.retryDelay = 1000; // ms
  }

  // Helper para construir URL completa
  _buildUrl(endpoint) {
    // Remover slash inicial si existe
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;
    return `${this.baseURL}/${cleanEndpoint}`;
  }

  // Helper para delay
  _delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Request con retry logic
  async _fetchWithRetry(url, options = {}, attempt = 1) {
    try {
      const response = await authService.authenticatedFetch(url, options);

      if (!response.ok) {
        // Si es error del servidor (5xx) y no es el último intento, retry
        if (response.status >= 500 && attempt < this.retryAttempts) {
          console.warn(`Retry attempt ${attempt} for ${url}`);
          await this._delay(this.retryDelay * attempt);
          return this._fetchWithRetry(url, options, attempt + 1);
        }

        // Parse error del servidor
        let errorMessage;
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.detail || `HTTP ${response.status}`;
        } catch {
          errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        }

        throw new Error(errorMessage);
      }

      return response;
    } catch (error) {
      // Si es error de red y no es el último intento, retry
      if (error.message.includes('fetch') && attempt < this.retryAttempts) {
        console.warn(`Network retry attempt ${attempt} for ${url}`);
        await this._delay(this.retryDelay * attempt);
        return this._fetchWithRetry(url, options, attempt + 1);
      }

      throw error;
    }
  }

  // GET request
  async get(endpoint, options = {}) {
    const url = this._buildUrl(endpoint);
    const response = await this._fetchWithRetry(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    return response.json();
  }

  // POST request
  async post(endpoint, data, options = {}) {
    const url = this._buildUrl(endpoint);
    const response = await this._fetchWithRetry(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      body: JSON.stringify(data),
      ...options,
    });

    return response.json();
  }

  // PUT request
  async put(endpoint, data, options = {}) {
    const url = this._buildUrl(endpoint);
    const response = await this._fetchWithRetry(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      body: JSON.stringify(data),
      ...options,
    });

    return response.json();
  }

  // DELETE request
  async delete(endpoint, options = {}) {
    const url = this._buildUrl(endpoint);
    const response = await this._fetchWithRetry(url, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    return response.json();
  }

  // Download file
  async download(endpoint, filename) {
    const url = this._buildUrl(endpoint);
    const response = await authService.authenticatedFetch(url);

    if (!response.ok) {
      throw new Error('Failed to download file');
    }

    const blob = await response.blob();
    
    // Crear link temporal y hacer click
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(downloadUrl);
  }

  // Health check
  async healthCheck() {
    try {
      const response = await fetch(this._buildUrl('/health'));
      return response.ok;
    } catch {
      return false;
    }
  }
}

export default new ApiService();

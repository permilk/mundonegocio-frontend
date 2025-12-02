// services/authService.js
/**
 * Servicio de Autenticación - Manejo de tokens JWT
 */

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

class AuthService {
  constructor() {
    this.tokenKey = 'mn_access_token';
    this.refreshTokenKey = 'mn_refresh_token';
    this.userKey = 'mn_user';
  }

  // Login
  async login(email, password) {
    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Error al iniciar sesión');
      }

      const data = await response.json();
      
      // Guardar tokens y usuario
      this.setToken(data.access_token);
      this.setRefreshToken(data.refresh_token);
      this.setUser(data.user);

      return data;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  // Logout
  logout() {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.refreshTokenKey);
    localStorage.removeItem(this.userKey);
    
    // Opcional: Notificar al backend
    fetch(`${API_URL}/api/auth/logout`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.getToken()}`,
      },
    }).catch(() => {}); // Ignorar errores
  }

  // Refresh token
  async refreshAccessToken() {
    const refreshToken = this.getRefreshToken();
    
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    try {
      const response = await fetch(`${API_URL}/api/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });

      if (!response.ok) {
        throw new Error('Failed to refresh token');
      }

      const data = await response.json();
      this.setToken(data.access_token);
      
      return data.access_token;
    } catch (error) {
      this.logout();
      throw error;
    }
  }

  // Verificar si está autenticado
  isAuthenticated() {
    const token = this.getToken();
    if (!token) return false;

    // Verificar si el token expiró
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const exp = payload.exp * 1000; // Convertir a milliseconds
      return Date.now() < exp;
    } catch {
      return false;
    }
  }

  // Obtener usuario actual
  getCurrentUser() {
    const userStr = localStorage.getItem(this.userKey);
    return userStr ? JSON.parse(userStr) : null;
  }

  // Setters y Getters
  setToken(token) {
    localStorage.setItem(this.tokenKey, token);
  }

  getToken() {
    return localStorage.getItem(this.tokenKey);
  }

  setRefreshToken(token) {
    localStorage.setItem(this.refreshTokenKey, token);
  }

  getRefreshToken() {
    return localStorage.getItem(this.refreshTokenKey);
  }

  setUser(user) {
    localStorage.setItem(this.userKey, JSON.stringify(user));
  }

  // Header de autorización
  getAuthHeader() {
    const token = this.getToken();
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  }

  // Fetch con auto-refresh de token
  async authenticatedFetch(url, options = {}) {
    const headers = {
      ...options.headers,
      ...this.getAuthHeader(),
    };

    let response = await fetch(url, { ...options, headers });

    // Si es 401, intentar refresh
    if (response.status === 401) {
      try {
        await this.refreshAccessToken();
        
        // Reintentar con nuevo token
        const newHeaders = {
          ...options.headers,
          ...this.getAuthHeader(),
        };
        response = await fetch(url, { ...options, headers: newHeaders });
      } catch (error) {
        this.logout();
        window.location.href = '/login';
        throw error;
      }
    }

    return response;
  }
}

export default new AuthService();

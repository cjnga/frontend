import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthResponse, AuthUser, ScanResult, ScanHistory } from '../types';

// ⚡ Production backend on Vercel
const FALLBACK_URL = 'https://backend-rosy-ten-50.vercel.app';
const API_BASE =
  process.env.EXPO_PUBLIC_API_BASE_URL?.trim() || FALLBACK_URL;
const REQUEST_TIMEOUT_MS = 30000; // 30s for AI analysis
const AUTH_TOKEN_KEY = 'phishguard_auth_token';

class ApiService {
  private baseUrl: string;
  private authToken: string | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async getAuthToken(): Promise<string | null> {
    if (this.authToken) {
      return this.authToken;
    }
    this.authToken = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
    return this.authToken;
  }

  private async setAuthToken(token: string | null): Promise<void> {
    this.authToken = token;
    if (token) {
      await AsyncStorage.setItem(AUTH_TOKEN_KEY, token);
      return;
    }
    await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
  }

  private async buildHeaders(extra?: HeadersInit): Promise<HeadersInit> {
    const token = await this.getAuthToken();
    const baseHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(extra as Record<string, string>),
    };
    if (token) {
      baseHeaders['X-Auth-Token'] = token;
    }
    return baseHeaders;
  }

  private async fetchWithTimeout(
    path: string,
    options?: RequestInit,
    timeoutMs = REQUEST_TIMEOUT_MS
  ): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      return await fetch(`${this.baseUrl}${path}`, {
        ...options,
        signal: controller.signal,
      });
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('Request timed out. Check backend server and network.');
      }
      throw new Error('Cannot reach backend. Check API URL and server status.');
    } finally {
      clearTimeout(timeoutId);
    }
  }

  async scan(contentType: string, content: string, title?: string): Promise<ScanResult> {
    const headers = await this.buildHeaders();
    const response = await this.fetchWithTimeout('/api/scan', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        content_type: contentType,
        content,
        title,
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      if (response.status === 401) {
        throw new Error('Please login first to scan and save your data.');
      }
      throw new Error(err.detail || `Scan failed (${response.status})`);
    }

    return response.json();
  }

  async getHistory(page = 1, perPage = 20): Promise<ScanHistory> {
    const headers = await this.buildHeaders();
    const response = await this.fetchWithTimeout(
      `/api/history?page=${page}&per_page=${perPage}`,
      { headers }
    );

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Please login first to view your history.');
      }
      throw new Error('Failed to fetch history');
    }

    return response.json();
  }

  async getScan(scanId: string): Promise<ScanResult> {
    const headers = await this.buildHeaders();
    const response = await this.fetchWithTimeout(`/api/scan/${scanId}`, { headers });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Please login first.');
      }
      throw new Error('Scan not found');
    }

    return response.json();
  }

  async clearHistory(): Promise<void> {
    const headers = await this.buildHeaders();
    const response = await this.fetchWithTimeout('/api/history', {
      method: 'DELETE',
      headers,
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Please login first.');
      }
      throw new Error('Failed to clear history');
    }
  }

  async signup(email: string, password: string, name?: string): Promise<AuthResponse> {
    const response = await this.fetchWithTimeout('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.detail || 'Signup failed');
    }

    await this.setAuthToken(data.token);
    return data;
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await this.fetchWithTimeout('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.detail || 'Login failed');
    }

    await this.setAuthToken(data.token);
    return data;
  }

  async getCurrentUser(): Promise<AuthUser | null> {
    const headers = await this.buildHeaders();
    if (!(headers as Record<string, string>)['X-Auth-Token']) {
      return null;
    }

    const response = await this.fetchWithTimeout('/api/auth/me', { headers });
    if (!response.ok) {
      if (response.status === 401) {
        await this.setAuthToken(null);
        return null;
      }
      throw new Error('Failed to load user');
    }
    return response.json();
  }

  async isLoggedIn(): Promise<boolean> {
    const token = await this.getAuthToken();
    return !!token;
  }

  async logout(): Promise<void> {
    const headers = await this.buildHeaders();
    if ((headers as Record<string, string>)['X-Auth-Token']) {
      await this.fetchWithTimeout('/api/auth/logout', {
        method: 'POST',
        headers,
      }).catch(() => undefined);
    }
    await this.setAuthToken(null);
  }

  async healthCheck(): Promise<boolean> {
    try {
      const response = await this.fetchWithTimeout('/health', undefined, 5000);
      return response.ok;
    } catch {
      return false;
    }
  }
}

export const api = new ApiService(API_BASE);

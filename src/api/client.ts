import { storage } from "../utils/storage";
import { API_URL } from "../utils/constants";

interface ApiError {
  error: string;
  status: number;
}

class ApiClient {
  private baseUrl: string;
  private isRefreshing = false;
  private refreshPromise: Promise<string | null> | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async getAuthHeaders(): Promise<Record<string, string>> {
    const token = await storage.getAccessToken();
    if (!token) return {};
    return { Authorization: `Bearer ${token}` };
  }

  private async refreshToken(): Promise<string | null> {
    const refreshToken = await storage.getRefreshToken();
    if (!refreshToken) return null;

    try {
      const response = await fetch(`${this.baseUrl}/api/auth/mobile/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });

      if (!response.ok) return null;

      const data = await response.json();
      await storage.setAccessToken(data.accessToken);
      return data.accessToken;
    } catch {
      return null;
    }
  }

  async request<T>(
    path: string,
    options: RequestInit = {}
  ): Promise<T> {
    const authHeaders = await this.getAuthHeaders();
    const url = `${this.baseUrl}${path}`;

    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...authHeaders,
        ...options.headers,
      },
    });

    // Token expired — try refresh
    if (response.status === 401) {
      if (!this.isRefreshing) {
        this.isRefreshing = true;
        this.refreshPromise = this.refreshToken();
      }

      const newToken = await this.refreshPromise;
      this.isRefreshing = false;
      this.refreshPromise = null;

      if (newToken) {
        // Retry with new token
        const retryResponse = await fetch(url, {
          ...options,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${newToken}`,
            ...options.headers,
          },
        });

        if (!retryResponse.ok) {
          const errorData = await retryResponse.json().catch(() => ({}));
          throw { error: errorData.error || "Request failed", status: retryResponse.status } as ApiError;
        }

        return retryResponse.json();
      }

      // Refresh failed — force logout
      await storage.clearAll();
      throw { error: "Session expired", status: 401 } as ApiError;
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw { error: errorData.error || "Request failed", status: response.status } as ApiError;
    }

    return response.json();
  }

  get<T>(path: string) {
    return this.request<T>(path, { method: "GET" });
  }

  post<T>(path: string, body?: unknown) {
    return this.request<T>(path, {
      method: "POST",
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  put<T>(path: string, body?: unknown) {
    return this.request<T>(path, {
      method: "PUT",
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  patch<T>(path: string, body?: unknown) {
    return this.request<T>(path, {
      method: "PATCH",
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  delete<T>(path: string) {
    return this.request<T>(path, { method: "DELETE" });
  }

  async upload<T>(path: string, formData: FormData): Promise<T> {
    const authHeaders = await this.getAuthHeaders();
    const url = `${this.baseUrl}${path}`;

    const response = await fetch(url, {
      method: "POST",
      headers: { ...authHeaders },
      body: formData,
    });

    if (response.status === 401) {
      if (!this.isRefreshing) {
        this.isRefreshing = true;
        this.refreshPromise = this.refreshToken();
      }
      const newToken = await this.refreshPromise;
      this.isRefreshing = false;
      this.refreshPromise = null;

      if (newToken) {
        const retryResponse = await fetch(url, {
          method: "POST",
          headers: { Authorization: `Bearer ${newToken}` },
          body: formData,
        });
        if (!retryResponse.ok) {
          const errorData = await retryResponse.json().catch(() => ({}));
          throw { error: errorData.error || "Upload failed", status: retryResponse.status } as ApiError;
        }
        return retryResponse.json();
      }

      await storage.clearAll();
      throw { error: "Session expired", status: 401 } as ApiError;
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw { error: errorData.error || "Upload failed", status: response.status } as ApiError;
    }

    return response.json();
  }

  async uploadPut<T>(path: string, formData: FormData): Promise<T> {
    const authHeaders = await this.getAuthHeaders();
    const url = `${this.baseUrl}${path}`;

    const response = await fetch(url, {
      method: "PUT",
      headers: { ...authHeaders },
      body: formData,
    });

    if (response.status === 401) {
      if (!this.isRefreshing) {
        this.isRefreshing = true;
        this.refreshPromise = this.refreshToken();
      }
      const newToken = await this.refreshPromise;
      this.isRefreshing = false;
      this.refreshPromise = null;

      if (newToken) {
        const retryResponse = await fetch(url, {
          method: "PUT",
          headers: { Authorization: `Bearer ${newToken}` },
          body: formData,
        });
        if (!retryResponse.ok) {
          const errorData = await retryResponse.json().catch(() => ({}));
          throw { error: errorData.error || "Upload failed", status: retryResponse.status } as ApiError;
        }
        return retryResponse.json();
      }

      await storage.clearAll();
      throw { error: "Session expired", status: 401 } as ApiError;
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw { error: errorData.error || "Upload failed", status: response.status } as ApiError;
    }

    return response.json();
  }
}

export const apiClient = new ApiClient(API_URL);

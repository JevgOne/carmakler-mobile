import { API_URL } from "../utils/constants";
import type { SessionUser } from "../stores/auth";

interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: SessionUser;
}

export const authApi = {
  async login(email: string, password: string): Promise<LoginResponse> {
    const response = await fetch(`${API_URL}/api/auth/mobile/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Přihlášení se nezdařilo");
    }

    return data;
  },

  async registerBroker(params: {
    token: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone: string;
  }): Promise<void> {
    const response = await fetch(`${API_URL}/api/auth/register/broker`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.error || "Registrace se nezdařila");
    }
  },

  async forgotPassword(email: string): Promise<void> {
    const response = await fetch(`${API_URL}/api/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.error || "Něco se pokazilo");
    }
  },

  async resetPassword(token: string, password: string): Promise<void> {
    const response = await fetch(`${API_URL}/api/auth/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.error || "Něco se pokazilo");
    }
  },

  async refresh(refreshToken: string): Promise<{ accessToken: string; user: SessionUser }> {
    const response = await fetch(`${API_URL}/api/auth/mobile/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Token refresh failed");
    }

    return data;
  },
};

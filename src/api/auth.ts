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

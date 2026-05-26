import { create } from "zustand";
import { storage } from "../utils/storage";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: string;
  status: string;
  firstName: string;
  lastName: string;
  avatar: string | null;
  level: string;
  onboardingStep: number;
  onboardingCompleted: boolean;
  isEmailVerified: boolean;
}

interface AuthState {
  user: SessionUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  biometricEnabled: boolean;

  initialize: () => Promise<void>;
  login: (accessToken: string, refreshToken: string, user: SessionUser) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: SessionUser) => Promise<void>;
  setBiometricEnabled: (enabled: boolean) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  biometricEnabled: false,

  initialize: async () => {
    const [user, biometricEnabled] = await Promise.all([
      storage.getUser<SessionUser>(),
      storage.isBiometricEnabled(),
    ]);
    const token = await storage.getAccessToken();
    set({
      user,
      isAuthenticated: !!user && !!token,
      isLoading: false,
      biometricEnabled,
    });
  },

  login: async (accessToken, refreshToken, user) => {
    await Promise.all([
      storage.setAccessToken(accessToken),
      storage.setRefreshToken(refreshToken),
      storage.setUser(user),
    ]);
    set({ user, isAuthenticated: true });
  },

  logout: async () => {
    await storage.clearAll();
    set({ user: null, isAuthenticated: false });
  },

  updateUser: async (user) => {
    await storage.setUser(user);
    set({ user });
  },

  setBiometricEnabled: async (enabled) => {
    await storage.setBiometricEnabled(enabled);
    set({ biometricEnabled: enabled });
  },
}));

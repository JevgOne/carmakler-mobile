import { apiClient } from "./client";

// --- Types ---

export type PartnerType = "AUTOBAZAR" | "VRAKOVISTE";

export interface PartnerDashboardBazar {
  type: "AUTOBAZAR";
  stats: {
    totalVehicles: number;
    activeVehicles: number;
    leadsThisMonth: number;
    soldVehicles: number;
  };
  recentLeads: PartnerLead[];
}

export interface PartnerDashboardVrakoviste {
  type: "VRAKOVISTE";
  stats: {
    totalParts: number;
    activeParts: number;
    ordersThisMonth: number;
  };
}

export type PartnerDashboard = PartnerDashboardBazar | PartnerDashboardVrakoviste;

export interface PartnerLead {
  id: string;
  partnerId: string;
  vehicleId: string | null;
  name: string;
  phone: string | null;
  email: string | null;
  message: string | null;
  status: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  vehicle: { id: string; brand: string; model: string; year: number } | null;
}

export interface PartnerVehicle {
  id: string;
  brand: string;
  model: string;
  variant: string | null;
  year: number;
  mileage: number;
  price: number;
  status: string;
  fuelType: string;
  transmission: string;
  condition: string;
  viewCount: number;
  createdAt: string;
  images: { url: string; isPrimary: boolean }[];
  _count: { inquiries: number };
}

export interface PartnerProfile {
  id: string;
  name: string;
  description: string | null;
  phone: string | null;
  email: string | null;
  web: string | null;
  address: string | null;
  city: string | null;
  logo: string | null;
  openingHours: Record<string, { open: string; close: string }> | null;
}

export interface UpdatePartnerProfileInput {
  description?: string;
  phone?: string;
  email?: string;
  web?: string;
  address?: string;
  openingHours?: Record<string, { open: string; close: string }> | null;
}

// --- API ---

export const partnerApi = {
  getDashboard() {
    return apiClient.get<PartnerDashboard>("/api/partner/dashboard");
  },

  getVehicles(params?: { status?: string; page?: number; q?: string }) {
    const qs = new URLSearchParams();
    if (params?.status) qs.set("status", params.status);
    if (params?.page) qs.set("page", String(params.page));
    if (params?.q) qs.set("q", params.q);
    const q = qs.toString();
    return apiClient.get<{ vehicles: PartnerVehicle[]; total: number; page: number; totalPages: number }>(
      `/api/partner/vehicles${q ? `?${q}` : ""}`
    );
  },

  createVehicle(data: Record<string, unknown>) {
    return apiClient.post<PartnerVehicle>("/api/partner/vehicles", data);
  },

  getLeads(params?: { status?: string; page?: number }) {
    const qs = new URLSearchParams();
    if (params?.status) qs.set("status", params.status);
    if (params?.page) qs.set("page", String(params.page));
    const q = qs.toString();
    return apiClient.get<{ leads: PartnerLead[]; total: number; page: number; totalPages: number }>(
      `/api/partner/leads${q ? `?${q}` : ""}`
    );
  },

  getProfile() {
    return apiClient.get<PartnerProfile>("/api/partner/profile");
  },

  updateProfile(data: UpdatePartnerProfileInput) {
    return apiClient.put<PartnerProfile>("/api/partner/profile", data);
  },
};

// --- Helpers ---

export const LEAD_STATUS_LABELS: Record<string, string> = {
  NOVY: "Nový",
  KONTAKTOVAN: "Kontaktován",
  DOMLUVENO: "Domluveno",
  PRODANO: "Prodáno",
  NEZAJEM: "Nezájem",
};

export const LEAD_STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  NOVY: { bg: "#DBEAFE", text: "#2563EB" },
  KONTAKTOVAN: { bg: "#FEF3C7", text: "#D97706" },
  DOMLUVENO: { bg: "#D1FAE5", text: "#065F46" },
  PRODANO: { bg: "#D1FAE5", text: "#065F46" },
  NEZAJEM: { bg: "#F3F4F6", text: "#6B7280" },
};

import { apiClient } from "./client";

// ── Types ──────────────────────────────────────────────────────────

export interface PublicVehicle {
  id: string;
  brand: string;
  model: string;
  variant: string | null;
  year: number;
  mileage: number;
  price: number;
  fuelType: string;
  transmission: string;
  bodyType: string | null;
  condition: string;
  city: string;
  status: string;
  slug: string;
  images: { url: string; isPrimary: boolean }[];
  broker: { id: string; firstName: string; lastName: string; slug: string } | null;
}

export interface VehicleDetail extends PublicVehicle {
  vin: string | null;
  enginePower: number | null;
  engineCapacity: number | null;
  color: string | null;
  doorsCount: number | null;
  seatsCount: number | null;
  stkValidUntil: string | null;
  serviceBook: boolean;
  priceNegotiable: boolean;
  equipment: string | null;
  description: string | null;
  viewCount: number;
  createdAt: string;
  broker: {
    id: string; firstName: string; lastName: string;
    phone: string | null; email: string; slug: string; avatar: string | null;
  } | null;
}

export interface PublicVehiclesResponse {
  vehicles: PublicVehicle[];
  total: number;
  page: number;
  totalPages: number;
}

export interface Favorite {
  id: string;
  listingId: string | null;
  partId: string | null;
  createdAt: string;
  listing: PublicVehicle | null;
  part: { id: string; name: string; slug: string; price: number; stock: number; images: { url: string }[] } | null;
}

// ── Label maps ─────────────────────────────────────────────────────

export const FUEL_LABELS: Record<string, string> = {
  BENZIN: "Benzín", DIESEL: "Diesel", HYBRID: "Hybrid",
  ELECTRIC: "Elektro", CNG: "CNG", LPG: "LPG",
};

export const TRANSMISSION_LABELS: Record<string, string> = {
  MANUAL: "Manuální", AUTOMATIC: "Automatická",
};

// ── API methods ────────────────────────────────────────────────────

function buildQs(params: Record<string, string | number | undefined>): string {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v != null && v !== "") qs.set(k, String(v));
  });
  const str = qs.toString();
  return str ? `?${str}` : "";
}

export const buyerApi = {
  getVehicles: (params?: {
    brand?: string; model?: string; fuelType?: string; transmission?: string;
    minPrice?: number; maxPrice?: number; minYear?: number; maxYear?: number;
    sort?: string; page?: number; limit?: number;
  }) => apiClient.get<PublicVehiclesResponse>(`/api/vehicles${buildQs(params ?? {})}`),

  getVehicle: (id: string) =>
    apiClient.get<{ vehicle: VehicleDetail }>(`/api/vehicles/${id}`),

  getFavorites: () =>
    apiClient.get<{ favorites: Favorite[] }>("/api/favorites"),

  toggleFavorite: (data: { listingId?: string; partId?: string }) =>
    apiClient.post<{ favorited: boolean }>("/api/favorites", data),
};

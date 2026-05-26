import { apiClient } from "./client";

export interface Lead {
  id: string;
  brand: string;
  model: string;
  year: number | null;
  mileage: number | null;
  price: number | null;
  city: string | null;
  sellerName: string | null;
  sellerPhone: string | null;
  status: "NEW" | "ASSIGNED" | "CONTACTED" | "MEETING" | "VEHICLE_ADDED" | "REJECTED";
  source: string | null;
  primaryImage: string | null;
  createdAt: string;
}

export interface LeadDetail extends Lead {
  description: string | null;
  sellerEmail: string | null;
  address: string | null;
  images: string[];
  timeline: { id: string; action: string; note: string | null; createdAt: string }[];
  equipment: string | null;
  fuelType: string | null;
  transmission: string | null;
  vin: string | null;
}

export const leadsApi = {
  getLeads(status?: string) {
    const qs = status ? `?status=${status}` : "";
    return apiClient.get<{ leads: Lead[] }>(`/api/leads${qs}`);
  },

  getLead(id: string) {
    return apiClient.get<LeadDetail>(`/api/leads/${id}`);
  },

  updateLeadStatus(id: string, status: string, note?: string) {
    return apiClient.put<{ lead: Lead }>(`/api/leads/${id}/status`, { status, note });
  },
};

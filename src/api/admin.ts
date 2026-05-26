import { apiClient } from "./client";

export interface ManagerStats {
  totalBrokers: number;
  activeVehicles: number;
  pendingVehicles: number;
  pendingOnboarding: number;
  monthlyCommission: number;
  monthlySales: number;
}

export interface AdminVehicleItem {
  id: string;
  name: string;
  vin: string;
  brokerName: string;
  brokerInitials: string;
  price: string;
  status: string;
  trustScore: number | null;
  date: string;
  imageUrl: string | null;
}

export interface AdminVehicleDetail {
  id: string;
  brand: string;
  model: string;
  variant: string | null;
  vin: string;
  year: number;
  mileage: number;
  price: number;
  priceNegotiable: boolean;
  status: string;
  condition: string;
  fuelType: string;
  transmission: string;
  enginePower: number | null;
  bodyType: string | null;
  color: string | null;
  description: string | null;
  equipment: string | null;
  city: string;
  trustScore: number | null;
  viewCount: number;
  sellerName: string | null;
  sellerPhone: string | null;
  sellerEmail: string | null;
  rejectionReason: string | null;
  createdAt: string;
  broker: { id: string; firstName: string; lastName: string; email: string; phone: string | null } | null;
  images: { id: string; url: string; isPrimary: boolean; order: number }[];
  changeLog: { id: string; action: string; createdAt: string; details: string | null }[];
}

export const adminApi = {
  getManagerStats() {
    return apiClient.get<ManagerStats>("/api/manager/stats");
  },

  getVehicles(status?: string) {
    const qs = status ? `?status=${status}` : "";
    return apiClient.get<{ vehicles: AdminVehicleItem[] }>(`/api/admin/vehicles${qs}`);
  },

  getVehicleDetail(id: string) {
    return apiClient.get<{ vehicle: AdminVehicleDetail }>(`/api/admin/vehicles/${id}`);
  },

  approveVehicle(id: string) {
    return apiClient.post<{ vehicle: { id: string } }>(`/api/admin/vehicles/${id}/approve`, { action: "approve" });
  },

  rejectVehicle(id: string, reason: string) {
    return apiClient.post<{ vehicle: { id: string } }>(`/api/admin/vehicles/${id}/approve`, { action: "reject", reason });
  },

  updateVehicle(id: string, data: Record<string, unknown>) {
    return apiClient.put<{ vehicle: AdminVehicleDetail }>(`/api/admin/vehicles/${id}`, data);
  },

  getWorkflowStats() {
    return apiClient.get<{
      stats: { totalOpen: number; assignedToMe: number; createdByMe: number; queuedForRole: number; slaBreached: number; resolvedToday: number };
    }>("/api/workflow/stats");
  },

  getAdminNotifications() {
    return apiClient.get<{
      notifications: { id: string; title: string; body: string; type: string; read: boolean; createdAt: string }[];
      unreadCount: number;
    }>("/api/admin/notifications");
  },
};

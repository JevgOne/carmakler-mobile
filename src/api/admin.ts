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

  markNotificationsRead(ids: string[]) {
    return apiClient.patch<{ success: boolean }>("/api/admin/notifications", { ids });
  },

  // Brokers
  getBrokers() {
    return apiClient.get<{ brokers: AdminBrokerItem[]; onboardingBrokers: OnboardingBrokerItem[] }>("/api/admin/brokers");
  },

  getBrokerDetail(id: string) {
    return apiClient.get<{ broker: AdminBrokerDetail }>(`/api/admin/brokers/${id}`);
  },

  activateBroker(id: string) {
    return apiClient.put<{ broker: { id: string } }>(`/api/admin/brokers/${id}/activate`);
  },

  updateBrokerStatus(id: string, status: string) {
    return apiClient.patch<{ broker: { id: string } }>(`/api/admin/brokers/${id}`, { status });
  },

  // Leads
  getLeads(params?: { status?: string; page?: number }) {
    const qs = new URLSearchParams();
    if (params?.status) qs.set("status", params.status);
    if (params?.page) qs.set("page", String(params.page));
    const q = qs.toString();
    return apiClient.get<{ leads: AdminLead[]; total: number; page: number; totalPages: number }>(`/api/leads${q ? `?${q}` : ""}`);
  },

  getLeadDetail(id: string) {
    return apiClient.get<{ lead: AdminLead }>(`/api/leads/${id}`);
  },

  assignLead(id: string, assignedToId: string) {
    return apiClient.put<{ lead: { id: string } }>(`/api/leads/${id}/assign`, { assignedToId });
  },

  updateLeadStatus(id: string, status: string) {
    return apiClient.put<{ status: string }>(`/api/leads/${id}/status`, { status });
  },

  getLeadStats() {
    return apiClient.get<{ total: number; new: number; assigned: number; contacted: number; meeting: number; added: number; rejected: number }>("/api/leads/stats");
  },

  // Workflow
  getWorkflowRequests(params?: { scope?: string; status?: string; cursor?: string }) {
    const qs = new URLSearchParams();
    qs.set("take", "20");
    if (params?.scope) qs.set("scope", params.scope);
    if (params?.status) qs.set("status", params.status);
    if (params?.cursor) qs.set("cursor", params.cursor);
    return apiClient.get<{ requests: WorkflowRequestItem[]; nextCursor: string | null; hasMore: boolean }>(`/api/workflow?${qs}`);
  },

  getWorkflowDetail(id: string) {
    return apiClient.get<{ request: WorkflowRequestDetail }>(`/api/workflow/${id}`);
  },

  updateWorkflow(id: string, data: Record<string, unknown>) {
    return apiClient.patch<{ request: WorkflowRequestItem }>(`/api/workflow/${id}`, data);
  },
};

// Broker types
export interface AdminBrokerItem {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  region: string;
  vehicles: number;
  status: string;
  createdAt: string;
}

export interface OnboardingBrokerItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string | null;
  quizScore: number | undefined;
  quizTotal: number;
  documentsUploaded: boolean;
  contractSigned: boolean;
  onboardingStep: string;
  createdAt: string;
}

export interface AdminBrokerDetail {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  status: string;
  bio: string | null;
  specializations: string[];
  cities: string[];
  ico: string | null;
  bankAccount: string | null;
}

// Lead types
export interface AdminLead {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  city: string | null;
  brand: string | null;
  model: string | null;
  status: string;
  source: string;
  createdAt: string;
  assignedTo: { id: string; firstName: string; lastName: string } | null;
  region: { id: string; name: string } | null;
  vehicle: { id: string; brand: string; model: string } | null;
}

// Workflow types
export interface WorkflowRequestItem {
  id: string;
  title: string;
  type: string;
  priority: string;
  status: string;
  slaBreached: boolean;
  createdAt: string;
  createdBy: { firstName: string; lastName: string; role: string };
  assignedTo: { firstName: string; lastName: string; role: string } | null;
  vehicle: { id: string; brand: string; model: string } | null;
  _count: { comments: number; documents: number };
}

export interface WorkflowRequestDetail extends WorkflowRequestItem {
  description: string | null;
  resolution: string | null;
  resolvedAt: string | null;
  dueAt: string | null;
  steps: { id: string; action: string; fromStatus: string; toStatus: string; note: string | null; createdAt: string }[];
  comments: { id: string; text: string; user: { firstName: string; lastName: string }; createdAt: string }[];
}

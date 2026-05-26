import { apiClient } from "./client";

// ── Types ──────────────────────────────────────────────────────────

export type OpportunityStatus =
  | "PENDING_APPROVAL" | "FUNDING" | "FUNDED" | "IN_REPAIR"
  | "FOR_SALE" | "SOLD" | "PAYOUT_PENDING" | "COMPLETED" | "CANCELLED";

export type InvestmentPaymentStatus = "PENDING" | "CONFIRMED" | "REFUNDED";
export type NegotiationStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "EXPIRED" | "SUPERSEDED";

export interface Opportunity {
  id: string;
  dealerId: string;
  brand: string;
  model: string;
  year: number;
  mileage: number;
  vin: string | null;
  condition: string;
  photos: string | null;
  purchasePrice: number;
  repairCost: number;
  estimatedSalePrice: number;
  actualSalePrice: number | null;
  status: OpportunityStatus;
  fundedAmount: number;
  totalNeeded: number;
  confirmedFunding: number;
  dealScore: number | null;
  createdAt: string;
  dealer: { id: string; firstName: string; lastName: string; companyName: string };
}

export interface OpportunityDetail extends Opportunity {
  repairDescription: string | null;
  repairPhotos: string | null;
  repairProgress: number;
  repairMilestones: string | null;
  agreedDealerSharePct: number | null;
  agreedInvestorSharePct: number | null;
  carmaklerFeePct: number;
  soldAt: string | null;
  dealer: Opportunity["dealer"] & { avatar: string | null };
  investments: Investment[];
}

export interface Investment {
  id: string;
  investorId: string;
  opportunityId: string;
  amount: number;
  paymentStatus: InvestmentPaymentStatus;
  returnAmount: number | null;
  paidOutAt: string | null;
  createdAt: string;
  investor: { id: string; firstName: string; lastName: string };
  opportunity?: Opportunity;
}

export interface Negotiation {
  id: string;
  opportunityId: string;
  fromUserId: string;
  fromRole: string;
  toUserId: string;
  dealerSharePct: number;
  investorSharePct: number;
  message: string | null;
  round: number;
  status: NegotiationStatus;
  createdAt: string;
  respondedAt: string | null;
  fromUser: { id: string; firstName: string; lastName: string };
  toUser: { id: string; firstName: string; lastName: string };
  opportunity?: { id: string; brand: string; model: string; year: number; status: string };
}

export interface Milestone {
  label: string;
  progressPct: number;
  photos?: string[];
  note?: string;
  date: string;
}

export interface MarketplaceNotification {
  id: string;
  type: string;
  title: string;
  body: string;
  link: string | null;
  read: boolean;
  createdAt: string;
}

export interface CreateOpportunityInput {
  brand: string;
  model: string;
  year: number;
  mileage: number;
  vin?: string;
  condition: string;
  photos?: string[];
  purchasePrice: number;
  repairCost: number;
  estimatedSalePrice: number;
  repairDescription?: string;
  repairPhotos?: string[];
}

// ── Response types ─────────────────────────────────────────────────

export interface OpportunitiesResponse {
  opportunities: Opportunity[];
  total: number;
  page: number;
  totalPages: number;
}

export interface InvestmentsResponse {
  investments: Investment[];
  total: number;
  page: number;
  totalPages: number;
}

export interface MilestonesResponse {
  milestones: Milestone[];
  repairProgress: number;
  status: string;
}

export interface NotificationsResponse {
  notifications: MarketplaceNotification[];
  unreadCount: number;
  hasMore: boolean;
}

// ── Stats (role-dependent response) ────────────────────────────────

export interface DealerStats {
  totalOpportunities: number;
  activeOpportunities: number;
  completedDeals: number;
  totalEarnings: number;
}

export interface InvestorStats {
  totalInvestments: number;
  totalInvested: number;
  pendingAmount: number;
  totalReturns: number;
  averageROI: number;
  completedPayouts: number;
}

// ── Label maps ─────────────────────────────────────────────────────

export const STATUS_LABELS: Record<string, string> = {
  PENDING_APPROVAL: "Čeká na schválení",
  FUNDING: "Financování",
  FUNDED: "Financováno",
  IN_REPAIR: "Oprava",
  FOR_SALE: "Na prodej",
  SOLD: "Prodáno",
  PAYOUT_PENDING: "Čeká výplata",
  COMPLETED: "Dokončeno",
  CANCELLED: "Zrušeno",
};

export const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  PENDING_APPROVAL: { bg: "#F3F4F6", text: "#6B7280" },
  FUNDING: { bg: "#DBEAFE", text: "#2563EB" },
  FUNDED: { bg: "#D1FAE5", text: "#065F46" },
  IN_REPAIR: { bg: "#FEF3C7", text: "#D97706" },
  FOR_SALE: { bg: "#E0E7FF", text: "#4F46E5" },
  SOLD: { bg: "#FCE7F3", text: "#BE185D" },
  PAYOUT_PENDING: { bg: "#FED7AA", text: "#C2410C" },
  COMPLETED: { bg: "#D1FAE5", text: "#065F46" },
  CANCELLED: { bg: "#FEE2E2", text: "#DC2626" },
};

export const NEGOTIATION_STATUS_LABELS: Record<string, string> = {
  PENDING: "Čeká",
  ACCEPTED: "Přijato",
  REJECTED: "Zamítnuto",
  EXPIRED: "Expirováno",
  SUPERSEDED: "Nahrazeno",
};

export const CONDITION_OPTIONS = [
  { key: "EXCELLENT", label: "Výborný" },
  { key: "GOOD", label: "Dobrý" },
  { key: "FAIR", label: "Průměrný" },
  { key: "POOR", label: "Špatný" },
  { key: "DAMAGED", label: "Poškozený" },
  { key: "SALVAGE", label: "Vrak" },
];

// ── API methods ────────────────────────────────────────────────────

function buildQs(params: Record<string, string | number | undefined>): string {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v != null) qs.set(k, String(v));
  });
  const str = qs.toString();
  return str ? `?${str}` : "";
}

export const marketplaceApi = {
  // Stats
  getStats: () =>
    apiClient.get<{ stats: DealerStats | InvestorStats }>("/api/marketplace/stats"),

  // Opportunities
  getOpportunities: (params?: { status?: string; dealerId?: string; sort?: string; page?: number; limit?: number }) =>
    apiClient.get<OpportunitiesResponse>(`/api/marketplace/opportunities${buildQs(params ?? {})}`),

  getOpportunity: (id: string) =>
    apiClient.get<{ opportunity: OpportunityDetail }>(`/api/marketplace/opportunities/${id}`),

  createOpportunity: (data: CreateOpportunityInput) =>
    apiClient.post<{ opportunity: Opportunity }>("/api/marketplace/opportunities", data),

  // Milestones
  getMilestones: (opportunityId: string) =>
    apiClient.get<MilestonesResponse>(`/api/marketplace/opportunities/${opportunityId}/milestones`),

  addMilestone: (opportunityId: string, data: { label: string; progressPct: number; photos?: string[]; note?: string }) =>
    apiClient.post<{ milestone: Milestone; milestones: Milestone[]; repairProgress: number }>(
      `/api/marketplace/opportunities/${opportunityId}/milestones`, data
    ),

  // Investments
  getInvestments: (params?: { paymentStatus?: string; opportunityId?: string; page?: number }) =>
    apiClient.get<InvestmentsResponse>(`/api/marketplace/investments${buildQs(params ?? {})}`),

  createInvestment: (data: { opportunityId: string; amount: number }) =>
    apiClient.post<{ investment: Investment }>("/api/marketplace/investments", data),

  // Negotiations
  getNegotiations: (opportunityId?: string) =>
    apiClient.get<{ negotiations: Negotiation[] }>(
      `/api/marketplace/negotiations${opportunityId ? `?opportunityId=${opportunityId}` : ""}`
    ),

  createNegotiation: (data: { opportunityId: string; investorId: string; dealerSharePct: number; message?: string }) =>
    apiClient.post<{ negotiation: Negotiation }>("/api/marketplace/negotiations", data),

  respondNegotiation: (id: string, data: { action: "ACCEPT" | "REJECT" | "COUNTER"; dealerSharePct?: number; message?: string }) =>
    apiClient.post<{ negotiation: Negotiation }>(`/api/marketplace/negotiations/${id}/respond`, data),

  // Notifications
  getNotifications: (limit = 20) =>
    apiClient.get<NotificationsResponse>(`/api/marketplace/notifications?limit=${limit}`),

  markNotificationRead: (id: string) =>
    apiClient.put<{ success: boolean }>(`/api/marketplace/notifications/${id}/read`),

  markAllNotificationsRead: () =>
    apiClient.put<{ success: boolean; count: number }>("/api/marketplace/notifications/read-all"),
};

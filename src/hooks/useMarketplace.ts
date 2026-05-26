import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  marketplaceApi,
  type CreateOpportunityInput,
} from "../api/marketplace";

// ── Query keys ─────────────────────────────────────────────────────

const keys = {
  stats: ["marketplace", "stats"] as const,
  opportunities: (p?: Record<string, unknown>) => ["marketplace", "opportunities", p] as const,
  opportunity: (id: string) => ["marketplace", "opportunity", id] as const,
  milestones: (id: string) => ["marketplace", "milestones", id] as const,
  investments: (p?: Record<string, unknown>) => ["marketplace", "investments", p] as const,
  negotiations: (oppId?: string) => ["marketplace", "negotiations", oppId] as const,
  notifications: ["marketplace", "notifications"] as const,
};

// ── Stats ──────────────────────────────────────────────────────────

export function useMarketplaceStats() {
  return useQuery({
    queryKey: keys.stats,
    queryFn: () => marketplaceApi.getStats(),
    staleTime: 60_000,
  });
}

// ── Opportunities ──────────────────────────────────────────────────

export function useOpportunities(params?: { status?: string; dealerId?: string; sort?: string; page?: number }) {
  return useQuery({
    queryKey: keys.opportunities(params),
    queryFn: () => marketplaceApi.getOpportunities(params),
  });
}

export function useOpportunity(id: string) {
  return useQuery({
    queryKey: keys.opportunity(id),
    queryFn: () => marketplaceApi.getOpportunity(id),
    enabled: !!id,
  });
}

export function useCreateOpportunity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateOpportunityInput) => marketplaceApi.createOpportunity(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["marketplace", "opportunities"] });
      qc.invalidateQueries({ queryKey: keys.stats });
    },
  });
}

// ── Milestones ─────────────────────────────────────────────────────

export function useMilestones(opportunityId: string) {
  return useQuery({
    queryKey: keys.milestones(opportunityId),
    queryFn: () => marketplaceApi.getMilestones(opportunityId),
    enabled: !!opportunityId,
  });
}

export function useAddMilestone(opportunityId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { label: string; progressPct: number; photos?: string[]; note?: string }) =>
      marketplaceApi.addMilestone(opportunityId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.milestones(opportunityId) });
      qc.invalidateQueries({ queryKey: keys.opportunity(opportunityId) });
    },
  });
}

// ── Investments ────────────────────────────────────────────────────

export function useInvestments(params?: { paymentStatus?: string; opportunityId?: string; page?: number }) {
  return useQuery({
    queryKey: keys.investments(params),
    queryFn: () => marketplaceApi.getInvestments(params),
  });
}

export function useCreateInvestment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { opportunityId: string; amount: number }) =>
      marketplaceApi.createInvestment(data),
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: ["marketplace", "investments"] });
      qc.invalidateQueries({ queryKey: keys.opportunity(variables.opportunityId) });
      qc.invalidateQueries({ queryKey: keys.stats });
    },
  });
}

// ── Negotiations ───────────────────────────────────────────────────

export function useNegotiations(opportunityId?: string) {
  return useQuery({
    queryKey: keys.negotiations(opportunityId),
    queryFn: () => marketplaceApi.getNegotiations(opportunityId),
  });
}

export function useCreateNegotiation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { opportunityId: string; investorId: string; dealerSharePct: number; message?: string }) =>
      marketplaceApi.createNegotiation(data),
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: keys.negotiations(variables.opportunityId) });
    },
  });
}

export function useRespondNegotiation(negotiationId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { action: "ACCEPT" | "REJECT" | "COUNTER"; dealerSharePct?: number; message?: string }) =>
      marketplaceApi.respondNegotiation(negotiationId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["marketplace", "negotiations"] });
      qc.invalidateQueries({ queryKey: ["marketplace", "opportunities"] });
    },
  });
}

// ── Notifications ──────────────────────────────────────────────────

export function useMarketplaceNotifications(limit = 20) {
  return useQuery({
    queryKey: keys.notifications,
    queryFn: () => marketplaceApi.getNotifications(limit),
  });
}

export function useMarkNotificationRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => marketplaceApi.markNotificationRead(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.notifications });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => marketplaceApi.markAllNotificationsRead(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.notifications });
    },
  });
}

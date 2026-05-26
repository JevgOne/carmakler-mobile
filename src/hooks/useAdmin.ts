import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from "@tanstack/react-query";
import { adminApi } from "../api/admin";

export function useManagerStats() {
  return useQuery({
    queryKey: ["admin", "stats"],
    queryFn: () => adminApi.getManagerStats(),
    staleTime: 60_000,
  });
}

export function useAdminVehicles(status?: string) {
  return useQuery({
    queryKey: ["admin", "vehicles", status],
    queryFn: () => adminApi.getVehicles(status),
  });
}

export function useAdminVehicleDetail(id: string) {
  return useQuery({
    queryKey: ["admin", "vehicle", id],
    queryFn: () => adminApi.getVehicleDetail(id),
    enabled: !!id,
  });
}

export function useApproveVehicle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.approveVehicle(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "vehicles"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "vehicle"] });
    },
  });
}

export function useRejectVehicle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => adminApi.rejectVehicle(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "vehicles"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "vehicle"] });
    },
  });
}

export function useWorkflowStats() {
  return useQuery({
    queryKey: ["workflow", "stats"],
    queryFn: () => adminApi.getWorkflowStats(),
    staleTime: 60_000,
  });
}

export function useAdminNotifications() {
  return useQuery({
    queryKey: ["admin", "notifications"],
    queryFn: () => adminApi.getAdminNotifications(),
  });
}

export function useMarkNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (ids: string[]) => adminApi.markNotificationsRead(ids),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "notifications"] });
    },
  });
}

// Brokers
export function useAdminBrokers() {
  return useQuery({
    queryKey: ["admin", "brokers"],
    queryFn: () => adminApi.getBrokers(),
  });
}

export function useAdminBrokerDetail(id: string) {
  return useQuery({
    queryKey: ["admin", "broker", id],
    queryFn: () => adminApi.getBrokerDetail(id),
    enabled: !!id,
  });
}

export function useActivateBroker() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.activateBroker(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "brokers"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
    },
  });
}

export function useUpdateBrokerStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => adminApi.updateBrokerStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "brokers"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "broker"] });
    },
  });
}

// Leads
export function useAdminLeads(status?: string) {
  return useQuery({
    queryKey: ["admin", "leads", status],
    queryFn: () => adminApi.getLeads(status ? { status } : undefined),
  });
}

export function useAdminLeadDetail(id: string) {
  return useQuery({
    queryKey: ["admin", "lead", id],
    queryFn: () => adminApi.getLeadDetail(id),
    enabled: !!id,
  });
}

export function useAssignLead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, assignedToId }: { id: string; assignedToId: string }) => adminApi.assignLead(id, assignedToId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "leads"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "lead"] });
    },
  });
}

export function useUpdateLeadStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => adminApi.updateLeadStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "leads"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "lead"] });
    },
  });
}

export function useLeadStats() {
  return useQuery({
    queryKey: ["admin", "lead-stats"],
    queryFn: () => adminApi.getLeadStats(),
    staleTime: 60_000,
  });
}

// Workflow
export function useWorkflowRequests(scope?: string) {
  return useInfiniteQuery({
    queryKey: ["workflow", "list", scope],
    queryFn: ({ pageParam }) => adminApi.getWorkflowRequests({ scope, cursor: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });
}

export function useWorkflowDetail(id: string) {
  return useQuery({
    queryKey: ["workflow", id],
    queryFn: () => adminApi.getWorkflowDetail(id),
    enabled: !!id,
  });
}

export function useUpdateWorkflow() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string } & Record<string, unknown>) => adminApi.updateWorkflow(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workflow"] });
    },
  });
}

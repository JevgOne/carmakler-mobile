import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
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

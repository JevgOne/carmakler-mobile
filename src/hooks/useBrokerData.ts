import { useQuery } from "@tanstack/react-query";
import { brokerApi } from "../api/broker";

export function useBrokerStats() {
  return useQuery({
    queryKey: ["broker", "stats"],
    queryFn: () => brokerApi.getStats(),
  });
}

export function useBrokerLeaderboard() {
  return useQuery({
    queryKey: ["broker", "leaderboard"],
    queryFn: () => brokerApi.getLeaderboard(),
  });
}

export function useBrokerVehicles() {
  return useQuery({
    queryKey: ["broker", "vehicles"],
    queryFn: () => brokerApi.getVehicles(),
  });
}

export function useVehicleDetail(id: string) {
  return useQuery({
    queryKey: ["vehicle", id],
    queryFn: () => brokerApi.getVehicleDetail(id),
    enabled: !!id,
  });
}

export function useBrokerNotifications(take = 5) {
  return useQuery({
    queryKey: ["broker", "notifications", take],
    queryFn: () => brokerApi.getNotifications(take),
  });
}

export function useLeadStats() {
  return useQuery({
    queryKey: ["leads", "stats"],
    queryFn: () => brokerApi.getLeadStats(),
  });
}

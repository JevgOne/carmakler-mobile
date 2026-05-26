import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { buyerApi } from "../api/buyer";

export function usePublicVehicles(params?: {
  brand?: string; model?: string; fuelType?: string; transmission?: string;
  minPrice?: number; maxPrice?: number; sort?: string; page?: number;
}) {
  return useQuery({
    queryKey: ["vehicles", "public", params],
    queryFn: () => buyerApi.getVehicles(params),
  });
}

export function useVehicleDetail(id: string) {
  return useQuery({
    queryKey: ["vehicle", id],
    queryFn: () => buyerApi.getVehicle(id),
    enabled: !!id,
  });
}

export function useFavorites() {
  return useQuery({
    queryKey: ["favorites"],
    queryFn: () => buyerApi.getFavorites(),
  });
}

export function useToggleFavorite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { listingId?: string; partId?: string }) =>
      buyerApi.toggleFavorite(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["favorites"] });
    },
  });
}

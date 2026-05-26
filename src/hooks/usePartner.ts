import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { partnerApi, type UpdatePartnerProfileInput } from "../api/partner";

export function usePartnerDashboard() {
  return useQuery({
    queryKey: ["partner", "dashboard"],
    queryFn: () => partnerApi.getDashboard(),
    staleTime: 60_000,
  });
}

export function usePartnerVehicles(page = 1, status?: string) {
  return useQuery({
    queryKey: ["partner", "vehicles", status, page],
    queryFn: () => partnerApi.getVehicles({ status, page }),
  });
}

export function useCreatePartnerVehicle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Record<string, unknown>) => partnerApi.createVehicle(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["partner", "vehicles"] });
      qc.invalidateQueries({ queryKey: ["partner", "dashboard"] });
    },
  });
}

export function usePartnerLeads(page = 1, status?: string) {
  return useQuery({
    queryKey: ["partner", "leads", status, page],
    queryFn: () => partnerApi.getLeads({ status, page }),
  });
}

export function usePartnerProfile() {
  return useQuery({
    queryKey: ["partner", "profile"],
    queryFn: () => partnerApi.getProfile(),
  });
}

export function useUpdatePartnerProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdatePartnerProfileInput) => partnerApi.updateProfile(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["partner", "profile"] });
    },
  });
}

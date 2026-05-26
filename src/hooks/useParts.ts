import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { partsApi } from "../api/parts";

export function useSupplierStats() {
  return useQuery({
    queryKey: ["parts", "supplier-stats"],
    queryFn: () => partsApi.getSupplierStats(),
    staleTime: 60_000,
  });
}

export function useMyParts(status?: string, page = 1) {
  return useQuery({
    queryKey: ["parts", "my", status, page],
    queryFn: () => partsApi.getMyParts({ status, page }),
  });
}

export function usePartDetail(id: string) {
  return useQuery({
    queryKey: ["parts", "detail", id],
    queryFn: () => partsApi.getPartDetail(id),
    enabled: !!id,
  });
}

export function useCreatePart() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: partsApi.createPart,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["parts", "my"] });
      qc.invalidateQueries({ queryKey: ["parts", "supplier-stats"] });
    },
  });
}

export function useUpdatePart() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof partsApi.updatePart>[1] }) =>
      partsApi.updatePart(id, data),
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: ["parts", "detail", vars.id] });
      qc.invalidateQueries({ queryKey: ["parts", "my"] });
      qc.invalidateQueries({ queryKey: ["parts", "supplier-stats"] });
    },
  });
}

export function useDeletePart() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => partsApi.deletePart(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["parts", "my"] });
      qc.invalidateQueries({ queryKey: ["parts", "supplier-stats"] });
    },
  });
}

export function useSupplierOrders(status?: string, page = 1) {
  return useQuery({
    queryKey: ["parts", "orders", status, page],
    queryFn: () => partsApi.getSupplierOrders({ status, page }),
  });
}

export function useOrderDetail(id: string) {
  return useQuery({
    queryKey: ["order", id],
    queryFn: () => partsApi.getOrderDetail(id),
    enabled: !!id,
  });
}

export function useUpdateOrderStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: { status: string; trackingNumber?: string } }) =>
      partsApi.updateOrderStatus(id, data),
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: ["order", vars.id] });
      qc.invalidateQueries({ queryKey: ["parts", "orders"] });
      qc.invalidateQueries({ queryKey: ["parts", "supplier-stats"] });
    },
  });
}

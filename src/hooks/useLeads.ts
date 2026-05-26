import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { leadsApi } from "../api/leads";

export function useLeads(status?: string) {
  return useQuery({
    queryKey: ["leads", status],
    queryFn: () => leadsApi.getLeads(status),
  });
}

export function useLeadDetail(id: string) {
  return useQuery({
    queryKey: ["lead", id],
    queryFn: () => leadsApi.getLead(id),
    enabled: !!id,
  });
}

export function useUpdateLeadStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, note }: { id: string; status: string; note?: string }) =>
      leadsApi.updateLeadStatus(id, status, note),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leads"] });
    },
  });
}

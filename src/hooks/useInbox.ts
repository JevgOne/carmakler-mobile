import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { inboxApi } from "../api/inbox";

export function useInboxThreads() {
  return useQuery({
    queryKey: ["broker", "inbox"],
    queryFn: () => inboxApi.getThreads(),
  });
}

export function useVehicleInquiries(vehicleId: string) {
  return useQuery({
    queryKey: ["broker", "inbox", vehicleId],
    queryFn: () => inboxApi.getVehicleInquiries(vehicleId),
    enabled: !!vehicleId,
  });
}

export function useReplyToInquiry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ inquiryId, message }: { inquiryId: string; message: string }) =>
      inboxApi.replyToInquiry(inquiryId, message),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["broker", "inbox"] });
    },
  });
}

import { apiClient } from "./client";

export interface InboxThread {
  vehicleId: string;
  vehicleName: string;
  vehicleImage: string | null;
  unreadCount: number;
  lastMessage: string;
  lastMessageAt: string;
  inquiryCount: number;
}

export interface Inquiry {
  id: string;
  buyerName: string;
  buyerPhone: string;
  buyerEmail: string | null;
  message: string | null;
  status: "NEW" | "REPLIED" | "CLOSED";
  createdAt: string;
  replies: { id: string; message: string; createdAt: string; fromBroker: boolean }[];
}

export const inboxApi = {
  getThreads() {
    return apiClient.get<{ threads: InboxThread[] }>("/api/broker/inbox");
  },

  getVehicleInquiries(vehicleId: string) {
    return apiClient.get<{ inquiries: Inquiry[]; vehicle: { brand: string; model: string; year: number } }>(
      `/api/broker/inbox/${vehicleId}`
    );
  },

  replyToInquiry(inquiryId: string, message: string) {
    return apiClient.post<{ reply: { id: string } }>(`/api/broker/inbox/${inquiryId}/reply`, { message });
  },
};

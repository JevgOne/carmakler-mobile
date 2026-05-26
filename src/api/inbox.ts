import { apiClient } from "./client";
import { BrokerVehicle } from "./broker";

export interface InboxThread {
  vehicleId: string;
  vehicleName: string;
  vehicleImage: string | null;
  inquiryCount: number;
}

export interface Inquiry {
  id: string;
  buyerName: string;
  buyerPhone: string;
  buyerEmail: string | null;
  message: string | null;
  reply: string | null;
  repliedAt: string | null;
  status: string;
  createdAt: string;
}

export const inboxApi = {
  async getThreads() {
    const data = await apiClient.get<{ vehicles: BrokerVehicle[] }>("/api/broker/vehicles");
    const threads: InboxThread[] = data.vehicles
      .filter((v) => v.inquiryCount > 0)
      .map((v) => ({
        vehicleId: v.id,
        vehicleName: `${v.brand} ${v.model}`,
        vehicleImage: v.primaryImage,
        inquiryCount: v.inquiryCount,
      }));
    return { threads };
  },

  getVehicleInquiries(vehicleId: string) {
    return apiClient.get<{ inquiries: Inquiry[] }>(`/api/vehicles/${vehicleId}/inquiries`);
  },

  replyToInquiry(vehicleId: string, inquiryId: string, reply: string) {
    return apiClient.put<{ inquiry: Inquiry }>(
      `/api/vehicles/${vehicleId}/inquiries/${inquiryId}`,
      { reply }
    );
  },
};

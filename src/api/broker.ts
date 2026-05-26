import { apiClient } from "./client";

export interface BrokerStats {
  totalCommission: number;
  salesCount: number;
  activeVehicles: number;
}

export interface LeaderboardEntry {
  rank: number;
  brokerId: string;
  name: string;
  avatar: string | null;
  level: string;
  salesCount: number;
  totalCommission: number;
}

export interface LeaderboardResponse {
  leaderboard: LeaderboardEntry[];
  myPosition: number | null;
  mySalesCount: number;
  myCommission: number;
  totalBrokers: number;
}

export interface BrokerVehicle {
  id: string;
  brand: string;
  model: string;
  variant: string | null;
  year: number;
  mileage: number;
  price: number;
  status: string;
  condition: string;
  fuelType: string;
  viewCount: number;
  primaryImage: string | null;
  inquiryCount: number;
}

export interface VehicleDetail {
  id: string;
  brand: string;
  model: string;
  variant: string | null;
  year: number;
  mileage: number;
  price: number;
  priceNegotiable: boolean;
  status: string;
  condition: string;
  fuelType: string;
  transmission: string;
  enginePower: number | null;
  bodyType: string | null;
  color: string | null;
  doorsCount: number | null;
  seatsCount: number | null;
  description: string | null;
  equipment: string | null;
  vin: string;
  city: string;
  viewCount: number;
  sellerName: string | null;
  sellerPhone: string | null;
  sellerEmail: string | null;
  exclusiveUntil: string | null;
  images: { id: string; url: string; isPrimary: boolean; order: number }[];
  inquiries: { id: string; buyerName: string; buyerPhone: string; status: string; createdAt: string }[];
  changeLog: { id: string; action: string; createdAt: string; details: string | null }[];
  broker: { id: string; firstName: string; lastName: string; avatar: string | null } | null;
}

export const brokerApi = {
  getStats() {
    return apiClient.get<BrokerStats>("/api/broker/stats");
  },

  getLeaderboard() {
    return apiClient.get<LeaderboardResponse>("/api/broker/leaderboard");
  },

  getVehicles() {
    return apiClient.get<{ vehicles: BrokerVehicle[] }>("/api/broker/vehicles");
  },

  getVehicleDetail(id: string) {
    return apiClient.get<VehicleDetail>(`/api/vehicles/${id}`);
  },

  getNotifications(take = 5) {
    return apiClient.get<{ notifications: any[]; unreadCount: number }>(`/api/broker/notifications?take=${take}`);
  },

  getLeadStats() {
    return apiClient.get<{ total: number; new: number; contacted: number; converted: number }>("/api/leads/stats");
  },
};

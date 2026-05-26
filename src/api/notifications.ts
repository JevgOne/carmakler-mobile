import { apiClient } from "./client";

export interface Notification {
  id: string;
  type: string;
  title: string;
  body: string;
  read: boolean;
  data: Record<string, string> | null;
  createdAt: string;
}

export const notificationsApi = {
  getNotifications(cursor?: string, take = 20) {
    const params = new URLSearchParams();
    if (cursor) params.set("cursor", cursor);
    params.set("take", take.toString());
    return apiClient.get<{ notifications: Notification[]; nextCursor: string | null; unreadCount: number }>(
      `/api/broker/notifications?${params.toString()}`
    );
  },

  markAsRead(id: string) {
    return apiClient.patch<{ success: boolean }>("/api/broker/notifications", { ids: [id] });
  },

  markAllAsRead() {
    return apiClient.patch<{ success: boolean }>("/api/broker/notifications", { markAllRead: true });
  },
};

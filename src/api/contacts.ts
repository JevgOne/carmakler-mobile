import { apiClient } from "./client";

export interface Contact {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  type: "SELLER" | "BUYER" | "BOTH";
  city: string | null;
  note: string | null;
  vehicleCount: number;
  lastContactedAt: string | null;
  createdAt: string;
}

export interface ContactDetail extends Contact {
  vehicles: { id: string; brand: string; model: string; year: number; status: string }[];
  communications: { id: string; type: string; note: string; createdAt: string }[];
}

export const contactsApi = {
  getContacts(search?: string, type?: string) {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (type) params.set("type", type);
    const qs = params.toString();
    return apiClient.get<{ contacts: Contact[] }>(`/api/broker/contacts${qs ? `?${qs}` : ""}`);
  },

  getContact(id: string) {
    return apiClient.get<ContactDetail>(`/api/broker/contacts/${id}`);
  },

  createContact(data: { name: string; phone: string; email?: string; type: string; city?: string; note?: string }) {
    return apiClient.post<{ contact: Contact }>("/api/broker/contacts", data);
  },
};

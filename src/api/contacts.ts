import { apiClient } from "./client";

export interface Contact {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  city: string | null;
  note: string | null;
  totalVehicles: number;
  totalSold: number;
  lastContactAt: string | null;
  createdAt: string;
}

export interface ContactDetail extends Contact {
  vehicles: { id: string; brand: string; model: string; year: number; status: string }[];
  communications: { id: string; type: string; note: string; createdAt: string }[];
}

export const contactsApi = {
  getContacts(search?: string, filter?: string) {
    const params = new URLSearchParams();
    if (search) params.set("q", search);
    if (filter) params.set("filter", filter);
    const qs = params.toString();
    return apiClient.get<{ contacts: Contact[] }>(`/api/contacts${qs ? `?${qs}` : ""}`);
  },

  getContact(id: string) {
    return apiClient.get<ContactDetail>(`/api/contacts/${id}`);
  },

  createContact(data: { name: string; phone: string; email?: string; city?: string; note?: string }) {
    return apiClient.post<{ contact: Contact }>("/api/contacts", data);
  },
};

import { apiClient } from "./client";

// --- Types ---

export type PartCategory =
  | "ENGINE" | "TRANSMISSION" | "BRAKES" | "SUSPENSION" | "BODY"
  | "ELECTRICAL" | "INTERIOR" | "WHEELS" | "EXHAUST" | "COOLING" | "FUEL" | "OTHER";

export type PartCondition = "NEW" | "USED_GOOD" | "USED_FAIR" | "USED_POOR" | "REFURBISHED";
export type PartStatus = "DRAFT" | "ACTIVE" | "INACTIVE" | "SOLD";
export type OrderStatus = "PENDING" | "CONFIRMED" | "SHIPPED" | "DELIVERED" | "CANCELLED";

export interface PartListItem {
  id: string;
  name: string;
  slug: string;
  category: PartCategory;
  price: number;
  stock: number;
  status: PartStatus;
  viewCount: number;
  createdAt: string;
  image: string | null;
}

export interface PartDetail {
  id: string;
  slug: string;
  supplierId: string;
  name: string;
  category: PartCategory;
  condition: PartCondition;
  status: PartStatus;
  price: number;
  currency: string;
  vatIncluded: boolean;
  stock: number;
  viewCount: number;
  description: string | null;
  partNumber: string | null;
  oemNumber: string | null;
  manufacturer: string | null;
  warranty: string | null;
  weight: number | null;
  dimensions: string | null;
  compatibleBrands: string | null;
  compatibleModels: string | null;
  compatibleYearFrom: number | null;
  compatibleYearTo: number | null;
  universalFit: boolean;
  createdAt: string;
  updatedAt: string;
  images: { id: string; url: string; order: number; isPrimary: boolean }[];
  supplier: { id: string; firstName: string; lastName: string; companyName: string | null; avatar: string | null; cities: string | null };
}

export interface SupplierStats {
  activeParts: number;
  pendingOrders: number;
  revenue: number;
  rating: number;
}

export interface MyPartsResponse {
  parts: PartListItem[];
  total: number;
  page: number;
  totalPages: number;
  counts: { all: number; ACTIVE: number; INACTIVE: number; SOLD: number };
}

export interface CreatePartInput {
  name: string;
  category: PartCategory;
  condition: PartCondition;
  price: number;
  description?: string;
  partNumber?: string;
  oemNumber?: string;
  manufacturer?: string;
  warranty?: string;
  stock?: number;
  vatIncluded?: boolean;
  weight?: number;
  dimensions?: string;
  compatibleBrands?: string[];
  compatibleModels?: string[];
  compatibleYearFrom?: number;
  compatibleYearTo?: number;
  universalFit?: boolean;
  images?: { url: string; order: number; isPrimary: boolean }[];
}

export interface SupplierOrderItem {
  id: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  part: { id: string; name: string; images: { url: string }[] };
}

export interface SupplierOrder {
  id: string;
  status: string;
  subtotal: number;
  shippingPrice: number;
  deliveryMethod: string;
  deliveryPrice: number;
  trackingNumber: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  createdAt: string;
  order: {
    id: string;
    orderNumber: string;
    status: string;
    deliveryName: string;
    deliveryPhone: string;
    deliveryEmail: string;
    deliveryAddress: string;
    deliveryCity: string;
    deliveryZip: string;
    paymentMethod: string;
    paymentStatus: string;
    shippingPrice: number;
    note: string | null;
    createdAt: string;
  };
  items: SupplierOrderItem[];
}

export interface SupplierOrdersResponse {
  orders: SupplierOrder[];
  total: number;
  page: number;
  totalPages: number;
}

export interface OrderDetail {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  deliveryName: string;
  deliveryPhone: string;
  deliveryEmail: string;
  deliveryAddress: string;
  deliveryCity: string;
  deliveryZip: string;
  deliveryMethod: string;
  paymentMethod: string;
  totalPrice: number;
  shippingPrice: number;
  note: string | null;
  trackingNumber: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  createdAt: string;
  subOrders: {
    id: string;
    status: string;
    items: SupplierOrderItem[];
  }[];
  items: (SupplierOrderItem & {
    supplier: { id: string; firstName: string; lastName: string; companyName: string | null };
  })[];
  buyer: { id: string; firstName: string; lastName: string; email: string } | null;
}

// --- API ---

export const partsApi = {
  getSupplierStats() {
    return apiClient.get<SupplierStats>("/api/parts/supplier-stats");
  },

  getMyParts(params?: { status?: string; page?: number; limit?: number }) {
    const qs = new URLSearchParams();
    if (params?.status) qs.set("status", params.status);
    if (params?.page) qs.set("page", String(params.page));
    if (params?.limit) qs.set("limit", String(params.limit));
    const q = qs.toString();
    return apiClient.get<MyPartsResponse>(`/api/parts/my${q ? `?${q}` : ""}`);
  },

  getPartDetail(id: string) {
    return apiClient.get<{ part: PartDetail }>(`/api/parts/${id}`);
  },

  createPart(data: CreatePartInput) {
    return apiClient.post<{ part: PartDetail }>("/api/parts", data);
  },

  updatePart(id: string, data: Partial<CreatePartInput> & { status?: string }) {
    return apiClient.put<{ part: PartDetail }>(`/api/parts/${id}`, data);
  },

  deletePart(id: string) {
    return apiClient.delete<{ success: boolean }>(`/api/parts/${id}`);
  },

  getSupplierOrders(params?: { status?: string; page?: number }) {
    const qs = new URLSearchParams();
    if (params?.status) qs.set("status", params.status);
    if (params?.page) qs.set("page", String(params.page));
    const q = qs.toString();
    return apiClient.get<SupplierOrdersResponse>(`/api/parts/orders${q ? `?${q}` : ""}`);
  },

  getOrderDetail(id: string) {
    return apiClient.get<{ order: OrderDetail }>(`/api/orders/${id}`);
  },

  updateOrderStatus(id: string, data: { status: string; trackingNumber?: string }) {
    return apiClient.put<{ order: OrderDetail }>(`/api/orders/${id}/status`, data);
  },
};

// --- Helpers ---

export const CATEGORY_LABELS: Record<PartCategory, string> = {
  ENGINE: "Motor",
  TRANSMISSION: "Převodovka",
  BRAKES: "Brzdy",
  SUSPENSION: "Podvozek",
  BODY: "Karoserie",
  ELECTRICAL: "Elektro",
  INTERIOR: "Interiér",
  WHEELS: "Kola",
  EXHAUST: "Výfuk",
  COOLING: "Chlazení",
  FUEL: "Palivo",
  OTHER: "Ostatní",
};

export const CONDITION_LABELS: Record<PartCondition, string> = {
  NEW: "Nový",
  USED_GOOD: "Použitý — dobrý",
  USED_FAIR: "Použitý — slušný",
  USED_POOR: "Použitý — horší",
  REFURBISHED: "Repasovaný",
};

export const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING: "Čeká",
  CONFIRMED: "Potvrzeno",
  SHIPPED: "Odesláno",
  DELIVERED: "Doručeno",
  CANCELLED: "Zrušeno",
};

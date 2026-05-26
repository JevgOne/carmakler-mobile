export const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000";

export type UserRole =
  | "ADMIN" | "BACKOFFICE" | "MANAGER" | "REGIONAL_DIRECTOR"
  | "BROKER" | "ADVERTISER" | "BUYER"
  | "PARTS_SUPPLIER" | "WHOLESALE_SUPPLIER"
  | "INVESTOR" | "VERIFIED_DEALER"
  | "PARTNER_BAZAR" | "PARTNER_VRAKOVISTE";

const ROLE_ROUTES: Record<string, string> = {
  ADMIN: "/(admin)/dashboard",
  BACKOFFICE: "/(admin)/dashboard",
  MANAGER: "/(admin)/dashboard",
  REGIONAL_DIRECTOR: "/(admin)/dashboard",
  BROKER: "/(broker)/dashboard",
  ADVERTISER: "/(buyer)/account",
  BUYER: "/(buyer)/account",
  PARTS_SUPPLIER: "/(parts)/dashboard",
  WHOLESALE_SUPPLIER: "/(parts)/dashboard",
  INVESTOR: "/(marketplace)/dashboard",
  VERIFIED_DEALER: "/(marketplace)/dashboard",
  PARTNER_BAZAR: "/(partner)/dashboard",
  PARTNER_VRAKOVISTE: "/(partner)/dashboard",
};

export function getRoleRoute(role: string): string {
  return ROLE_ROUTES[role] || "/(buyer)/account";
}

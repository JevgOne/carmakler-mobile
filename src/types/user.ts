export type UserRole =
  | "ADMIN"
  | "BACKOFFICE"
  | "MANAGER"
  | "REGIONAL_DIRECTOR"
  | "BROKER"
  | "ADVERTISER"
  | "BUYER"
  | "PARTS_SUPPLIER"
  | "WHOLESALE_SUPPLIER"
  | "INVESTOR"
  | "VERIFIED_DEALER"
  | "PARTNER_BAZAR"
  | "PARTNER_VRAKOVISTE";

export type UserStatus = "PENDING" | "ONBOARDING" | "ACTIVE" | "SUSPENDED" | "INACTIVE";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  status: UserStatus;
  firstName: string;
  lastName: string;
  avatar: string | null;
  level: string;
  onboardingStep: number;
  onboardingCompleted: boolean;
  isEmailVerified: boolean;
}

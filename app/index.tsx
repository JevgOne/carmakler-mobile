import { Redirect } from "expo-router";
import { useAuthStore } from "@/src/stores/auth";
import { getRoleRoute } from "@/src/utils/constants";

const ONBOARDING_ROUTES: Record<string, string> = {
  BROKER: "/(onboarding)/broker",
  PARTS_SUPPLIER: "/(onboarding)/parts",
  WHOLESALE_SUPPLIER: "/(onboarding)/parts",
  PARTNER_BAZAR: "/(onboarding)/partner",
  PARTNER_VRAKOVISTE: "/(onboarding)/parts",
};

export default function Index() {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated || !user) {
    return <Redirect href="/(auth)/login" />;
  }

  // Onboarding redirect
  if (user.status === "ONBOARDING") {
    const onboardingRoute = ONBOARDING_ROUTES[user.role];
    if (onboardingRoute) {
      return <Redirect href={onboardingRoute as any} />;
    }
  }

  const route = getRoleRoute(user.role);
  return <Redirect href={route as any} />;
}

import { Redirect } from "expo-router";
import { useAuthStore } from "@/src/stores/auth";
import { getRoleRoute } from "@/src/utils/constants";

export default function Index() {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated || !user) {
    return <Redirect href="/(auth)/login" />;
  }

  const route = getRoleRoute(user.role);
  return <Redirect href={route as any} />;
}

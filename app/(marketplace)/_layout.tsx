import { Tabs } from "expo-router";
import { colors } from "@/src/theme/colors";
import { useAuthStore } from "@/src/stores/auth";

export default function MarketplaceLayout() {
  const role = useAuthStore((s) => s.user?.role);
  const isDealer = role === "VERIFIED_DEALER";

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: "#9ca3af",
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{ title: isDealer ? "Dashboard" : "Portfolio", tabBarIcon: () => null }}
      />
      <Tabs.Screen
        name="deals"
        options={{ title: "Příležitosti", tabBarIcon: () => null }}
      />
      <Tabs.Screen name="profile" options={{ title: "Profil", tabBarIcon: () => null }} />
    </Tabs>
  );
}

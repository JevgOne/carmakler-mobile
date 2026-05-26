import { Tabs } from "expo-router";
import { colors } from "@/src/theme/colors";
import { useAuthStore } from "@/src/stores/auth";

export default function PartnerLayout() {
  const role = useAuthStore((s) => s.user?.role);
  const isBazar = role === "PARTNER_BAZAR";

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: "#9ca3af",
        headerShown: false,
      }}
    >
      <Tabs.Screen name="dashboard" options={{ title: "Dashboard", tabBarIcon: () => null }} />
      <Tabs.Screen
        name="inventory"
        options={{ title: isBazar ? "Vozidla" : "Díly", tabBarIcon: () => null }}
      />
      <Tabs.Screen
        name="leads"
        options={{ title: isBazar ? "Leady" : "Objednávky", tabBarIcon: () => null }}
      />
      <Tabs.Screen name="profile" options={{ title: "Profil", tabBarIcon: () => null }} />
    </Tabs>
  );
}

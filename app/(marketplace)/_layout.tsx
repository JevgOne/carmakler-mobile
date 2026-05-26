import { Tabs } from "expo-router";
import { colors } from "@/src/theme/colors";

export default function MarketplaceLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: "#9ca3af",
        headerShown: false,
      }}
    >
      <Tabs.Screen name="dashboard" options={{ title: "Dashboard", tabBarIcon: () => null }} />
      <Tabs.Screen name="deals" options={{ title: "Deals", tabBarIcon: () => null }} />
      <Tabs.Screen name="profile" options={{ title: "Profil", tabBarIcon: () => null }} />
    </Tabs>
  );
}

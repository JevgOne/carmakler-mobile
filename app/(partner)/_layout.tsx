import { Tabs } from "expo-router";
import { colors } from "@/src/theme/colors";

export default function PartnerLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: "#9ca3af",
        headerShown: false,
      }}
    >
      <Tabs.Screen name="dashboard" options={{ title: "Dashboard", tabBarIcon: () => null }} />
      <Tabs.Screen name="inventory" options={{ title: "Inventář", tabBarIcon: () => null }} />
      <Tabs.Screen name="leads" options={{ title: "Leady", tabBarIcon: () => null }} />
      <Tabs.Screen name="profile" options={{ title: "Profil", tabBarIcon: () => null }} />
    </Tabs>
  );
}

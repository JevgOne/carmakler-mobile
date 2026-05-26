import { Tabs } from "expo-router";
import { colors } from "@/src/theme/colors";

export default function PartsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: "#9ca3af",
        headerShown: false,
      }}
    >
      <Tabs.Screen name="dashboard" options={{ title: "Dashboard", tabBarIcon: () => null }} />
      <Tabs.Screen name="my-parts" options={{ title: "Moje díly", tabBarIcon: () => null }} />
      <Tabs.Screen name="orders" options={{ title: "Objednávky", tabBarIcon: () => null }} />
      <Tabs.Screen name="profile" options={{ title: "Profil", tabBarIcon: () => null }} />
    </Tabs>
  );
}

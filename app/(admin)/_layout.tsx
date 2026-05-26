import { Tabs } from "expo-router";
import { colors } from "@/src/theme/colors";

export default function AdminLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: "#9ca3af",
        headerShown: false,
      }}
    >
      <Tabs.Screen name="dashboard" options={{ title: "Dashboard", tabBarIcon: () => null }} />
      <Tabs.Screen name="vehicles" options={{ title: "Vozidla", tabBarIcon: () => null }} />
      <Tabs.Screen name="brokers" options={{ title: "Makléři", tabBarIcon: () => null }} />
      <Tabs.Screen name="workflow" options={{ title: "Workflow", tabBarIcon: () => null }} />
      <Tabs.Screen name="more" options={{ title: "Více", tabBarIcon: () => null }} />
    </Tabs>
  );
}

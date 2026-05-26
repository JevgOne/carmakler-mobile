import { Tabs } from "expo-router";
import { colors } from "@/src/theme/colors";

export default function BrokerLayout() {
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
      <Tabs.Screen name="inbox" options={{ title: "Zprávy", tabBarIcon: () => null }} />
      <Tabs.Screen name="workflow" options={{ title: "Workflow", tabBarIcon: () => null }} />
      <Tabs.Screen name="profile" options={{ title: "Profil", tabBarIcon: () => null }} />
      <Tabs.Screen name="contacts" options={{ href: null }} />
      <Tabs.Screen name="leads" options={{ href: null }} />
      <Tabs.Screen name="notifications" options={{ href: null }} />
    </Tabs>
  );
}

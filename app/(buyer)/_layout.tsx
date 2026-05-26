import { Tabs } from "expo-router";
import { colors } from "@/src/theme/colors";

export default function BuyerLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: "#9ca3af",
        headerShown: false,
      }}
    >
      <Tabs.Screen name="browse" options={{ title: "Prohlížet", tabBarIcon: () => null }} />
      <Tabs.Screen name="favorites" options={{ title: "Oblíbené", tabBarIcon: () => null }} />
      <Tabs.Screen name="account" options={{ title: "Účet", tabBarIcon: () => null }} />
      <Tabs.Screen name="orders" options={{ href: null }} />
    </Tabs>
  );
}

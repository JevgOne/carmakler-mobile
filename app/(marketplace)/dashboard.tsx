import { View, Text, StyleSheet } from "react-native";
import { colors } from "@/src/theme/colors";
import { useAuthStore } from "@/src/stores/auth";

export default function MarketplaceDashboard() {
  const user = useAuthStore((s) => s.user);
  const isInvestor = user?.role === "INVESTOR";

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{isInvestor ? "Portfolio" : "Dealer Dashboard"}</Text>
      <Text style={styles.subtitle}>Vítejte, {user?.firstName}</Text>
      <Text style={styles.placeholder}>
        {isInvestor ? "Investiční portfolio" : "Dealer přehled"} — Sprint 2
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", paddingTop: 60, paddingHorizontal: 24 },
  title: { fontSize: 28, fontWeight: "700", color: colors.primary, marginBottom: 8 },
  subtitle: { fontSize: 16, color: "#374151", marginBottom: 24 },
  placeholder: { fontSize: 14, color: "#9ca3af", fontStyle: "italic" },
});

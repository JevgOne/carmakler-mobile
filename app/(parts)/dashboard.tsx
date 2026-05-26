import { View, Text, StyleSheet } from "react-native";
import { colors } from "@/src/theme/colors";
import { useAuthStore } from "@/src/stores/auth";

export default function PartsDashboard() {
  const user = useAuthStore((s) => s.user);
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Díly — Dashboard</Text>
      <Text style={styles.subtitle}>Vítejte, {user?.firstName}</Text>
      <Text style={styles.placeholder}>Přehled dílů a objednávek — Sprint 2</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", paddingTop: 60, paddingHorizontal: 24 },
  title: { fontSize: 28, fontWeight: "700", color: colors.primary, marginBottom: 8 },
  subtitle: { fontSize: 16, color: "#374151", marginBottom: 24 },
  placeholder: { fontSize: 14, color: "#9ca3af", fontStyle: "italic" },
});

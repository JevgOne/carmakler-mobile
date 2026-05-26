import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from "react-native";
import { router } from "expo-router";
import { useAuthStore } from "@/src/stores/auth";
import { LegalLinks } from "@/src/components/LegalLinks";
import { colors } from "@/src/theme/colors";

const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Administrátor", MANAGER: "Manažer", REGIONAL_DIRECTOR: "Regionální ředitel", BACKOFFICE: "BackOffice",
};

export default function AdminProfile() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const handleLogout = async () => {
    await logout();
    router.replace("/(auth)/login");
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user?.firstName?.[0]}{user?.lastName?.[0]}</Text>
        </View>
        <Text style={styles.name}>{user?.firstName} {user?.lastName}</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>{ROLE_LABELS[user?.role || ""] || user?.role}</Text>
        </View>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Účet</Text>
        <View style={styles.menuItem}>
          <Text style={styles.menuLabel}>Email</Text>
          <Text style={styles.menuValue}>{user?.email}</Text>
        </View>
        <View style={styles.menuItem}>
          <Text style={styles.menuLabel}>Role</Text>
          <Text style={styles.menuValue}>{ROLE_LABELS[user?.role || ""] || user?.role}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Aplikace</Text>
        <View style={styles.menuItem}>
          <Text style={styles.menuLabel}>Verze</Text>
          <Text style={styles.menuValue}>1.0.0 (Sprint 3)</Text>
        </View>
      </View>

      <View style={{ paddingHorizontal: 24 }}>
        <LegalLinks />
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Odhlásit se</Text>
      </TouchableOpacity>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", paddingHorizontal: 24 },
  header: { alignItems: "center", paddingTop: 60 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: "#FFF7ED", justifyContent: "center", alignItems: "center" },
  avatarText: { fontSize: 24, fontWeight: "700", color: colors.primary },
  name: { fontSize: 20, fontWeight: "700", marginTop: 12 },
  roleBadge: { paddingHorizontal: 12, paddingVertical: 4, backgroundColor: "#FFF7ED", borderRadius: 8, marginTop: 8 },
  roleText: { fontSize: 12, fontWeight: "600", color: colors.primary },
  email: { fontSize: 14, color: "#6b7280", marginTop: 8 },
  section: { marginTop: 32 },
  sectionTitle: { fontSize: 13, fontWeight: "600", color: "#9ca3af", textTransform: "uppercase", marginBottom: 12 },
  menuItem: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#F3F4F6" },
  menuLabel: { fontSize: 15, color: "#374151" },
  menuValue: { fontSize: 15, color: "#6b7280" },
  logoutButton: { marginTop: 40, paddingVertical: 16, borderRadius: 12, backgroundColor: "#FEF2F2", alignItems: "center" },
  logoutText: { color: "#EF4444", fontSize: 16, fontWeight: "600" },
});

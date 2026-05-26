import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from "react-native";
import { router } from "expo-router";
import { useAuthStore } from "@/src/stores/auth";
import { useBiometric } from "@/src/hooks/useBiometric";
import { LegalLinks } from "@/src/components/LegalLinks";
import { colors } from "@/src/theme/colors";

export default function BrokerProfile() {
  const { user, logout } = useAuthStore();
  const { isAvailable, biometricType, biometricEnabled, setBiometricEnabled } = useBiometric();

  const handleLogout = async () => {
    await logout();
    router.replace("/(auth)/login");
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Profil</Text>
      <Text style={styles.name}>{user?.firstName} {user?.lastName}</Text>
      <Text style={styles.email}>{user?.email}</Text>
      <Text style={styles.role}>Role: {user?.role}</Text>

      {isAvailable && (
        <TouchableOpacity
          style={styles.biometricRow}
          onPress={() => setBiometricEnabled(!biometricEnabled)}
        >
          <Text style={styles.biometricLabel}>
            {biometricType || "Biometric"} přihlášení
          </Text>
          <Text style={styles.biometricValue}>
            {biometricEnabled ? "Zapnuto" : "Vypnuto"}
          </Text>
        </TouchableOpacity>
      )}

      <LegalLinks />

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Odhlásit se</Text>
      </TouchableOpacity>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", paddingTop: 60, paddingHorizontal: 24 },
  title: { fontSize: 28, fontWeight: "700", marginBottom: 24 },
  name: { fontSize: 20, fontWeight: "600", marginBottom: 4 },
  email: { fontSize: 14, color: "#6b7280", marginBottom: 4 },
  role: { fontSize: 14, color: "#9ca3af", marginBottom: 32 },
  biometricRow: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingVertical: 16, borderTopWidth: 1, borderTopColor: "#e5e7eb",
  },
  biometricLabel: { fontSize: 16 },
  biometricValue: { fontSize: 14, color: colors.primary, fontWeight: "600" },
  logoutButton: {
    marginTop: 32, paddingVertical: 16, borderRadius: 12,
    backgroundColor: "#fee2e2", alignItems: "center",
  },
  logoutText: { color: "#ef4444", fontSize: 16, fontWeight: "600" },
});

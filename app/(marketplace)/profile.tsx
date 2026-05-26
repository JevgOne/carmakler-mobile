import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from "react-native";
import { router } from "expo-router";
import { useAuthStore } from "@/src/stores/auth";
import { useBiometric } from "@/src/hooks/useBiometric";
import { useMarketplaceStats } from "@/src/hooks/useMarketplace";
import { type DealerStats, type InvestorStats } from "@/src/api/marketplace";
import { LegalLinks } from "@/src/components/LegalLinks";
import { colors } from "@/src/theme/colors";

export default function MarketplaceProfile() {
  const { user, logout } = useAuthStore();
  const { isAvailable, biometricType, biometricEnabled, setBiometricEnabled } = useBiometric();
  const { data: statsData } = useMarketplaceStats();

  const isDealer = user?.role === "VERIFIED_DEALER";
  const stats = statsData?.stats;

  const initials = user
    ? `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase()
    : "?";

  const handleLogout = async () => {
    await logout();
    router.replace("/(auth)/login");
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.name}>{user?.firstName} {user?.lastName}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <View style={[styles.roleBadge, { backgroundColor: isDealer ? "#FEF3C7" : "#DBEAFE" }]}>
          <Text style={[styles.roleText, { color: isDealer ? "#D97706" : "#2563EB" }]}>
            {isDealer ? "Realizátor" : "Investor"}
          </Text>
        </View>
      </View>

      {/* Stats Summary */}
      {stats && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Přehled</Text>
          <View style={styles.statsCard}>
            {isDealer ? (
              <>
                <StatRow label="Celkem flipů" value={String((stats as DealerStats).totalOpportunities)} />
                <StatRow label="Dokončeno" value={String((stats as DealerStats).completedDeals)} />
                <StatRow label="Celkový výdělek" value={`${((stats as DealerStats).totalEarnings / 100).toLocaleString("cs-CZ")} Kč`} />
              </>
            ) : (
              <>
                <StatRow label="Celkem investováno" value={`${((stats as InvestorStats).totalInvested / 100).toLocaleString("cs-CZ")} Kč`} />
                <StatRow label="Celkové výnosy" value={`${((stats as InvestorStats).totalReturns / 100).toLocaleString("cs-CZ")} Kč`} />
                <StatRow label="Průměrné ROI" value={`${(stats as InvestorStats).averageROI}%`} />
              </>
            )}
          </View>
        </View>
      )}

      {/* Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Aplikace</Text>
        <View style={styles.settingsCard}>
          {isAvailable && (
            <TouchableOpacity style={styles.settingsRow} onPress={() => setBiometricEnabled(!biometricEnabled)}>
              <Text style={styles.settingsLabel}>{biometricType || "Biometrické"} přihlášení</Text>
              <Text style={[styles.settingsValue, { color: biometricEnabled ? colors.success : colors.textMuted }]}>
                {biometricEnabled ? "Zapnuto" : "Vypnuto"}
              </Text>
            </TouchableOpacity>
          )}
          <View style={styles.settingsRow}>
            <Text style={styles.settingsLabel}>Verze aplikace</Text>
            <Text style={styles.settingsValue}>1.0.0</Text>
          </View>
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

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statRow}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { paddingTop: 60, alignItems: "center", paddingBottom: 24 },
  avatar: {
    width: 72, height: 72, borderRadius: 36, backgroundColor: colors.primary,
    alignItems: "center", justifyContent: "center", marginBottom: 12,
  },
  avatarText: { fontSize: 28, fontWeight: "700", color: "#fff" },
  name: { fontSize: 22, fontWeight: "700", color: colors.text },
  email: { fontSize: 14, color: colors.textSecondary, marginTop: 4 },
  roleBadge: { marginTop: 8, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  roleText: { fontSize: 12, fontWeight: "700" },
  section: { paddingHorizontal: 24, marginTop: 20 },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: colors.text, marginBottom: 12 },
  statsCard: {
    backgroundColor: colors.surface, borderRadius: 12,
    borderWidth: 1, borderColor: colors.border, overflow: "hidden",
  },
  statRow: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingHorizontal: 16, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  statLabel: { fontSize: 14, color: colors.text },
  statValue: { fontSize: 14, fontWeight: "700", color: colors.primary },
  settingsCard: {
    backgroundColor: colors.surface, borderRadius: 12,
    borderWidth: 1, borderColor: colors.border, overflow: "hidden",
  },
  settingsRow: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingHorizontal: 16, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  settingsLabel: { fontSize: 14, color: colors.text },
  settingsValue: { fontSize: 14, color: colors.textSecondary, fontWeight: "600" },
  logoutButton: {
    marginHorizontal: 24, marginTop: 24, paddingVertical: 16,
    borderRadius: 12, backgroundColor: "#FEE2E2", alignItems: "center",
  },
  logoutText: { color: "#EF4444", fontSize: 16, fontWeight: "600" },
});

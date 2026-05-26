import { View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl } from "react-native";
import { router } from "expo-router";
import { useState, useCallback } from "react";
import { useAuthStore } from "@/src/stores/auth";
import { useBrokerStats, useBrokerLeaderboard, useBrokerNotifications, useLeadStats } from "@/src/hooks/useBrokerData";
import { colors } from "@/src/theme/colors";

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function LevelBadge({ level }: { level: string }) {
  const stars = parseInt(level.replace("STAR_", ""), 10) || 1;
  return (
    <View style={styles.levelBadge}>
      <Text style={styles.levelText}>{"★".repeat(stars)}</Text>
    </View>
  );
}

export default function BrokerDashboard() {
  const user = useAuthStore((s) => s.user);
  const { data: stats, refetch: refetchStats } = useBrokerStats();
  const { data: leaderboard, refetch: refetchLeaderboard } = useBrokerLeaderboard();
  const { data: notifications } = useBrokerNotifications(5);
  const { data: leadStats } = useLeadStats();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refetchStats(), refetchLeaderboard()]);
    setRefreshing(false);
  }, [refetchStats, refetchLeaderboard]);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("cs-CZ", { style: "currency", currency: "CZK", maximumFractionDigits: 0 }).format(amount);

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      {/* Greeting */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Ahoj, {user?.firstName}!</Text>
          <Text style={styles.role}>Makléř</Text>
        </View>
        <LevelBadge level={user?.level || "STAR_1"} />
      </View>

      {/* Leaderboard position */}
      {leaderboard?.myPosition && (
        <View style={styles.leaderboardCard}>
          <Text style={styles.leaderboardTitle}>Žebříček tento měsíc</Text>
          <Text style={styles.leaderboardPosition}>
            {leaderboard.myPosition}. místo z {leaderboard.totalBrokers}
          </Text>
          <Text style={styles.leaderboardSales}>
            {leaderboard.mySalesCount} prodejů • {formatCurrency(leaderboard.myCommission)}
          </Text>
        </View>
      )}

      {/* Stats row */}
      <View style={styles.statsRow}>
        <StatCard label="Provize" value={stats ? formatCurrency(stats.totalCommission) : "—"} />
        <StatCard label="Prodeje" value={stats?.salesCount ?? "—"} />
        <StatCard label="Aktivní" value={stats?.activeVehicles ?? "—"} />
      </View>

      {/* Lead stats */}
      {leadStats && leadStats.new > 0 && (
        <TouchableOpacity style={styles.leadAlert} onPress={() => router.push("/(broker)/inbox")}>
          <Text style={styles.leadAlertText}>
            {leadStats.new} nových leadů čeká na kontaktování
          </Text>
        </TouchableOpacity>
      )}

      {/* Add vehicle CTA */}
      <TouchableOpacity style={styles.ctaButton} onPress={() => {/* Vehicle creation — Sprint 2 Part 2 */}}>
        <Text style={styles.ctaText}>+ Nabrat auto</Text>
      </TouchableOpacity>

      {/* Notifications preview */}
      {notifications && notifications.unreadCount > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Notifikace ({notifications.unreadCount} nepřečtených)
          </Text>
          {notifications.notifications.slice(0, 3).map((n: any) => (
            <View key={n.id} style={styles.notificationItem}>
              <Text style={styles.notificationText} numberOfLines={1}>{n.title || n.message}</Text>
            </View>
          ))}
        </View>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingHorizontal: 24, paddingTop: 60, paddingBottom: 16,
  },
  greeting: { fontSize: 28, fontWeight: "700" },
  role: { fontSize: 14, color: "#6b7280", marginTop: 2 },
  levelBadge: {
    backgroundColor: "#FFF7ED", borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6,
  },
  levelText: { fontSize: 18, color: colors.primary },
  leaderboardCard: {
    marginHorizontal: 24, marginBottom: 16, padding: 16,
    backgroundColor: "#FFF7ED", borderRadius: 12,
  },
  leaderboardTitle: { fontSize: 12, color: "#9ca3af", textTransform: "uppercase", marginBottom: 4 },
  leaderboardPosition: { fontSize: 20, fontWeight: "700", color: colors.primary },
  leaderboardSales: { fontSize: 14, color: "#6b7280", marginTop: 2 },
  statsRow: {
    flexDirection: "row", paddingHorizontal: 24, gap: 12, marginBottom: 16,
  },
  statCard: {
    flex: 1, backgroundColor: "#f9fafb", borderRadius: 12, padding: 16, alignItems: "center",
  },
  statValue: { fontSize: 18, fontWeight: "700", marginBottom: 4 },
  statLabel: { fontSize: 12, color: "#6b7280" },
  leadAlert: {
    marginHorizontal: 24, marginBottom: 16, padding: 12,
    backgroundColor: "#DBEAFE", borderRadius: 8,
  },
  leadAlertText: { fontSize: 14, color: "#1D4ED8", fontWeight: "500" },
  ctaButton: {
    marginHorizontal: 24, marginBottom: 16, paddingVertical: 16,
    backgroundColor: colors.primary, borderRadius: 12, alignItems: "center",
  },
  ctaText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  section: { marginHorizontal: 24, marginBottom: 16 },
  sectionTitle: { fontSize: 16, fontWeight: "600", marginBottom: 8 },
  notificationItem: {
    paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#f3f4f6",
  },
  notificationText: { fontSize: 14, color: "#374151" },
});

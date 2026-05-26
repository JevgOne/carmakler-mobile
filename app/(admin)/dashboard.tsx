import { View, Text, TouchableOpacity, ScrollView, StyleSheet, RefreshControl } from "react-native";
import { router } from "expo-router";
import { colors } from "@/src/theme/colors";
import { useAuthStore } from "@/src/stores/auth";
import { useManagerStats, useWorkflowStats, useAdminNotifications } from "@/src/hooks/useAdmin";
import { useState, useCallback } from "react";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("cs-CZ", { style: "currency", currency: "CZK", maximumFractionDigits: 0 }).format(value);

export default function AdminDashboard() {
  const user = useAuthStore((s) => s.user);
  const stats = useManagerStats();
  const workflow = useWorkflowStats();
  const notifications = useAdminNotifications();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([stats.refetch(), workflow.refetch(), notifications.refetch()]);
    setRefreshing(false);
  }, [stats, workflow, notifications]);

  const s = stats.data;
  const w = workflow.data?.stats;
  const n = notifications.data;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Dobrý den,</Text>
          <Text style={styles.userName}>{user?.firstName} {user?.lastName}</Text>
        </View>
        {n && n.unreadCount > 0 && (
          <View style={styles.notifBadge}>
            <Text style={styles.notifBadgeText}>{n.unreadCount}</Text>
          </View>
        )}
      </View>

      {/* KPI Cards */}
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, { backgroundColor: "#FFF7ED" }]}>
          <Text style={styles.statValue}>{s?.activeVehicles ?? "—"}</Text>
          <Text style={styles.statLabel}>Aktivní vozidla</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: "#F0FDF4" }]}>
          <Text style={styles.statValue}>{s ? formatCurrency(s.monthlyCommission) : "—"}</Text>
          <Text style={styles.statLabel}>Provize tento měsíc</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: "#EFF6FF" }]}>
          <Text style={styles.statValue}>{s?.totalBrokers ?? "—"}</Text>
          <Text style={styles.statLabel}>Aktivní makléři</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: "#FEF2F2" }]}>
          <Text style={styles.statValue}>{s?.monthlySales ?? "—"}</Text>
          <Text style={styles.statLabel}>Prodeje tento měsíc</Text>
        </View>
      </View>

      {/* Pending Actions */}
      {s && (s.pendingVehicles > 0 || s.pendingOnboarding > 0) && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Vyžaduje pozornost</Text>
          {s.pendingVehicles > 0 && (
            <TouchableOpacity style={styles.pendingCard} onPress={() => router.push("/(admin)/vehicles")}>
              <View style={[styles.pendingDot, { backgroundColor: "#F59E0B" }]} />
              <View style={styles.pendingContent}>
                <Text style={styles.pendingText}>{s.pendingVehicles} vozidel čeká na schválení</Text>
                <Text style={styles.pendingSubtext}>Klikněte pro zobrazení</Text>
              </View>
              <Text style={styles.arrow}>→</Text>
            </TouchableOpacity>
          )}
          {s.pendingOnboarding > 0 && (
            <TouchableOpacity style={styles.pendingCard} onPress={() => router.push("/(admin)/brokers")}>
              <View style={[styles.pendingDot, { backgroundColor: "#3B82F6" }]} />
              <View style={styles.pendingContent}>
                <Text style={styles.pendingText}>{s.pendingOnboarding} makléřů čeká na aktivaci</Text>
                <Text style={styles.pendingSubtext}>Klikněte pro zobrazení</Text>
              </View>
              <Text style={styles.arrow}>→</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Workflow Summary */}
      {w && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Workflow</Text>
          <View style={styles.workflowGrid}>
            <View style={styles.workflowItem}>
              <Text style={styles.workflowValue}>{w.totalOpen}</Text>
              <Text style={styles.workflowLabel}>Otevřené</Text>
            </View>
            <View style={styles.workflowItem}>
              <Text style={styles.workflowValue}>{w.assignedToMe}</Text>
              <Text style={styles.workflowLabel}>Přiřazené mně</Text>
            </View>
            <View style={styles.workflowItem}>
              <Text style={[styles.workflowValue, w.slaBreached > 0 && { color: "#EF4444" }]}>{w.slaBreached}</Text>
              <Text style={styles.workflowLabel}>SLA porušeno</Text>
            </View>
            <View style={styles.workflowItem}>
              <Text style={[styles.workflowValue, { color: "#10B981" }]}>{w.resolvedToday}</Text>
              <Text style={styles.workflowLabel}>Vyřešeno dnes</Text>
            </View>
          </View>
        </View>
      )}

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Rychlé akce</Text>
        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.actionBtn} onPress={() => router.push("/(admin)/vehicles")}>
            <Text style={styles.actionIcon}>🚗</Text>
            <Text style={styles.actionText}>Vozidla</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={() => router.push("/(admin)/brokers")}>
            <Text style={styles.actionIcon}>👥</Text>
            <Text style={styles.actionText}>Makléři</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={() => router.push("/(admin)/workflow")}>
            <Text style={styles.actionIcon}>📋</Text>
            <Text style={styles.actionText}>Workflow</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Recent Notifications */}
      {n && n.notifications.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Poslední notifikace</Text>
          {n.notifications.slice(0, 5).map((notif) => (
            <View key={notif.id} style={[styles.notifItem, !notif.read && styles.notifUnread]}>
              <View style={styles.notifHeader}>
                <Text style={styles.notifTitle} numberOfLines={1}>{notif.title}</Text>
                {!notif.read && <View style={styles.unreadDot} />}
              </View>
              <Text style={styles.notifBody} numberOfLines={2}>{notif.body}</Text>
              <Text style={styles.notifDate}>{new Date(notif.createdAt).toLocaleString("cs-CZ")}</Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  content: { paddingBottom: 40 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 24, paddingTop: 60 },
  greeting: { fontSize: 14, color: "#9ca3af" },
  userName: { fontSize: 24, fontWeight: "700", marginTop: 2 },
  notifBadge: { width: 28, height: 28, borderRadius: 14, backgroundColor: "#EF4444", justifyContent: "center", alignItems: "center" },
  notifBadgeText: { fontSize: 12, fontWeight: "700", color: "#fff" },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12, paddingHorizontal: 24, paddingTop: 24 },
  statCard: { width: "47%", padding: 16, borderRadius: 12 },
  statValue: { fontSize: 22, fontWeight: "700", color: "#111827" },
  statLabel: { fontSize: 12, color: "#6b7280", marginTop: 4 },
  section: { paddingHorizontal: 24, paddingTop: 28 },
  sectionTitle: { fontSize: 13, fontWeight: "600", color: "#9ca3af", textTransform: "uppercase", marginBottom: 12 },
  pendingCard: { flexDirection: "row", alignItems: "center", paddingVertical: 14, paddingHorizontal: 16, backgroundColor: "#FFFBEB", borderRadius: 12, marginBottom: 8 },
  pendingDot: { width: 10, height: 10, borderRadius: 5 },
  pendingContent: { flex: 1, marginLeft: 12 },
  pendingText: { fontSize: 14, fontWeight: "600", color: "#111827" },
  pendingSubtext: { fontSize: 12, color: "#9ca3af", marginTop: 2 },
  arrow: { fontSize: 18, color: "#9ca3af" },
  workflowGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  workflowItem: { width: "47%", padding: 14, backgroundColor: "#F9FAFB", borderRadius: 10 },
  workflowValue: { fontSize: 24, fontWeight: "700", color: "#111827" },
  workflowLabel: { fontSize: 12, color: "#6b7280", marginTop: 4 },
  actionsRow: { flexDirection: "row", gap: 12 },
  actionBtn: { flex: 1, paddingVertical: 16, backgroundColor: "#F9FAFB", borderRadius: 12, alignItems: "center" },
  actionIcon: { fontSize: 24 },
  actionText: { fontSize: 12, fontWeight: "500", color: "#374151", marginTop: 6 },
  notifItem: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#F3F4F6" },
  notifUnread: { backgroundColor: "#FFFBEB", marginHorizontal: -16, paddingHorizontal: 16, borderRadius: 8, marginBottom: 4 },
  notifHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  notifTitle: { fontSize: 14, fontWeight: "600", flex: 1 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary, marginLeft: 8 },
  notifBody: { fontSize: 13, color: "#6b7280", marginTop: 4 },
  notifDate: { fontSize: 11, color: "#9ca3af", marginTop: 4 },
});

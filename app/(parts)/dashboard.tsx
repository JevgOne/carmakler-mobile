import { View, Text, ScrollView, TouchableOpacity, RefreshControl, StyleSheet } from "react-native";
import { router } from "expo-router";
import { useAuthStore } from "@/src/stores/auth";
import { useSupplierStats, useSupplierOrders } from "@/src/hooks/useParts";
import { ORDER_STATUS_LABELS } from "@/src/api/parts";
import { colors } from "@/src/theme/colors";
import { useState } from "react";

export default function PartsDashboard() {
  const user = useAuthStore((s) => s.user);
  const { data: stats, isLoading, refetch: refetchStats } = useSupplierStats();
  const { data: ordersData, refetch: refetchOrders } = useSupplierOrders("PENDING", 1);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchStats(), refetchOrders()]);
    setRefreshing(false);
  };

  const pendingOrders = ordersData?.orders ?? [];

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      <View style={styles.header}>
        <Text style={styles.greeting}>Ahoj, {user?.firstName}!</Text>
        <Text style={styles.subtitle}>Přehled vašich dílů</Text>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{isLoading ? "—" : stats?.activeParts ?? 0}</Text>
          <Text style={styles.statLabel}>Aktivní díly</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: colors.warning }]}>{isLoading ? "—" : stats?.pendingOrders ?? 0}</Text>
          <Text style={styles.statLabel}>Čekající obj.</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: colors.success }]}>
            {isLoading ? "—" : `${((stats?.revenue ?? 0) / 100).toLocaleString("cs-CZ")} Kč`}
          </Text>
          <Text style={styles.statLabel}>Tržby měsíc</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{isLoading ? "—" : (stats?.rating ?? 0).toFixed(1)}</Text>
          <Text style={styles.statLabel}>Hodnocení</Text>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Rychlé akce</Text>
        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.actionButton} onPress={() => router.push("/(parts)/my-parts/new")}>
            <Text style={styles.actionIcon}>+</Text>
            <Text style={styles.actionText}>Přidat díl</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={() => router.push("/(parts)/my-parts")}>
            <Text style={styles.actionIcon}>📦</Text>
            <Text style={styles.actionText}>Moje díly</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={() => router.push("/(parts)/orders")}>
            <Text style={styles.actionIcon}>🛒</Text>
            <Text style={styles.actionText}>Objednávky</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Pending Orders */}
      {pendingOrders.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Čekající objednávky</Text>
            <TouchableOpacity onPress={() => router.push("/(parts)/orders")}>
              <Text style={styles.seeAll}>Zobrazit vše</Text>
            </TouchableOpacity>
          </View>
          {pendingOrders.slice(0, 5).map((order) => (
            <TouchableOpacity
              key={order.id}
              style={styles.orderCard}
              onPress={() => router.push(`/(parts)/orders/${order.order.id}`)}
            >
              <View style={styles.orderCardTop}>
                <Text style={styles.orderNumber}>#{order.order.orderNumber}</Text>
                <View style={[styles.statusBadge, { backgroundColor: "#FEF3C7" }]}>
                  <Text style={[styles.statusText, { color: "#D97706" }]}>
                    {ORDER_STATUS_LABELS[order.status] || order.status}
                  </Text>
                </View>
              </View>
              <Text style={styles.orderBuyer}>{order.order.deliveryName}</Text>
              <Text style={styles.orderItems}>
                {order.items[0]?.part.name ?? ""}
                {order.items.length > 1 ? ` +${order.items.length - 1} další` : ""}
              </Text>
              <Text style={styles.orderPrice}>
                {(order.subtotal / 100).toLocaleString("cs-CZ")} Kč
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { paddingTop: 60, paddingHorizontal: 24, paddingBottom: 16 },
  greeting: { fontSize: 28, fontWeight: "700", color: colors.text },
  subtitle: { fontSize: 14, color: colors.textSecondary, marginTop: 4 },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 16, gap: 12 },
  statCard: {
    width: "47%", backgroundColor: colors.surface, borderRadius: 12,
    padding: 16, borderWidth: 1, borderColor: colors.border,
  },
  statValue: { fontSize: 22, fontWeight: "700", color: colors.text },
  statLabel: { fontSize: 12, color: colors.textSecondary, marginTop: 4 },
  section: { paddingHorizontal: 24, marginTop: 24 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: "700", color: colors.text, marginBottom: 12 },
  seeAll: { fontSize: 14, color: colors.primary, fontWeight: "600" },
  actionsRow: { flexDirection: "row", gap: 12 },
  actionButton: {
    flex: 1, backgroundColor: colors.surface, borderRadius: 12, padding: 16,
    alignItems: "center", borderWidth: 1, borderColor: colors.border,
  },
  actionIcon: { fontSize: 24, marginBottom: 8 },
  actionText: { fontSize: 12, fontWeight: "600", color: colors.text },
  orderCard: {
    backgroundColor: colors.surface, borderRadius: 12, padding: 16,
    marginBottom: 8, borderWidth: 1, borderColor: colors.border,
  },
  orderCardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  orderNumber: { fontSize: 16, fontWeight: "700", color: colors.text },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  statusText: { fontSize: 12, fontWeight: "600" },
  orderBuyer: { fontSize: 14, color: colors.text, marginBottom: 4 },
  orderItems: { fontSize: 13, color: colors.textSecondary, marginBottom: 4 },
  orderPrice: { fontSize: 15, fontWeight: "700", color: colors.primary },
});

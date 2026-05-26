import { View, Text, FlatList, TouchableOpacity, RefreshControl, StyleSheet, Platform } from "react-native";
import { router } from "expo-router";
import { useState } from "react";
import { useSupplierOrders } from "@/src/hooks/useParts";
import { ORDER_STATUS_LABELS } from "@/src/api/parts";
import { colors } from "@/src/theme/colors";

const STATUS_TABS = [
  { key: undefined, label: "Vše" },
  { key: "PENDING", label: "Čekající" },
  { key: "CONFIRMED", label: "Potvrzené" },
  { key: "SHIPPED", label: "Odeslané" },
  { key: "DELIVERED", label: "Doručené" },
] as const;

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  PENDING: { bg: "#FEF3C7", text: "#D97706" },
  CONFIRMED: { bg: "#DBEAFE", text: "#2563EB" },
  SHIPPED: { bg: "#E0E7FF", text: "#4F46E5" },
  DELIVERED: { bg: "#D1FAE5", text: "#065F46" },
  CANCELLED: { bg: "#FEE2E2", text: "#DC2626" },
};

export default function OrdersScreen() {
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const [page, setPage] = useState(1);
  const { data, isLoading, refetch } = useSupplierOrders(statusFilter, page);
  const [refreshing, setRefreshing] = useState(false);

  const orders = data?.orders ?? [];

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Objednávky</Text>
        {data && <Text style={styles.totalBadge}>{data.total}</Text>}
      </View>

      {/* Status Tabs */}
      <View style={styles.tabs}>
        {STATUS_TABS.map((tab) => {
          const isActive = statusFilter === tab.key;
          return (
            <TouchableOpacity
              key={tab.label}
              style={[styles.tab, isActive && styles.tabActive]}
              onPress={() => { setStatusFilter(tab.key); setPage(1); }}
            >
              <Text style={[styles.tabText, isActive && styles.tabTextActive]}>{tab.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        removeClippedSubviews={Platform.OS === "android"}
        renderItem={({ item }) => {
          const sc = STATUS_COLORS[item.status] ?? STATUS_COLORS.PENDING;
          return (
            <TouchableOpacity
              style={styles.orderCard}
              onPress={() => router.push(`/(parts)/orders/${item.order.id}`)}
            >
              <View style={styles.cardTop}>
                <Text style={styles.orderNumber}>#{item.order.orderNumber}</Text>
                <View style={[styles.statusBadge, { backgroundColor: sc.bg }]}>
                  <Text style={[styles.statusText, { color: sc.text }]}>
                    {ORDER_STATUS_LABELS[item.status] || item.status}
                  </Text>
                </View>
              </View>
              <Text style={styles.buyerName}>{item.order.deliveryName}</Text>
              <Text style={styles.itemsSummary}>
                {item.items[0]?.part.name ?? ""}
                {item.items.length > 1 ? ` +${item.items.length - 1} další` : ""}
              </Text>
              <View style={styles.cardBottom}>
                <Text style={styles.price}>{(item.subtotal / 100).toLocaleString("cs-CZ")} Kč</Text>
                <Text style={styles.date}>{new Date(item.order.createdAt).toLocaleDateString("cs-CZ")}</Text>
              </View>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.empty}><Text style={styles.emptyText}>Žádné objednávky</Text></View>
          ) : null
        }
      />

      {data && data.totalPages > 1 && (
        <View style={styles.pagination}>
          <TouchableOpacity disabled={page <= 1} onPress={() => setPage(page - 1)} style={[styles.pageButton, page <= 1 && { opacity: 0.3 }]}>
            <Text style={styles.pageButtonText}>← Předchozí</Text>
          </TouchableOpacity>
          <Text style={styles.pageInfo}>{page} / {data.totalPages}</Text>
          <TouchableOpacity disabled={page >= data.totalPages} onPress={() => setPage(page + 1)} style={[styles.pageButton, page >= data.totalPages && { opacity: 0.3 }]}>
            <Text style={styles.pageButtonText}>Další →</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { flexDirection: "row", alignItems: "center", gap: 10, paddingTop: 60, paddingHorizontal: 24, paddingBottom: 12 },
  title: { fontSize: 28, fontWeight: "700", color: colors.text },
  totalBadge: { backgroundColor: colors.primary, color: "#fff", fontSize: 13, fontWeight: "700", paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12, overflow: "hidden" },
  tabs: { flexDirection: "row", paddingHorizontal: 16, gap: 8, marginBottom: 8 },
  tab: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: colors.surface },
  tabActive: { backgroundColor: colors.primary },
  tabText: { fontSize: 13, fontWeight: "600", color: colors.textSecondary },
  tabTextActive: { color: "#fff" },
  list: { paddingHorizontal: 16 },
  orderCard: {
    backgroundColor: colors.surface, borderRadius: 12, padding: 16,
    marginBottom: 8, borderWidth: 1, borderColor: colors.border,
  },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  orderNumber: { fontSize: 16, fontWeight: "700", color: colors.text },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  statusText: { fontSize: 12, fontWeight: "600" },
  buyerName: { fontSize: 14, fontWeight: "600", color: colors.text, marginBottom: 4 },
  itemsSummary: { fontSize: 13, color: colors.textSecondary, marginBottom: 8 },
  cardBottom: { flexDirection: "row", justifyContent: "space-between" },
  price: { fontSize: 15, fontWeight: "700", color: colors.primary },
  date: { fontSize: 13, color: colors.textMuted },
  empty: { alignItems: "center", paddingVertical: 60 },
  emptyText: { fontSize: 16, color: colors.textSecondary },
  pagination: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingHorizontal: 24, paddingVertical: 12, borderTopWidth: 1, borderTopColor: colors.border,
  },
  pageButton: { paddingHorizontal: 12, paddingVertical: 8 },
  pageButtonText: { fontSize: 14, color: colors.primary, fontWeight: "600" },
  pageInfo: { fontSize: 14, color: colors.textSecondary },
});

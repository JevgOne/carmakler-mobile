import { View, Text, FlatList, TouchableOpacity, RefreshControl, Linking, StyleSheet } from "react-native";
import { useState } from "react";
import { useAuthStore } from "@/src/stores/auth";
import { usePartnerLeads } from "@/src/hooks/usePartner";
import { useSupplierOrders } from "@/src/hooks/useParts";
import { LEAD_STATUS_LABELS, LEAD_STATUS_COLORS, type PartnerLead } from "@/src/api/partner";
import { ORDER_STATUS_LABELS } from "@/src/api/parts";
import { colors } from "@/src/theme/colors";

export default function PartnerLeadsScreen() {
  const role = useAuthStore((s) => s.user?.role);
  const isBazar = role === "PARTNER_BAZAR";

  if (isBazar) return <BazarLeads />;
  return <VrakovisteOrders />;
}

function BazarLeads() {
  const [page, setPage] = useState(1);
  const { data, isLoading, refetch } = usePartnerLeads(page);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const leads = data?.leads ?? [];

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const renderLead = ({ item }: { item: PartnerLead }) => {
    const sc = LEAD_STATUS_COLORS[item.status] ?? LEAD_STATUS_COLORS.NOVY;
    const isExpanded = expandedId === item.id;

    return (
      <TouchableOpacity style={styles.card} onPress={() => setExpandedId(isExpanded ? null : item.id)}>
        <View style={styles.cardTop}>
          <Text style={styles.leadName}>{item.name}</Text>
          <View style={[styles.statusBadge, { backgroundColor: sc.bg }]}>
            <Text style={[styles.statusText, { color: sc.text }]}>
              {LEAD_STATUS_LABELS[item.status] || item.status}
            </Text>
          </View>
        </View>

        {item.vehicle && (
          <Text style={styles.vehicleInfo}>{item.vehicle.brand} {item.vehicle.model} ({item.vehicle.year})</Text>
        )}

        {item.phone && (
          <TouchableOpacity onPress={() => Linking.openURL(`tel:${item.phone}`)}>
            <Text style={styles.contactLink}>{item.phone}</Text>
          </TouchableOpacity>
        )}

        {item.message && (
          <Text style={styles.message} numberOfLines={isExpanded ? undefined : 2}>{item.message}</Text>
        )}

        <Text style={styles.date}>{new Date(item.createdAt).toLocaleDateString("cs-CZ")}</Text>

        {isExpanded && (
          <View style={styles.expandedSection}>
            {item.email && (
              <TouchableOpacity onPress={() => Linking.openURL(`mailto:${item.email}`)}>
                <Text style={styles.contactLink}>{item.email}</Text>
              </TouchableOpacity>
            )}
            {item.notes && <Text style={styles.notes}>Poznámka: {item.notes}</Text>}
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Leady</Text>
        {data && <Text style={styles.countBadge}>{data.total}</Text>}
      </View>

      <FlatList
        data={leads}
        keyExtractor={(item) => item.id}
        renderItem={renderLead}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        ListEmptyComponent={!isLoading ? <View style={styles.empty}><Text style={styles.emptyText}>Žádné leady</Text></View> : null}
      />

      {data && data.totalPages > 1 && (
        <View style={styles.pagination}>
          <TouchableOpacity disabled={page <= 1} onPress={() => setPage(page - 1)} style={[styles.pageBtn, page <= 1 && { opacity: 0.3 }]}>
            <Text style={styles.pageBtnText}>← Předchozí</Text>
          </TouchableOpacity>
          <Text style={styles.pageInfo}>{page} / {data.totalPages}</Text>
          <TouchableOpacity disabled={page >= data.totalPages} onPress={() => setPage(page + 1)} style={[styles.pageBtn, page >= data.totalPages && { opacity: 0.3 }]}>
            <Text style={styles.pageBtnText}>Další →</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

function VrakovisteOrders() {
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const [page, setPage] = useState(1);
  const { data, isLoading, refetch } = useSupplierOrders(statusFilter, page);
  const [refreshing, setRefreshing] = useState(false);

  const orders = data?.orders ?? [];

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

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Objednávky</Text>
        {data && <Text style={styles.countBadge}>{data.total}</Text>}
      </View>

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
        renderItem={({ item }) => {
          const sc = STATUS_COLORS[item.status] ?? STATUS_COLORS.PENDING;
          return (
            <View style={styles.card}>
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
              <View style={styles.orderBottom}>
                <Text style={styles.orderPrice}>{(item.subtotal / 100).toLocaleString("cs-CZ")} Kč</Text>
                <Text style={styles.date}>{new Date(item.order.createdAt).toLocaleDateString("cs-CZ")}</Text>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={!isLoading ? <View style={styles.empty}><Text style={styles.emptyText}>Žádné objednávky</Text></View> : null}
      />

      {data && data.totalPages > 1 && (
        <View style={styles.pagination}>
          <TouchableOpacity disabled={page <= 1} onPress={() => setPage(page - 1)} style={[styles.pageBtn, page <= 1 && { opacity: 0.3 }]}>
            <Text style={styles.pageBtnText}>← Předchozí</Text>
          </TouchableOpacity>
          <Text style={styles.pageInfo}>{page} / {data.totalPages}</Text>
          <TouchableOpacity disabled={page >= data.totalPages} onPress={() => setPage(page + 1)} style={[styles.pageBtn, page >= data.totalPages && { opacity: 0.3 }]}>
            <Text style={styles.pageBtnText}>Další →</Text>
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
  countBadge: { backgroundColor: colors.primary, color: "#fff", fontSize: 13, fontWeight: "700", paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12, overflow: "hidden" },
  tabs: { flexDirection: "row", paddingHorizontal: 16, gap: 8, marginBottom: 8 },
  tab: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: colors.surface },
  tabActive: { backgroundColor: colors.primary },
  tabText: { fontSize: 13, fontWeight: "600", color: colors.textSecondary },
  tabTextActive: { color: "#fff" },
  list: { paddingHorizontal: 16 },
  card: {
    backgroundColor: colors.surface, borderRadius: 12, padding: 14,
    marginBottom: 8, borderWidth: 1, borderColor: colors.border,
  },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  leadName: { fontSize: 15, fontWeight: "600", color: colors.text, flex: 1 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  statusText: { fontSize: 11, fontWeight: "600" },
  vehicleInfo: { fontSize: 13, color: colors.textSecondary, marginBottom: 4 },
  contactLink: { fontSize: 14, color: colors.primary, marginBottom: 4 },
  message: { fontSize: 13, color: colors.text, marginBottom: 4, lineHeight: 18 },
  date: { fontSize: 12, color: colors.textMuted },
  expandedSection: { marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.border },
  notes: { fontSize: 13, color: colors.textSecondary, fontStyle: "italic" },
  orderNumber: { fontSize: 16, fontWeight: "700", color: colors.text },
  buyerName: { fontSize: 14, fontWeight: "600", color: colors.text, marginBottom: 4 },
  itemsSummary: { fontSize: 13, color: colors.textSecondary, marginBottom: 6 },
  orderBottom: { flexDirection: "row", justifyContent: "space-between" },
  orderPrice: { fontSize: 15, fontWeight: "700", color: colors.primary },
  empty: { alignItems: "center", paddingVertical: 60 },
  emptyText: { fontSize: 16, color: colors.textSecondary },
  pagination: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingHorizontal: 24, paddingVertical: 12, borderTopWidth: 1, borderTopColor: colors.border,
  },
  pageBtn: { paddingHorizontal: 12, paddingVertical: 8 },
  pageBtnText: { fontSize: 14, color: colors.primary, fontWeight: "600" },
  pageInfo: { fontSize: 14, color: colors.textSecondary },
});

import { View, Text, FlatList, TouchableOpacity, RefreshControl, StyleSheet, Platform } from "react-native";
import { router } from "expo-router";
import { useState } from "react";
import { useAuthStore } from "@/src/stores/auth";
import { useOpportunities } from "@/src/hooks/useMarketplace";
import { STATUS_LABELS, STATUS_COLORS, type Opportunity } from "@/src/api/marketplace";
import { colors } from "@/src/theme/colors";

const STATUS_TABS = [
  { key: undefined, label: "Vše" },
  { key: "FUNDING", label: "Financování" },
  { key: "IN_REPAIR", label: "Oprava" },
  { key: "FOR_SALE", label: "Prodej" },
  { key: "COMPLETED", label: "Dokončeno" },
] as const;

const SORT_OPTIONS = [
  { key: "newest", label: "Nejnovější" },
  { key: "cheapest", label: "Nejlevnější" },
  { key: "highest_roi", label: "Nejvyšší ROI" },
] as const;

export default function DealsListScreen() {
  const user = useAuthStore((s) => s.user);
  const isDealer = user?.role === "VERIFIED_DEALER";

  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const [sort, setSort] = useState<string>("newest");
  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useOpportunities({
    status: statusFilter,
    sort,
    page,
    ...(isDealer ? { dealerId: user?.id } : {}),
  });

  const opportunities = data?.opportunities ?? [];

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const renderOpportunity = ({ item }: { item: Opportunity }) => {
    const sc = STATUS_COLORS[item.status] ?? STATUS_COLORS.FUNDING;
    const fundingPct = item.totalNeeded > 0 ? Math.round((item.confirmedFunding / item.totalNeeded) * 100) : 0;
    const roi = item.totalNeeded > 0
      ? Math.round(((item.estimatedSalePrice - item.purchasePrice - item.repairCost) / item.totalNeeded) * 100)
      : 0;

    return (
      <TouchableOpacity style={styles.card} onPress={() => router.push(`/(marketplace)/deals/${item.id}`)}>
        <View style={styles.cardTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>{item.brand} {item.model} ({item.year})</Text>
            <Text style={styles.cardMileage}>{item.mileage.toLocaleString("cs-CZ")} km</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: sc.bg }]}>
            <Text style={[styles.statusText, { color: sc.text }]}>{STATUS_LABELS[item.status]}</Text>
          </View>
        </View>

        {item.dealScore != null && (
          <View style={styles.scoreBadge}>
            <Text style={styles.scoreText}>Score: {item.dealScore}</Text>
          </View>
        )}

        <View style={styles.priceRow}>
          <PriceItem label="Nákup" value={item.purchasePrice} />
          <PriceItem label="Oprava" value={item.repairCost} />
          <PriceItem label="Prodej" value={item.estimatedSalePrice} />
        </View>

        <View style={styles.fundingRow}>
          <View style={styles.fundingBarBg}>
            <View style={[styles.fundingBarFill, { width: `${Math.min(100, fundingPct)}%` }]} />
          </View>
          <Text style={styles.fundingPct}>{fundingPct}%</Text>
        </View>

        <View style={styles.cardBottom}>
          <Text style={styles.dealerName}>{item.dealer.firstName} {item.dealer.lastName}</Text>
          <Text style={styles.roiText}>ROI ~{roi}%</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Příležitosti</Text>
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

      <View style={styles.sortRow}>
        {SORT_OPTIONS.map((opt) => (
          <TouchableOpacity
            key={opt.key}
            onPress={() => setSort(opt.key)}
            style={[styles.sortChip, sort === opt.key && styles.sortChipActive]}
          >
            <Text style={[styles.sortChipText, sort === opt.key && styles.sortChipTextActive]}>{opt.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={opportunities}
        keyExtractor={(item) => item.id}
        renderItem={renderOpportunity}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        initialNumToRender={6}
        maxToRenderPerBatch={8}
        removeClippedSubviews={Platform.OS === "android"}
        ListEmptyComponent={!isLoading ? <View style={styles.empty}><Text style={styles.emptyText}>Žádné příležitosti</Text></View> : null}
      />

      {data && data.totalPages > 1 && (
        <View style={styles.pagination}>
          <TouchableOpacity disabled={page <= 1} onPress={() => setPage(page - 1)} style={[styles.pageBtn, page <= 1 && { opacity: 0.3 }]}>
            <Text style={styles.pageBtnText}>Předchozí</Text>
          </TouchableOpacity>
          <Text style={styles.pageInfo}>{page} / {data.totalPages}</Text>
          <TouchableOpacity disabled={page >= data.totalPages} onPress={() => setPage(page + 1)} style={[styles.pageBtn, page >= data.totalPages && { opacity: 0.3 }]}>
            <Text style={styles.pageBtnText}>Další</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

function PriceItem({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.priceItem}>
      <Text style={styles.priceLabel}>{label}</Text>
      <Text style={styles.priceValue}>{(value / 100).toLocaleString("cs-CZ")} Kč</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { flexDirection: "row", alignItems: "center", gap: 10, paddingTop: 60, paddingHorizontal: 24, paddingBottom: 12 },
  title: { fontSize: 28, fontWeight: "700", color: colors.text },
  countBadge: { backgroundColor: colors.primary, color: "#fff", fontSize: 13, fontWeight: "700", paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12, overflow: "hidden" },
  tabs: { flexDirection: "row", paddingHorizontal: 16, gap: 6, marginBottom: 4, flexWrap: "wrap" },
  tab: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: colors.surface },
  tabActive: { backgroundColor: colors.primary },
  tabText: { fontSize: 12, fontWeight: "600", color: colors.textSecondary },
  tabTextActive: { color: "#fff" },
  sortRow: { flexDirection: "row", paddingHorizontal: 16, gap: 6, marginBottom: 8 },
  sortChip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, borderWidth: 1, borderColor: colors.border },
  sortChipActive: { borderColor: colors.primary, backgroundColor: "#FFF7ED" },
  sortChipText: { fontSize: 11, color: colors.textSecondary },
  sortChipTextActive: { color: colors.primary, fontWeight: "600" },
  list: { paddingHorizontal: 16 },
  card: {
    backgroundColor: colors.surface, borderRadius: 12, padding: 14,
    marginBottom: 10, borderWidth: 1, borderColor: colors.border,
  },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 },
  cardTitle: { fontSize: 16, fontWeight: "700", color: colors.text },
  cardMileage: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  statusText: { fontSize: 11, fontWeight: "600" },
  scoreBadge: { backgroundColor: "#EEF2FF", alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8, marginBottom: 8 },
  scoreText: { fontSize: 11, fontWeight: "600", color: "#4F46E5" },
  priceRow: { flexDirection: "row", gap: 12, marginBottom: 8 },
  priceItem: {},
  priceLabel: { fontSize: 10, color: colors.textMuted, textTransform: "uppercase" },
  priceValue: { fontSize: 13, fontWeight: "600", color: colors.text },
  fundingRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 },
  fundingBarBg: { flex: 1, height: 6, backgroundColor: colors.border, borderRadius: 3 },
  fundingBarFill: { height: 6, backgroundColor: colors.primary, borderRadius: 3 },
  fundingPct: { fontSize: 12, fontWeight: "600", color: colors.primary, width: 36, textAlign: "right" },
  cardBottom: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  dealerName: { fontSize: 13, color: colors.textSecondary },
  roiText: { fontSize: 14, fontWeight: "700", color: colors.success },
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

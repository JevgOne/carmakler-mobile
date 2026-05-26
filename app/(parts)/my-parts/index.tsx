import { View, Text, FlatList, TouchableOpacity, Image, RefreshControl, StyleSheet, Platform } from "react-native";
import { router } from "expo-router";
import { useState } from "react";
import { useMyParts } from "@/src/hooks/useParts";
import { CATEGORY_LABELS, type PartListItem } from "@/src/api/parts";
import { colors } from "@/src/theme/colors";

const STATUS_TABS = [
  { key: undefined, label: "Vše" },
  { key: "ACTIVE", label: "Aktivní" },
  { key: "INACTIVE", label: "Neaktivní" },
  { key: "SOLD", label: "Prodáno" },
] as const;

export default function MyPartsScreen() {
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const [page, setPage] = useState(1);
  const { data, isLoading, refetch } = useMyParts(statusFilter, page);
  const [refreshing, setRefreshing] = useState(false);

  const parts = data?.parts ?? [];
  const counts = data?.counts;

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const renderPart = ({ item }: { item: PartListItem }) => (
    <TouchableOpacity
      style={styles.partCard}
      onPress={() => router.push(`/(parts)/my-parts/${item.id}`)}
    >
      {item.image ? (
        <Image source={{ uri: item.image }} style={styles.partImage} />
      ) : (
        <View style={[styles.partImage, styles.noImage]}>
          <Text style={styles.noImageText}>📦</Text>
        </View>
      )}
      <View style={styles.partInfo}>
        <Text style={styles.partName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.partCategory}>{CATEGORY_LABELS[item.category] || item.category}</Text>
        <View style={styles.partMeta}>
          <Text style={styles.partPrice}>{(item.price / 100).toLocaleString("cs-CZ")} Kč</Text>
          <Text style={styles.partStock}>{item.stock} ks</Text>
        </View>
      </View>
      <View style={[styles.statusDot, {
        backgroundColor: item.status === "ACTIVE" ? colors.success
          : item.status === "SOLD" ? colors.primary
          : colors.textMuted,
      }]} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Moje díly</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => router.push("/(parts)/my-parts/new")}>
          <Text style={styles.addButtonText}>+ Přidat</Text>
        </TouchableOpacity>
      </View>

      {/* Status Tabs */}
      <View style={styles.tabs}>
        {STATUS_TABS.map((tab) => {
          const isActive = statusFilter === tab.key;
          const count = tab.key ? counts?.[tab.key] : counts?.all;
          return (
            <TouchableOpacity
              key={tab.label}
              style={[styles.tab, isActive && styles.tabActive]}
              onPress={() => { setStatusFilter(tab.key); setPage(1); }}
            >
              <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                {tab.label}{count !== undefined ? ` (${count})` : ""}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <FlatList
        data={parts}
        keyExtractor={(item) => item.id}
        renderItem={renderPart}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        removeClippedSubviews={Platform.OS === "android"}
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>Žádné díly</Text>
              <TouchableOpacity style={styles.emptyCTA} onPress={() => router.push("/(parts)/my-parts/new")}>
                <Text style={styles.emptyCTAText}>Přidat první díl</Text>
              </TouchableOpacity>
            </View>
          ) : null
        }
      />

      {/* Pagination */}
      {data && data.totalPages > 1 && (
        <View style={styles.pagination}>
          <TouchableOpacity
            disabled={page <= 1}
            onPress={() => setPage(page - 1)}
            style={[styles.pageButton, page <= 1 && styles.pageButtonDisabled]}
          >
            <Text style={styles.pageButtonText}>← Předchozí</Text>
          </TouchableOpacity>
          <Text style={styles.pageInfo}>{page} / {data.totalPages}</Text>
          <TouchableOpacity
            disabled={page >= data.totalPages}
            onPress={() => setPage(page + 1)}
            style={[styles.pageButton, page >= data.totalPages && styles.pageButtonDisabled]}
          >
            <Text style={styles.pageButtonText}>Další →</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingTop: 60, paddingHorizontal: 24, paddingBottom: 12,
  },
  title: { fontSize: 28, fontWeight: "700", color: colors.text },
  addButton: { backgroundColor: colors.primary, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  addButtonText: { color: "#fff", fontWeight: "700", fontSize: 14 },
  tabs: { flexDirection: "row", paddingHorizontal: 16, gap: 8, marginBottom: 8 },
  tab: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: colors.surface },
  tabActive: { backgroundColor: colors.primary },
  tabText: { fontSize: 13, fontWeight: "600", color: colors.textSecondary },
  tabTextActive: { color: "#fff" },
  list: { paddingHorizontal: 16 },
  partCard: {
    flexDirection: "row", alignItems: "center", backgroundColor: colors.surface,
    borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: colors.border,
  },
  partImage: { width: 60, height: 60, borderRadius: 8 },
  noImage: { backgroundColor: colors.border, alignItems: "center", justifyContent: "center" },
  noImageText: { fontSize: 24 },
  partInfo: { flex: 1, marginLeft: 12 },
  partName: { fontSize: 15, fontWeight: "600", color: colors.text },
  partCategory: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  partMeta: { flexDirection: "row", gap: 12, marginTop: 4 },
  partPrice: { fontSize: 14, fontWeight: "700", color: colors.primary },
  partStock: { fontSize: 13, color: colors.textSecondary },
  statusDot: { width: 10, height: 10, borderRadius: 5, marginLeft: 8 },
  empty: { alignItems: "center", paddingVertical: 60 },
  emptyText: { fontSize: 16, color: colors.textSecondary, marginBottom: 16 },
  emptyCTA: { backgroundColor: colors.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 },
  emptyCTAText: { color: "#fff", fontWeight: "700" },
  pagination: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingHorizontal: 24, paddingVertical: 12, borderTopWidth: 1, borderTopColor: colors.border,
  },
  pageButton: { paddingHorizontal: 12, paddingVertical: 8 },
  pageButtonDisabled: { opacity: 0.3 },
  pageButtonText: { fontSize: 14, color: colors.primary, fontWeight: "600" },
  pageInfo: { fontSize: 14, color: colors.textSecondary },
});

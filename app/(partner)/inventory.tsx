import { View, Text, FlatList, TouchableOpacity, Image, RefreshControl, StyleSheet } from "react-native";
import { useState } from "react";
import { useAuthStore } from "@/src/stores/auth";
import { usePartnerVehicles } from "@/src/hooks/usePartner";
import { useMyParts } from "@/src/hooks/useParts";
import { CATEGORY_LABELS, type PartListItem } from "@/src/api/parts";
import type { PartnerVehicle } from "@/src/api/partner";
import { colors } from "@/src/theme/colors";

const VEHICLE_STATUS_LABELS: Record<string, string> = {
  ACTIVE: "Aktivní",
  PENDING: "Čeká",
  SOLD: "Prodáno",
  REJECTED: "Zamítnuto",
  DRAFT: "Koncept",
};

export default function PartnerInventory() {
  const role = useAuthStore((s) => s.user?.role);
  const isBazar = role === "PARTNER_BAZAR";

  if (isBazar) return <BazarVehicles />;
  return <VrakovisteParts />;
}

function BazarVehicles() {
  const [page, setPage] = useState(1);
  const { data, isLoading, refetch } = usePartnerVehicles(page);
  const [refreshing, setRefreshing] = useState(false);

  const vehicles = data?.vehicles ?? [];

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const renderVehicle = ({ item }: { item: PartnerVehicle }) => {
    const image = item.images?.[0]?.url;
    return (
      <View style={styles.card}>
        {image ? (
          <Image source={{ uri: image }} style={styles.cardImage} />
        ) : (
          <View style={[styles.cardImage, styles.noImage]}><Text style={{ fontSize: 24 }}>🚗</Text></View>
        )}
        <View style={styles.cardInfo}>
          <Text style={styles.cardTitle} numberOfLines={1}>{item.brand} {item.model} {item.variant ?? ""}</Text>
          <Text style={styles.cardSubtitle}>{item.year} · {item.mileage.toLocaleString("cs-CZ")} km</Text>
          <View style={styles.cardMeta}>
            <Text style={styles.cardPrice}>{(item.price).toLocaleString("cs-CZ")} Kč</Text>
            <View style={[styles.statusPill, {
              backgroundColor: item.status === "ACTIVE" ? "#D1FAE5" : item.status === "SOLD" ? "#FEF3C7" : "#F3F4F6",
            }]}>
              <Text style={[styles.statusPillText, {
                color: item.status === "ACTIVE" ? "#065F46" : item.status === "SOLD" ? "#92400E" : "#6B7280",
              }]}>{VEHICLE_STATUS_LABELS[item.status] || item.status}</Text>
            </View>
          </View>
          <Text style={styles.cardStats}>{item.viewCount} zobrazení · {item._count.inquiries} dotazů</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Moje vozidla</Text>
        {data && <Text style={styles.count}>{data.total}</Text>}
      </View>

      <FlatList
        data={vehicles}
        keyExtractor={(item) => item.id}
        renderItem={renderVehicle}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        ListEmptyComponent={!isLoading ? <View style={styles.empty}><Text style={styles.emptyText}>Žádná vozidla</Text></View> : null}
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

function VrakovisteParts() {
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

  const STATUS_TABS = [
    { key: undefined, label: "Vše" },
    { key: "ACTIVE", label: "Aktivní" },
    { key: "INACTIVE", label: "Neaktivní" },
    { key: "SOLD", label: "Prodáno" },
  ] as const;

  const renderPart = ({ item }: { item: PartListItem }) => (
    <View style={styles.card}>
      {item.image ? (
        <Image source={{ uri: item.image }} style={styles.cardImage} />
      ) : (
        <View style={[styles.cardImage, styles.noImage]}><Text style={{ fontSize: 24 }}>📦</Text></View>
      )}
      <View style={styles.cardInfo}>
        <Text style={styles.cardTitle} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.cardSubtitle}>{CATEGORY_LABELS[item.category] || item.category}</Text>
        <View style={styles.cardMeta}>
          <Text style={styles.cardPrice}>{(item.price / 100).toLocaleString("cs-CZ")} Kč</Text>
          <Text style={styles.cardStock}>{item.stock} ks</Text>
        </View>
      </View>
      <View style={[styles.statusDot, {
        backgroundColor: item.status === "ACTIVE" ? colors.success : item.status === "SOLD" ? colors.primary : colors.textMuted,
      }]} />
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Moje díly</Text>
      </View>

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
        ListEmptyComponent={!isLoading ? <View style={styles.empty}><Text style={styles.emptyText}>Žádné díly</Text></View> : null}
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
  count: { backgroundColor: colors.primary, color: "#fff", fontSize: 13, fontWeight: "700", paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12, overflow: "hidden" },
  tabs: { flexDirection: "row", paddingHorizontal: 16, gap: 8, marginBottom: 8 },
  tab: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: colors.surface },
  tabActive: { backgroundColor: colors.primary },
  tabText: { fontSize: 13, fontWeight: "600", color: colors.textSecondary },
  tabTextActive: { color: "#fff" },
  list: { paddingHorizontal: 16 },
  card: {
    flexDirection: "row", alignItems: "center", backgroundColor: colors.surface,
    borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: colors.border,
  },
  cardImage: { width: 70, height: 70, borderRadius: 8 },
  noImage: { backgroundColor: colors.border, alignItems: "center", justifyContent: "center" },
  cardInfo: { flex: 1, marginLeft: 12 },
  cardTitle: { fontSize: 15, fontWeight: "600", color: colors.text },
  cardSubtitle: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  cardMeta: { flexDirection: "row", gap: 12, alignItems: "center", marginTop: 4 },
  cardPrice: { fontSize: 14, fontWeight: "700", color: colors.primary },
  cardStock: { fontSize: 13, color: colors.textSecondary },
  cardStats: { fontSize: 11, color: colors.textMuted, marginTop: 4 },
  statusPill: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  statusPillText: { fontSize: 11, fontWeight: "600" },
  statusDot: { width: 10, height: 10, borderRadius: 5, marginLeft: 8 },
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

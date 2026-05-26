import React, { useState, useMemo } from "react";
import { View, Text, FlatList, TouchableOpacity, Image, StyleSheet, RefreshControl, Platform } from "react-native";
import { router } from "expo-router";
import { useBrokerVehicles } from "@/src/hooks/useBrokerData";
import { colors } from "@/src/theme/colors";
import type { BrokerVehicle } from "@/src/api/broker";

const STATUS_TABS = [
  { key: "ALL", label: "Vše" },
  { key: "ACTIVE", label: "Aktivní" },
  { key: "PENDING", label: "Čeká" },
  { key: "DRAFT", label: "Draft" },
  { key: "SOLD", label: "Prodáno" },
] as const;

const STATUS_COLORS: Record<string, string> = {
  ACTIVE: "#22c55e",
  PENDING: "#eab308",
  DRAFT: "#9ca3af",
  DRAFT_QUICK: "#9ca3af",
  REJECTED: "#ef4444",
  RESERVED: "#3b82f6",
  SOLD: "#6b7280",
  PAID: "#10b981",
  ARCHIVED: "#6b7280",
};

const VehicleCard = React.memo(function VehicleCard({ vehicle }: { vehicle: BrokerVehicle }) {
  const statusColor = STATUS_COLORS[vehicle.status] || "#9ca3af";

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("cs-CZ", { style: "currency", currency: "CZK", maximumFractionDigits: 0 }).format(price);

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/(broker)/vehicles/${vehicle.id}`)}
    >
      {vehicle.primaryImage ? (
        <Image source={{ uri: vehicle.primaryImage }} style={styles.cardImage} />
      ) : (
        <View style={[styles.cardImage, styles.noImage]}>
          <Text style={styles.noImageText}>Bez foto</Text>
        </View>
      )}
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle} numberOfLines={1}>
          {vehicle.brand} {vehicle.model} {vehicle.variant || ""}
        </Text>
        <Text style={styles.cardSubtitle}>
          {vehicle.year} • {vehicle.mileage.toLocaleString("cs-CZ")} km
        </Text>
        <Text style={styles.cardPrice}>{formatPrice(vehicle.price)}</Text>
        <View style={styles.cardFooter}>
          <View style={[styles.statusBadge, { backgroundColor: statusColor + "20" }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>{vehicle.status}</Text>
          </View>
          <Text style={styles.viewCount}>{vehicle.viewCount} zobrazení</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
});

export default function VehicleListScreen() {
  const { data, isLoading, refetch } = useBrokerVehicles();
  const [activeTab, setActiveTab] = useState("ALL");
  const [refreshing, setRefreshing] = useState(false);

  const vehicles = data?.vehicles ?? [];

  const filtered = useMemo(() => {
    if (activeTab === "ALL") return vehicles;
    return vehicles.filter((v) => {
      if (activeTab === "DRAFT") return v.status === "DRAFT" || v.status === "DRAFT_QUICK";
      return v.status === activeTab;
    });
  }, [vehicles, activeTab]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Moje vozy</Text>
        <Text style={styles.count}>{vehicles.length}</Text>
      </View>

      {/* Status tabs */}
      <FlatList
        horizontal
        data={STATUS_TABS}
        keyExtractor={(item) => item.key}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabsContainer}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.tab, activeTab === item.key && styles.tabActive]}
            onPress={() => setActiveTab(item.key)}
          >
            <Text style={[styles.tabText, activeTab === item.key && styles.tabTextActive]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        )}
      />

      {/* Vehicle list */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <VehicleCard vehicle={item} />}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        removeClippedSubviews={Platform.OS === "android"}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              {isLoading ? "Načítám..." : "Žádná vozidla"}
            </Text>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={() => {/* Vehicle creation — Sprint 2 Part 2 */}}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: {
    flexDirection: "row", alignItems: "center", gap: 8,
    paddingHorizontal: 24, paddingTop: 60, paddingBottom: 12,
  },
  title: { fontSize: 28, fontWeight: "700" },
  count: {
    fontSize: 14, fontWeight: "600", color: colors.primary,
    backgroundColor: "#FFF7ED", borderRadius: 12, paddingHorizontal: 8, paddingVertical: 2,
  },
  tabsContainer: { paddingHorizontal: 24, gap: 8, paddingBottom: 12 },
  tab: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
    backgroundColor: "#f3f4f6",
  },
  tabActive: { backgroundColor: colors.primary },
  tabText: { fontSize: 14, color: "#6b7280" },
  tabTextActive: { color: "#fff", fontWeight: "600" },
  list: { paddingHorizontal: 24, paddingBottom: 100 },
  card: {
    flexDirection: "row", backgroundColor: "#fff", borderRadius: 12,
    borderWidth: 1, borderColor: "#e5e7eb", marginBottom: 12, overflow: "hidden",
  },
  cardImage: { width: 100, height: 100 },
  noImage: { backgroundColor: "#f3f4f6", alignItems: "center", justifyContent: "center" },
  noImageText: { fontSize: 12, color: "#9ca3af" },
  cardContent: { flex: 1, padding: 12 },
  cardTitle: { fontSize: 15, fontWeight: "600", marginBottom: 2 },
  cardSubtitle: { fontSize: 12, color: "#6b7280", marginBottom: 4 },
  cardPrice: { fontSize: 16, fontWeight: "700", color: colors.primary, marginBottom: 6 },
  cardFooter: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  statusBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 },
  statusText: { fontSize: 11, fontWeight: "600" },
  viewCount: { fontSize: 11, color: "#9ca3af" },
  empty: { paddingTop: 60, alignItems: "center" },
  emptyText: { fontSize: 16, color: "#9ca3af" },
  fab: {
    position: "absolute", bottom: 24, right: 24,
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: colors.primary, alignItems: "center", justifyContent: "center",
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 4, elevation: 5,
  },
  fabText: { fontSize: 28, color: "#fff", fontWeight: "300", marginTop: -2 },
});

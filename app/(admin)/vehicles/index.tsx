import { useState } from "react";
import { View, Text, TouchableOpacity, FlatList, Image, StyleSheet, Platform } from "react-native";
import { router } from "expo-router";
import { useAdminVehicles } from "@/src/hooks/useAdmin";
import { colors } from "@/src/theme/colors";
import { AdminVehicleItem } from "@/src/api/admin";

const STATUSES = ["ALL", "active", "pending", "rejected", "sold"] as const;
const STATUS_LABELS: Record<string, string> = {
  ALL: "Vše", active: "Aktivní", pending: "Čekající", rejected: "Odmítnuté", sold: "Prodané",
};
const STATUS_COLORS: Record<string, string> = {
  active: "#10B981", pending: "#F59E0B", rejected: "#EF4444", sold: "#6B7280", draft: "#9CA3AF",
};

export default function AdminVehicleList() {
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const { data, isLoading, refetch } = useAdminVehicles(statusFilter === "ALL" ? undefined : statusFilter);

  const renderVehicle = ({ item }: { item: AdminVehicleItem }) => (
    <TouchableOpacity style={styles.card} onPress={() => router.push(`/(admin)/vehicles/${item.id}`)}>
      <View style={styles.cardImage}>
        {item.imageUrl ? (
          <Image source={{ uri: item.imageUrl }} style={styles.image} />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.placeholderText}>🚗</Text>
          </View>
        )}
      </View>
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.cardVin} numberOfLines={1}>VIN: {item.vin.slice(0, 11)}...</Text>
        <Text style={styles.cardBroker}>{item.brokerName}</Text>
        <Text style={styles.cardPrice}>{item.price}</Text>
      </View>
      <View style={styles.cardRight}>
        <View style={[styles.statusDot, { backgroundColor: STATUS_COLORS[item.status] || "#9ca3af" }]} />
        <Text style={styles.statusLabel}>{STATUS_LABELS[item.status] || item.status}</Text>
        {item.trustScore !== null && (
          <Text style={styles.trustScore}>{item.trustScore}%</Text>
        )}
        <Text style={styles.cardDate}>{item.date}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Vozidla</Text>
        <Text style={styles.count}>{data?.vehicles?.length ?? 0}</Text>
      </View>

      <View style={styles.filters}>
        {STATUSES.map((s) => (
          <TouchableOpacity
            key={s}
            style={[styles.filterChip, statusFilter === s && styles.filterChipActive]}
            onPress={() => setStatusFilter(s)}
          >
            <Text style={[styles.filterText, statusFilter === s && styles.filterTextActive]}>
              {STATUS_LABELS[s]}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={data?.vehicles || []}
        keyExtractor={(item) => item.id}
        renderItem={renderVehicle}
        refreshing={isLoading}
        onRefresh={refetch}
        contentContainerStyle={styles.list}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        removeClippedSubviews={Platform.OS === "android"}
        ListEmptyComponent={
          <Text style={styles.empty}>{isLoading ? "Načítám..." : "Žádná vozidla"}</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 24, paddingTop: 60 },
  title: { fontSize: 24, fontWeight: "700" },
  count: { fontSize: 16, color: "#9ca3af", fontWeight: "500" },
  filters: { flexDirection: "row", flexWrap: "wrap", gap: 8, paddingHorizontal: 24, paddingTop: 16 },
  filterChip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16, backgroundColor: "#f3f4f6" },
  filterChipActive: { backgroundColor: colors.primary },
  filterText: { fontSize: 13, color: "#6b7280" },
  filterTextActive: { color: "#fff", fontWeight: "500" },
  list: { paddingHorizontal: 24, paddingTop: 12, paddingBottom: 40 },
  card: { flexDirection: "row", paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#f3f4f6" },
  cardImage: { width: 64, height: 64, borderRadius: 8, overflow: "hidden" },
  image: { width: "100%", height: "100%" },
  imagePlaceholder: { width: "100%", height: "100%", backgroundColor: "#f3f4f6", justifyContent: "center", alignItems: "center" },
  placeholderText: { fontSize: 24 },
  cardContent: { flex: 1, marginLeft: 12, justifyContent: "center" },
  cardTitle: { fontSize: 15, fontWeight: "600" },
  cardVin: { fontSize: 11, color: "#9ca3af", marginTop: 2, fontFamily: "monospace" },
  cardBroker: { fontSize: 12, color: "#6b7280", marginTop: 2 },
  cardPrice: { fontSize: 14, fontWeight: "700", color: colors.primary, marginTop: 2 },
  cardRight: { alignItems: "flex-end", justifyContent: "center", width: 70 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusLabel: { fontSize: 10, color: "#6b7280", marginTop: 2 },
  trustScore: { fontSize: 11, color: "#10B981", fontWeight: "600", marginTop: 4 },
  cardDate: { fontSize: 10, color: "#9ca3af", marginTop: 2 },
  empty: { textAlign: "center", color: "#9ca3af", marginTop: 60, fontSize: 14 },
});

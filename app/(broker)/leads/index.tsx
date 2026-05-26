import { useState } from "react";
import { View, Text, TouchableOpacity, FlatList, Image, StyleSheet } from "react-native";
import { router } from "expo-router";
import { useLeads } from "@/src/hooks/useLeads";
import { colors } from "@/src/theme/colors";
import { Lead } from "@/src/api/leads";

const STATUSES = ["ALL", "NEW", "ASSIGNED", "CONTACTED", "MEETING", "VEHICLE_ADDED"] as const;
const STATUS_LABELS: Record<string, string> = {
  ALL: "Vše",
  NEW: "Nové",
  ASSIGNED: "Přiřazené",
  CONTACTED: "Kontaktováno",
  MEETING: "Schůzka",
  VEHICLE_ADDED: "Nabráno",
};
const STATUS_COLORS: Record<string, string> = {
  NEW: "#3B82F6",
  ASSIGNED: "#F59E0B",
  CONTACTED: "#8B5CF6",
  MEETING: "#10B981",
  VEHICLE_ADDED: colors.primary,
  REJECTED: "#EF4444",
};

export default function LeadsList() {
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const { data, isLoading, refetch } = useLeads(statusFilter === "ALL" ? undefined : statusFilter);

  const formatPrice = (price: number | null) =>
    price ? new Intl.NumberFormat("cs-CZ", { style: "currency", currency: "CZK", maximumFractionDigits: 0 }).format(price) : "";

  const renderLead = ({ item }: { item: Lead }) => (
    <TouchableOpacity style={styles.card} onPress={() => router.push(`/(broker)/leads/${item.id}`)}>
      <View style={styles.cardImage}>
        {item.primaryImage ? (
          <Image source={{ uri: item.primaryImage }} style={styles.image} />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.placeholderText}>🚗</Text>
          </View>
        )}
      </View>
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>{item.brand} {item.model}</Text>
        <Text style={styles.cardSub}>
          {item.year && `${item.year} • `}{item.mileage && `${item.mileage.toLocaleString("cs-CZ")} km`}
        </Text>
        {item.price && <Text style={styles.cardPrice}>{formatPrice(item.price)}</Text>}
        {item.city && <Text style={styles.cardCity}>{item.city}</Text>}
      </View>
      <View style={styles.cardRight}>
        <View style={[styles.statusDot, { backgroundColor: STATUS_COLORS[item.status] || "#9ca3af" }]} />
        <Text style={styles.statusLabel}>{STATUS_LABELS[item.status] || item.status}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>← Zpět</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Leady</Text>
      </View>

      <FlatList
        data={data?.leads || []}
        keyExtractor={(item) => item.id}
        renderItem={renderLead}
        refreshing={isLoading}
        onRefresh={refetch}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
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
        }
        ListEmptyComponent={
          <Text style={styles.empty}>{isLoading ? "Načítám..." : "Žádné leady"}</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { paddingHorizontal: 24, paddingTop: 60 },
  backText: { fontSize: 16, color: colors.primary, fontWeight: "500" },
  title: { fontSize: 24, fontWeight: "700", marginTop: 8 },
  filters: { flexDirection: "row", flexWrap: "wrap", gap: 8, paddingHorizontal: 24, paddingTop: 16 },
  filterChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: "#f3f4f6" },
  filterChipActive: { backgroundColor: colors.primary },
  filterText: { fontSize: 12, color: "#6b7280" },
  filterTextActive: { color: "#fff", fontWeight: "500" },
  list: { paddingHorizontal: 24, paddingTop: 12, paddingBottom: 40 },
  card: { flexDirection: "row", paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#f3f4f6" },
  cardImage: { width: 64, height: 64, borderRadius: 8, overflow: "hidden" },
  image: { width: "100%", height: "100%" },
  imagePlaceholder: { width: "100%", height: "100%", backgroundColor: "#f3f4f6", justifyContent: "center", alignItems: "center" },
  placeholderText: { fontSize: 24 },
  cardContent: { flex: 1, marginLeft: 12, justifyContent: "center" },
  cardTitle: { fontSize: 15, fontWeight: "600" },
  cardSub: { fontSize: 13, color: "#6b7280", marginTop: 2 },
  cardPrice: { fontSize: 14, fontWeight: "700", color: colors.primary, marginTop: 2 },
  cardCity: { fontSize: 12, color: "#9ca3af", marginTop: 1 },
  cardRight: { alignItems: "center", justifyContent: "center", width: 70 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusLabel: { fontSize: 10, color: "#6b7280", marginTop: 4, textAlign: "center" },
  empty: { textAlign: "center", color: "#9ca3af", marginTop: 60, fontSize: 14 },
});

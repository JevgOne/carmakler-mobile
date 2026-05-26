import { useState } from "react";
import { View, Text, TouchableOpacity, FlatList, StyleSheet } from "react-native";
import { useAdminLeads, useLeadStats } from "@/src/hooks/useAdmin";
import { AdminLead } from "@/src/api/admin";
import { colors } from "@/src/theme/colors";

const STATUSES = ["", "NEW", "ASSIGNED", "CONTACTED", "MEETING_SCHEDULED", "VEHICLE_ADDED", "REJECTED"] as const;
const STATUS_LABELS: Record<string, string> = {
  "": "Vše", NEW: "Nové", ASSIGNED: "Přijaté", CONTACTED: "Kontaktováno",
  MEETING_SCHEDULED: "Schůzka", VEHICLE_ADDED: "Nabráno", REJECTED: "Odmítnuté",
};
const SOURCE_LABELS: Record<string, string> = {
  WEB_FORM: "Web", EXTERNAL_APP: "Externí", MANUAL: "Ručně", REFERRAL: "Doporučení",
};
const STATUS_COLORS: Record<string, string> = {
  NEW: "#3B82F6", ASSIGNED: "#8B5CF6", CONTACTED: "#F59E0B",
  MEETING_SCHEDULED: "#10B981", VEHICLE_ADDED: "#059669", REJECTED: "#EF4444",
};

export default function AdminLeadsList() {
  const [statusFilter, setStatusFilter] = useState("");
  const { data, isLoading, refetch } = useAdminLeads(statusFilter || undefined);
  const stats = useLeadStats();

  const renderLead = ({ item }: { item: AdminLead }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardName}>{item.name}</Text>
        <View style={[styles.statusBadge, { backgroundColor: (STATUS_COLORS[item.status] || "#9ca3af") + "20" }]}>
          <Text style={[styles.statusText, { color: STATUS_COLORS[item.status] || "#9ca3af" }]}>
            {STATUS_LABELS[item.status] || item.status}
          </Text>
        </View>
      </View>
      {(item.brand || item.model) && <Text style={styles.cardVehicle}>{item.brand} {item.model}</Text>}
      <View style={styles.cardFooter}>
        <Text style={styles.cardCity}>{item.city || "—"}</Text>
        <Text style={styles.cardSource}>{SOURCE_LABELS[item.source] || item.source}</Text>
        {item.assignedTo && <Text style={styles.cardAssignee}>{item.assignedTo.firstName} {item.assignedTo.lastName}</Text>}
      </View>
      <Text style={styles.cardDate}>{new Date(item.createdAt).toLocaleDateString("cs-CZ")}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Leady</Text>
        <Text style={styles.count}>{data?.total ?? 0}</Text>
      </View>

      {stats.data && (
        <View style={styles.statsGrid}>
          <View style={styles.statCard}><Text style={styles.statValue}>{stats.data.total}</Text><Text style={styles.statLabel}>Celkem</Text></View>
          <View style={styles.statCard}><Text style={styles.statValue}>{stats.data.new}</Text><Text style={styles.statLabel}>Nové</Text></View>
          <View style={styles.statCard}><Text style={styles.statValue}>{stats.data.assigned}</Text><Text style={styles.statLabel}>Přijaté</Text></View>
          <View style={styles.statCard}><Text style={styles.statValue}>{stats.data.rejected}</Text><Text style={styles.statLabel}>Odmítnuté</Text></View>
        </View>
      )}

      <View style={styles.filters}>
        {STATUSES.map((s) => (
          <TouchableOpacity key={s} style={[styles.filterChip, statusFilter === s && styles.filterChipActive]} onPress={() => setStatusFilter(s)}>
            <Text style={[styles.filterText, statusFilter === s && styles.filterTextActive]}>{STATUS_LABELS[s]}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={data?.leads || []}
        keyExtractor={(item) => item.id}
        renderItem={renderLead}
        refreshing={isLoading}
        onRefresh={refetch}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>{isLoading ? "Načítám..." : "Žádné leady"}</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 24, paddingTop: 60 },
  title: { fontSize: 24, fontWeight: "700" },
  count: { fontSize: 16, color: "#9ca3af", fontWeight: "500" },
  statsGrid: { flexDirection: "row", gap: 8, paddingHorizontal: 24, paddingTop: 16 },
  statCard: { flex: 1, padding: 12, backgroundColor: "#F9FAFB", borderRadius: 10, alignItems: "center" },
  statValue: { fontSize: 18, fontWeight: "700" },
  statLabel: { fontSize: 10, color: "#6b7280", marginTop: 2 },
  filters: { flexDirection: "row", flexWrap: "wrap", gap: 6, paddingHorizontal: 24, paddingTop: 16 },
  filterChip: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 14, backgroundColor: "#f3f4f6" },
  filterChipActive: { backgroundColor: colors.primary },
  filterText: { fontSize: 12, color: "#6b7280" },
  filterTextActive: { color: "#fff", fontWeight: "500" },
  list: { paddingHorizontal: 24, paddingTop: 12, paddingBottom: 40 },
  card: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#f3f4f6" },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  cardName: { fontSize: 15, fontWeight: "600", flex: 1 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  statusText: { fontSize: 10, fontWeight: "600" },
  cardVehicle: { fontSize: 13, color: colors.primary, marginTop: 4 },
  cardFooter: { flexDirection: "row", gap: 12, marginTop: 6 },
  cardCity: { fontSize: 12, color: "#6b7280" },
  cardSource: { fontSize: 12, color: "#9ca3af" },
  cardAssignee: { fontSize: 12, color: "#374151", fontWeight: "500" },
  cardDate: { fontSize: 11, color: "#9ca3af", marginTop: 4 },
  empty: { textAlign: "center", color: "#9ca3af", marginTop: 60, fontSize: 14 },
});

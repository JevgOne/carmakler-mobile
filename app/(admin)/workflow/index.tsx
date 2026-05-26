import { useState } from "react";
import { View, Text, TouchableOpacity, FlatList, ScrollView, StyleSheet } from "react-native";
import { router } from "expo-router";
import { useWorkflowRequests, useWorkflowStats } from "@/src/hooks/useAdmin";
import { WorkflowRequestItem } from "@/src/api/admin";
import { colors } from "@/src/theme/colors";

const PRIORITY_COLORS: Record<string, string> = { LOW: "#9CA3AF", MEDIUM: "#3B82F6", HIGH: "#F59E0B", URGENT: "#EF4444" };
const STATUS_LABELS: Record<string, string> = {
  CREATED: "Vytvořeno", QUEUED: "Ve frontě", ASSIGNED: "Přiřazeno", IN_PROGRESS: "Řeší se",
  WAITING_INFO: "Čeká info", WAITING_APPROVAL: "Čeká schválení", RESOLVED: "Vyřešeno", CLOSED: "Uzavřeno",
};
const SCOPES = [{ key: undefined, label: "Vše" }, { key: "assigned", label: "Moje" }, { key: "my", label: "Vytvořené" }] as const;

export default function AdminWorkflowList() {
  const [scope, setScope] = useState<string | undefined>(undefined);
  const stats = useWorkflowStats();
  const { data, isLoading, fetchNextPage, hasNextPage, refetch } = useWorkflowRequests(scope);
  const w = stats.data?.stats;
  const requests = data?.pages.flatMap((p) => p.requests) || [];

  const renderItem = ({ item }: { item: WorkflowRequestItem }) => (
    <TouchableOpacity style={styles.card} onPress={() => router.push(`/(admin)/workflow/${item.id}`)}>
      <View style={styles.cardHeader}>
        <View style={[styles.priorityDot, { backgroundColor: PRIORITY_COLORS[item.priority] || "#9ca3af" }]} />
        <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
        {item.slaBreached && <View style={styles.slaBadge}><Text style={styles.slaText}>SLA!</Text></View>}
      </View>
      <View style={styles.cardMeta}>
        <Text style={styles.cardStatus}>{STATUS_LABELS[item.status] || item.status}</Text>
        <Text style={styles.cardDot}>•</Text>
        <Text style={styles.cardAssignee}>{item.assignedTo ? `${item.assignedTo.firstName} ${item.assignedTo.lastName}` : "Nepřiřazeno"}</Text>
      </View>
      {item.vehicle && <Text style={styles.cardVehicle}>{item.vehicle.brand} {item.vehicle.model}</Text>}
      <View style={styles.cardFooter}>
        <Text style={styles.cardDate}>{new Date(item.createdAt).toLocaleDateString("cs-CZ")}</Text>
        <Text style={styles.cardCounts}>{item._count.comments} komentářů</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Workflow</Text>
      </View>

      {w && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statsBar} contentContainerStyle={styles.statsContent}>
          <View style={styles.statChip}><Text style={styles.statValue}>{w.totalOpen}</Text><Text style={styles.statLabel}>Otevřené</Text></View>
          <View style={styles.statChip}><Text style={styles.statValue}>{w.assignedToMe}</Text><Text style={styles.statLabel}>Moje</Text></View>
          <View style={[styles.statChip, w.slaBreached > 0 && { backgroundColor: "#FEF2F2" }]}>
            <Text style={[styles.statValue, w.slaBreached > 0 && { color: "#EF4444" }]}>{w.slaBreached}</Text>
            <Text style={styles.statLabel}>SLA!</Text>
          </View>
          <View style={styles.statChip}><Text style={[styles.statValue, { color: "#10B981" }]}>{w.resolvedToday}</Text><Text style={styles.statLabel}>Dnes</Text></View>
        </ScrollView>
      )}

      <View style={styles.scopeRow}>
        {SCOPES.map((s) => (
          <TouchableOpacity key={s.label} style={[styles.scopeChip, scope === s.key && styles.scopeChipActive]} onPress={() => setScope(s.key)}>
            <Text style={[styles.scopeText, scope === s.key && styles.scopeTextActive]}>{s.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={requests}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        refreshing={isLoading}
        onRefresh={refetch}
        onEndReached={() => hasNextPage && fetchNextPage()}
        onEndReachedThreshold={0.5}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>{isLoading ? "Načítám..." : "Žádné požadavky"}</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { paddingHorizontal: 24, paddingTop: 60 },
  title: { fontSize: 24, fontWeight: "700" },
  statsBar: { marginTop: 16 },
  statsContent: { paddingHorizontal: 24, gap: 10 },
  statChip: { paddingHorizontal: 16, paddingVertical: 10, backgroundColor: "#F9FAFB", borderRadius: 10, alignItems: "center", minWidth: 70 },
  statValue: { fontSize: 18, fontWeight: "700" },
  statLabel: { fontSize: 10, color: "#6b7280", marginTop: 2 },
  scopeRow: { flexDirection: "row", gap: 8, paddingHorizontal: 24, paddingTop: 16 },
  scopeChip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16, backgroundColor: "#f3f4f6" },
  scopeChipActive: { backgroundColor: colors.primary },
  scopeText: { fontSize: 13, color: "#6b7280" },
  scopeTextActive: { color: "#fff", fontWeight: "500" },
  list: { paddingHorizontal: 24, paddingTop: 12, paddingBottom: 40 },
  card: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#f3f4f6" },
  cardHeader: { flexDirection: "row", alignItems: "center" },
  priorityDot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
  cardTitle: { fontSize: 15, fontWeight: "600", flex: 1 },
  slaBadge: { paddingHorizontal: 6, paddingVertical: 2, backgroundColor: "#FEF2F2", borderRadius: 4 },
  slaText: { fontSize: 9, fontWeight: "700", color: "#EF4444" },
  cardMeta: { flexDirection: "row", alignItems: "center", marginTop: 4 },
  cardStatus: { fontSize: 12, color: "#6b7280" },
  cardDot: { fontSize: 12, color: "#d1d5db", marginHorizontal: 6 },
  cardAssignee: { fontSize: 12, color: "#9ca3af" },
  cardVehicle: { fontSize: 12, color: colors.primary, marginTop: 4 },
  cardFooter: { flexDirection: "row", justifyContent: "space-between", marginTop: 6 },
  cardDate: { fontSize: 11, color: "#9ca3af" },
  cardCounts: { fontSize: 11, color: "#9ca3af" },
  empty: { textAlign: "center", color: "#9ca3af", marginTop: 60, fontSize: 14 },
});

import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { useWorkflowDetail, useUpdateWorkflow } from "@/src/hooks/useAdmin";
import { colors } from "@/src/theme/colors";

const PRIORITY_COLORS: Record<string, string> = { LOW: "#9CA3AF", MEDIUM: "#3B82F6", HIGH: "#F59E0B", URGENT: "#EF4444" };
const STATUS_LABELS: Record<string, string> = {
  CREATED: "Vytvořeno", QUEUED: "Ve frontě", ASSIGNED: "Přiřazeno", IN_PROGRESS: "Řeší se",
  WAITING_INFO: "Čeká info", WAITING_APPROVAL: "Čeká schválení", RESOLVED: "Vyřešeno", CLOSED: "Uzavřeno",
};

export default function AdminWorkflowDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isLoading } = useWorkflowDetail(id);
  const updateMutation = useUpdateWorkflow();
  const req = data?.request;

  if (isLoading || !req) {
    return <View style={styles.container}><Text style={styles.loading}>Načítám...</Text></View>;
  }

  const handleStatusChange = (status: string) => {
    updateMutation.mutate({ id: req.id, status });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.backText}>← Zpět</Text>
      </TouchableOpacity>

      <View style={styles.titleSection}>
        <View style={[styles.priorityBar, { backgroundColor: PRIORITY_COLORS[req.priority] || "#9ca3af" }]} />
        <View style={styles.titleContent}>
          <Text style={styles.title}>{req.title}</Text>
          <View style={styles.badgeRow}>
            <View style={styles.statusBadge}><Text style={styles.statusBadgeText}>{STATUS_LABELS[req.status] || req.status}</Text></View>
            <View style={[styles.priorityBadge, { backgroundColor: PRIORITY_COLORS[req.priority] + "20" }]}>
              <Text style={[styles.priorityBadgeText, { color: PRIORITY_COLORS[req.priority] }]}>{req.priority}</Text>
            </View>
            {req.slaBreached && <View style={styles.slaBadge}><Text style={styles.slaText}>SLA PORUŠENO</Text></View>}
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Metadata</Text>
        <View style={styles.metaGrid}>
          <View style={styles.metaItem}><Text style={styles.metaLabel}>Typ</Text><Text style={styles.metaValue}>{req.type}</Text></View>
          <View style={styles.metaItem}><Text style={styles.metaLabel}>Vytvořil</Text><Text style={styles.metaValue}>{req.createdBy.firstName} {req.createdBy.lastName}</Text></View>
          <View style={styles.metaItem}><Text style={styles.metaLabel}>Přiřazeno</Text><Text style={styles.metaValue}>{req.assignedTo ? `${req.assignedTo.firstName} ${req.assignedTo.lastName}` : "Nepřiřazeno"}</Text></View>
          {req.vehicle && <View style={styles.metaItem}><Text style={styles.metaLabel}>Vozidlo</Text><Text style={[styles.metaValue, { color: colors.primary }]}>{req.vehicle.brand} {req.vehicle.model}</Text></View>}
          {req.dueAt && <View style={styles.metaItem}><Text style={styles.metaLabel}>Termín</Text><Text style={styles.metaValue}>{new Date(req.dueAt).toLocaleDateString("cs-CZ")}</Text></View>}
          <View style={styles.metaItem}><Text style={styles.metaLabel}>Vytvořeno</Text><Text style={styles.metaValue}>{new Date(req.createdAt).toLocaleString("cs-CZ")}</Text></View>
        </View>
      </View>

      {req.description && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Popis</Text>
          <Text style={styles.descriptionText}>{req.description}</Text>
        </View>
      )}

      {req.resolution && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Řešení</Text>
          <View style={styles.resolutionBox}>
            <Text style={styles.resolutionText}>{req.resolution}</Text>
          </View>
        </View>
      )}

      {req.steps && req.steps.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Historie</Text>
          {req.steps.map((step) => (
            <View key={step.id} style={styles.stepItem}>
              <View style={styles.stepDot} />
              <View style={styles.stepContent}>
                <Text style={styles.stepAction}>{step.fromStatus} → {step.toStatus}</Text>
                {step.note && <Text style={styles.stepNote}>{step.note}</Text>}
                <Text style={styles.stepDate}>{new Date(step.createdAt).toLocaleString("cs-CZ")}</Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {req.comments && req.comments.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Komentáře ({req.comments.length})</Text>
          {req.comments.map((c) => (
            <View key={c.id} style={styles.commentItem}>
              <Text style={styles.commentAuthor}>{c.user.firstName} {c.user.lastName}</Text>
              <Text style={styles.commentText}>{c.text}</Text>
              <Text style={styles.commentDate}>{new Date(c.createdAt).toLocaleString("cs-CZ")}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Status transition actions */}
      {req.status === "ASSIGNED" && (
        <View style={styles.actions}>
          <TouchableOpacity style={styles.actionBtn} onPress={() => handleStatusChange("IN_PROGRESS")}>
            <Text style={styles.actionBtnText}>Začít řešit</Text>
          </TouchableOpacity>
        </View>
      )}
      {req.status === "IN_PROGRESS" && (
        <View style={styles.actions}>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: "#10B981" }]} onPress={() => handleStatusChange("RESOLVED")}>
            <Text style={styles.actionBtnText}>Vyřešeno</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  content: { paddingBottom: 40 },
  loading: { marginTop: 100, textAlign: "center", color: "#9ca3af" },
  backText: { fontSize: 16, color: colors.primary, fontWeight: "500", paddingHorizontal: 24, paddingTop: 60 },
  titleSection: { flexDirection: "row", paddingHorizontal: 24, paddingTop: 20 },
  priorityBar: { width: 4, borderRadius: 2, marginRight: 12 },
  titleContent: { flex: 1 },
  title: { fontSize: 20, fontWeight: "700" },
  badgeRow: { flexDirection: "row", gap: 8, marginTop: 8 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, backgroundColor: "#F3F4F6", borderRadius: 6 },
  statusBadgeText: { fontSize: 11, fontWeight: "600", color: "#374151" },
  priorityBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  priorityBadgeText: { fontSize: 11, fontWeight: "600" },
  slaBadge: { paddingHorizontal: 8, paddingVertical: 3, backgroundColor: "#FEF2F2", borderRadius: 6 },
  slaText: { fontSize: 9, fontWeight: "700", color: "#EF4444" },
  section: { paddingHorizontal: 24, paddingTop: 24 },
  sectionTitle: { fontSize: 13, fontWeight: "600", color: "#9ca3af", textTransform: "uppercase", marginBottom: 12 },
  metaGrid: { gap: 10 },
  metaItem: { flexDirection: "row", justifyContent: "space-between" },
  metaLabel: { fontSize: 13, color: "#6b7280" },
  metaValue: { fontSize: 13, fontWeight: "500" },
  descriptionText: { fontSize: 14, color: "#374151", lineHeight: 20 },
  resolutionBox: { padding: 12, backgroundColor: "#F0FDF4", borderRadius: 8 },
  resolutionText: { fontSize: 14, color: "#166534" },
  stepItem: { flexDirection: "row", marginBottom: 12 },
  stepDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#D1D5DB", marginTop: 5, marginRight: 10 },
  stepContent: { flex: 1 },
  stepAction: { fontSize: 13, fontWeight: "500" },
  stepNote: { fontSize: 12, color: "#6b7280", marginTop: 2 },
  stepDate: { fontSize: 11, color: "#9ca3af", marginTop: 2 },
  commentItem: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#F3F4F6" },
  commentAuthor: { fontSize: 13, fontWeight: "600" },
  commentText: { fontSize: 14, color: "#374151", marginTop: 4 },
  commentDate: { fontSize: 11, color: "#9ca3af", marginTop: 4 },
  actions: { paddingHorizontal: 24, paddingTop: 32 },
  actionBtn: { paddingVertical: 14, borderRadius: 12, backgroundColor: colors.primary, alignItems: "center" },
  actionBtnText: { fontSize: 16, fontWeight: "600", color: "#fff" },
});

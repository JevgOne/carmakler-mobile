import { useState } from "react";
import { View, Text, TouchableOpacity, FlatList, StyleSheet, Alert } from "react-native";
import { router } from "expo-router";
import { useAdminBrokers, useActivateBroker } from "@/src/hooks/useAdmin";
import { AdminBrokerItem, OnboardingBrokerItem } from "@/src/api/admin";
import { colors } from "@/src/theme/colors";

const STATUS_LABELS: Record<string, string> = {
  active: "Aktivní", suspended: "Pozastavený", inactive: "Neaktivní", pending: "Čekající",
};
const STATUS_COLORS: Record<string, string> = {
  active: "#10B981", suspended: "#F59E0B", inactive: "#6B7280", pending: "#3B82F6",
};

export default function AdminBrokerList() {
  const { data, isLoading, refetch } = useAdminBrokers();
  const activateMutation = useActivateBroker();
  const [tab, setTab] = useState<"active" | "onboarding">("active");

  const handleActivate = (broker: OnboardingBrokerItem) => {
    Alert.alert("Aktivovat makléře", `Aktivovat ${broker.name}?`, [
      { text: "Zrušit", style: "cancel" },
      { text: "Aktivovat", onPress: () => activateMutation.mutate(broker.id) },
    ]);
  };

  const renderBroker = ({ item }: { item: AdminBrokerItem }) => (
    <TouchableOpacity style={styles.card} onPress={() => router.push(`/(admin)/brokers/${item.id}`)}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{item.name.split(" ").map(n => n[0]).join("")}</Text>
      </View>
      <View style={styles.cardContent}>
        <Text style={styles.cardName}>{item.name}</Text>
        <Text style={styles.cardEmail}>{item.email}</Text>
        <Text style={styles.cardRegion}>{item.region}</Text>
      </View>
      <View style={styles.cardRight}>
        <View style={[styles.statusDot, { backgroundColor: STATUS_COLORS[item.status] || "#9ca3af" }]} />
        <Text style={styles.statusLabel}>{STATUS_LABELS[item.status] || item.status}</Text>
        <Text style={styles.vehicleCount}>{item.vehicles} vozidel</Text>
      </View>
    </TouchableOpacity>
  );

  const renderOnboarding = ({ item }: { item: OnboardingBrokerItem }) => (
    <View style={styles.onboardingCard}>
      <View style={styles.onboardingHeader}>
        <Text style={styles.cardName}>{item.name}</Text>
        <View style={styles.stepBadge}>
          <Text style={styles.stepText}>{item.onboardingStep}</Text>
        </View>
      </View>
      <Text style={styles.cardEmail}>{item.email}</Text>
      <View style={styles.onboardingMeta}>
        <Text style={styles.metaItem}>Quiz: {item.quizScore ?? "—"}/{item.quizTotal}</Text>
        <Text style={styles.metaItem}>Dokumenty: {item.documentsUploaded ? "Ano" : "Ne"}</Text>
        <Text style={styles.metaItem}>Smlouva: {item.contractSigned ? "Ano" : "Ne"}</Text>
      </View>
      {item.onboardingStep === "PENDING" && (
        <TouchableOpacity style={styles.activateBtn} onPress={() => handleActivate(item)}>
          <Text style={styles.activateBtnText}>Aktivovat</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Makléři</Text>
        <Text style={styles.count}>{data?.brokers?.length ?? 0}</Text>
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity style={[styles.tab, tab === "active" && styles.tabActive]} onPress={() => setTab("active")}>
          <Text style={[styles.tabText, tab === "active" && styles.tabTextActive]}>Aktivní ({data?.brokers?.length ?? 0})</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, tab === "onboarding" && styles.tabActive]} onPress={() => setTab("onboarding")}>
          <Text style={[styles.tabText, tab === "onboarding" && styles.tabTextActive]}>Onboarding ({data?.onboardingBrokers?.length ?? 0})</Text>
        </TouchableOpacity>
      </View>

      {tab === "active" ? (
        <FlatList
          data={data?.brokers || []}
          keyExtractor={(item) => item.id}
          renderItem={renderBroker}
          refreshing={isLoading}
          onRefresh={refetch}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.empty}>{isLoading ? "Načítám..." : "Žádní makléři"}</Text>}
        />
      ) : (
        <FlatList
          data={data?.onboardingBrokers || []}
          keyExtractor={(item) => item.id}
          renderItem={renderOnboarding}
          refreshing={isLoading}
          onRefresh={refetch}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.empty}>{isLoading ? "Načítám..." : "Žádní makléři v onboardingu"}</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 24, paddingTop: 60 },
  title: { fontSize: 24, fontWeight: "700" },
  count: { fontSize: 16, color: "#9ca3af", fontWeight: "500" },
  tabs: { flexDirection: "row", gap: 8, paddingHorizontal: 24, paddingTop: 16 },
  tab: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 16, backgroundColor: "#f3f4f6" },
  tabActive: { backgroundColor: colors.primary },
  tabText: { fontSize: 13, color: "#6b7280" },
  tabTextActive: { color: "#fff", fontWeight: "500" },
  list: { paddingHorizontal: 24, paddingTop: 12, paddingBottom: 40 },
  card: { flexDirection: "row", paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#f3f4f6" },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: "#FFF7ED", justifyContent: "center", alignItems: "center" },
  avatarText: { fontSize: 14, fontWeight: "600", color: colors.primary },
  cardContent: { flex: 1, marginLeft: 12, justifyContent: "center" },
  cardName: { fontSize: 15, fontWeight: "600" },
  cardEmail: { fontSize: 12, color: "#6b7280", marginTop: 2 },
  cardRegion: { fontSize: 12, color: "#9ca3af", marginTop: 2 },
  cardRight: { alignItems: "flex-end", justifyContent: "center" },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusLabel: { fontSize: 10, color: "#6b7280", marginTop: 2 },
  vehicleCount: { fontSize: 11, color: "#9ca3af", marginTop: 4 },
  onboardingCard: { padding: 16, backgroundColor: "#F9FAFB", borderRadius: 12, marginBottom: 12 },
  onboardingHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  stepBadge: { paddingHorizontal: 8, paddingVertical: 2, backgroundColor: "#EFF6FF", borderRadius: 6 },
  stepText: { fontSize: 10, fontWeight: "600", color: "#3B82F6" },
  onboardingMeta: { flexDirection: "row", gap: 12, marginTop: 8 },
  metaItem: { fontSize: 11, color: "#6b7280" },
  activateBtn: { marginTop: 12, paddingVertical: 10, borderRadius: 8, backgroundColor: "#10B981", alignItems: "center" },
  activateBtnText: { fontSize: 14, fontWeight: "600", color: "#fff" },
  empty: { textAlign: "center", color: "#9ca3af", marginTop: 60, fontSize: 14 },
});

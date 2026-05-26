import { View, Text, ScrollView, TouchableOpacity, RefreshControl, StyleSheet } from "react-native";
import { router } from "expo-router";
import { useState } from "react";
import { useAuthStore } from "@/src/stores/auth";
import { usePartnerDashboard } from "@/src/hooks/usePartner";
import { LEAD_STATUS_LABELS, LEAD_STATUS_COLORS } from "@/src/api/partner";
import { colors } from "@/src/theme/colors";

export default function PartnerDashboard() {
  const user = useAuthStore((s) => s.user);
  const { data, isLoading, refetch } = usePartnerDashboard();
  const [refreshing, setRefreshing] = useState(false);

  const isBazar = user?.role === "PARTNER_BAZAR";

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      <View style={styles.header}>
        <Text style={styles.greeting}>Ahoj, {user?.firstName}!</Text>
        <View style={[styles.typeBadge, { backgroundColor: isBazar ? "#DBEAFE" : "#FEF3C7" }]}>
          <Text style={[styles.typeText, { color: isBazar ? "#2563EB" : "#D97706" }]}>
            {isBazar ? "Autobazar" : "Vrakoviště"}
          </Text>
        </View>
      </View>

      {/* Stats Grid */}
      {data && (
        <View style={styles.statsGrid}>
          {data.type === "AUTOBAZAR" ? (
            <>
              <StatCard label="Celkem vozidel" value={data.stats.totalVehicles} />
              <StatCard label="Aktivní inzeráty" value={data.stats.activeVehicles} color={colors.success} />
              <StatCard label="Leady měsíc" value={data.stats.leadsThisMonth} color={colors.info} />
              <StatCard label="Prodáno" value={data.stats.soldVehicles} color={colors.primary} />
            </>
          ) : (
            <>
              <StatCard label="Celkem dílů" value={data.stats.totalParts} />
              <StatCard label="Aktivní díly" value={data.stats.activeParts} color={colors.success} />
              <StatCard label="Objednávky měsíc" value={data.stats.ordersThisMonth} color={colors.info} />
              <StatCard label="—" value="—" />
            </>
          )}
        </View>
      )}

      {isLoading && (
        <View style={styles.statsGrid}>
          {[1, 2, 3, 4].map((i) => <StatCard key={i} label="—" value="..." />)}
        </View>
      )}

      {/* CTA */}
      <View style={styles.section}>
        <TouchableOpacity
          style={styles.ctaButton}
          onPress={() => router.push("/(partner)/inventory")}
        >
          <Text style={styles.ctaText}>
            {isBazar ? "+ Přidat vozidlo" : "+ Přidat díl"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Recent Leads (BAZAR only) */}
      {data?.type === "AUTOBAZAR" && data.recentLeads.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Poslední leady</Text>
            <TouchableOpacity onPress={() => router.push("/(partner)/leads")}>
              <Text style={styles.seeAll}>Zobrazit vše</Text>
            </TouchableOpacity>
          </View>
          {data.recentLeads.slice(0, 5).map((lead) => {
            const sc = LEAD_STATUS_COLORS[lead.status] ?? LEAD_STATUS_COLORS.NOVY;
            return (
              <View key={lead.id} style={styles.leadCard}>
                <View style={styles.leadCardTop}>
                  <Text style={styles.leadName}>{lead.name}</Text>
                  <View style={[styles.statusBadge, { backgroundColor: sc.bg }]}>
                    <Text style={[styles.statusText, { color: sc.text }]}>
                      {LEAD_STATUS_LABELS[lead.status] || lead.status}
                    </Text>
                  </View>
                </View>
                {lead.vehicle && (
                  <Text style={styles.leadVehicle}>{lead.vehicle.brand} {lead.vehicle.model}</Text>
                )}
                <Text style={styles.leadDate}>{new Date(lead.createdAt).toLocaleDateString("cs-CZ")}</Text>
              </View>
            );
          })}
        </View>
      )}

      {/* Quick Links */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Rychlé odkazy</Text>
        <View style={styles.quickLinks}>
          <TouchableOpacity style={styles.quickLink} onPress={() => router.push("/(partner)/inventory")}>
            <Text style={styles.quickLinkText}>{isBazar ? "Moje vozidla" : "Moje díly"}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickLink} onPress={() => router.push("/(partner)/leads")}>
            <Text style={styles.quickLinkText}>{isBazar ? "Všechny leady" : "Objednávky"}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

function StatCard({ label, value, color }: { label: string; value: number | string; color?: string }) {
  return (
    <View style={styles.statCard}>
      <Text style={[styles.statValue, color ? { color } : undefined]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { paddingTop: 60, paddingHorizontal: 24, paddingBottom: 16, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  greeting: { fontSize: 28, fontWeight: "700", color: colors.text },
  typeBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  typeText: { fontSize: 12, fontWeight: "700" },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 16, gap: 12 },
  statCard: {
    width: "47%", backgroundColor: colors.surface, borderRadius: 12,
    padding: 16, borderWidth: 1, borderColor: colors.border,
  },
  statValue: { fontSize: 22, fontWeight: "700", color: colors.text },
  statLabel: { fontSize: 12, color: colors.textSecondary, marginTop: 4 },
  section: { paddingHorizontal: 24, marginTop: 24 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: "700", color: colors.text, marginBottom: 12 },
  seeAll: { fontSize: 14, color: colors.primary, fontWeight: "600" },
  ctaButton: { backgroundColor: colors.primary, paddingVertical: 16, borderRadius: 12, alignItems: "center" },
  ctaText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  leadCard: {
    backgroundColor: colors.surface, borderRadius: 12, padding: 14,
    marginBottom: 8, borderWidth: 1, borderColor: colors.border,
  },
  leadCardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 },
  leadName: { fontSize: 15, fontWeight: "600", color: colors.text },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  statusText: { fontSize: 11, fontWeight: "600" },
  leadVehicle: { fontSize: 13, color: colors.textSecondary },
  leadDate: { fontSize: 12, color: colors.textMuted, marginTop: 4 },
  quickLinks: { flexDirection: "row", gap: 12 },
  quickLink: {
    flex: 1, backgroundColor: colors.surface, borderRadius: 12, padding: 16,
    alignItems: "center", borderWidth: 1, borderColor: colors.border,
  },
  quickLinkText: { fontSize: 14, fontWeight: "600", color: colors.primary },
});

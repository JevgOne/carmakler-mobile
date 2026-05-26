import { View, Text, ScrollView, TouchableOpacity, RefreshControl, StyleSheet } from "react-native";
import { router } from "expo-router";
import { useState } from "react";
import { useAuthStore } from "@/src/stores/auth";
import { useMarketplaceStats, useOpportunities, useInvestments, useNegotiations } from "@/src/hooks/useMarketplace";
import { STATUS_LABELS, STATUS_COLORS, NEGOTIATION_STATUS_LABELS, type DealerStats, type InvestorStats } from "@/src/api/marketplace";
import { colors } from "@/src/theme/colors";

export default function MarketplaceDashboard() {
  const user = useAuthStore((s) => s.user);
  const isDealer = user?.role === "VERIFIED_DEALER";

  if (isDealer) return <DealerDashboard />;
  return <InvestorDashboard />;
}

// ── Dealer Dashboard ───────────────────────────────────────────────

function DealerDashboard() {
  const user = useAuthStore((s) => s.user);
  const { data: statsData, refetch: refetchStats } = useMarketplaceStats();
  const { data: dealsData, refetch: refetchDeals } = useOpportunities({ dealerId: user?.id });
  const { data: negData, refetch: refetchNeg } = useNegotiations();
  const [refreshing, setRefreshing] = useState(false);

  const stats = statsData?.stats as DealerStats | undefined;
  const deals = dealsData?.opportunities ?? [];
  const activeDeals = deals.filter((d) =>
    ["FUNDING", "FUNDED", "IN_REPAIR", "FOR_SALE"].includes(d.status)
  );
  const pendingNegotiations = (negData?.negotiations ?? []).filter((n) => n.status === "PENDING");

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchStats(), refetchDeals(), refetchNeg()]);
    setRefreshing(false);
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      <View style={styles.header}>
        <Text style={styles.greeting}>Dealer Panel</Text>
        <Text style={styles.subtitle}>{user?.firstName} {user?.lastName}</Text>
      </View>

      {stats && (
        <View style={styles.statsGrid}>
          <StatCard label="Celkem flipů" value={stats.totalOpportunities} />
          <StatCard label="Aktivní" value={stats.activeOpportunities} color={colors.success} />
          <StatCard label="Dokončeno" value={stats.completedDeals} color={colors.info} />
          <StatCard label="Výdělek" value={`${(stats.totalEarnings / 100).toLocaleString("cs-CZ")} Kč`} color={colors.primary} />
        </View>
      )}

      <View style={styles.section}>
        <TouchableOpacity style={styles.ctaButton} onPress={() => router.push("/(marketplace)/deals/new")}>
          <Text style={styles.ctaText}>+ Nová příležitost</Text>
        </TouchableOpacity>
      </View>

      {activeDeals.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Aktivní dealy</Text>
            <TouchableOpacity onPress={() => router.push("/(marketplace)/deals")}>
              <Text style={styles.seeAll}>Zobrazit vše</Text>
            </TouchableOpacity>
          </View>
          {activeDeals.slice(0, 5).map((deal) => {
            const sc = STATUS_COLORS[deal.status] ?? STATUS_COLORS.FUNDING;
            const fundingPct = deal.totalNeeded > 0 ? Math.round((deal.confirmedFunding / deal.totalNeeded) * 100) : 0;
            return (
              <TouchableOpacity key={deal.id} style={styles.dealCard} onPress={() => router.push(`/(marketplace)/deals/${deal.id}`)}>
                <View style={styles.dealCardTop}>
                  <Text style={styles.dealTitle}>{deal.brand} {deal.model} ({deal.year})</Text>
                  <View style={[styles.statusBadge, { backgroundColor: sc.bg }]}>
                    <Text style={[styles.statusText, { color: sc.text }]}>{STATUS_LABELS[deal.status]}</Text>
                  </View>
                </View>
                {deal.status === "FUNDING" && (
                  <View style={styles.fundingRow}>
                    <View style={styles.fundingBarBg}>
                      <View style={[styles.fundingBarFill, { width: `${Math.min(100, fundingPct)}%` }]} />
                    </View>
                    <Text style={styles.fundingPct}>{fundingPct}%</Text>
                  </View>
                )}
                <Text style={styles.dealDate}>{new Date(deal.createdAt).toLocaleDateString("cs-CZ")}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {pendingNegotiations.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Čekající vyjednávání</Text>
          {pendingNegotiations.slice(0, 5).map((neg) => (
            <TouchableOpacity key={neg.id} style={styles.negCard} onPress={() => {
              if (neg.opportunityId) router.push(`/(marketplace)/deals/${neg.opportunityId}`);
            }}>
              <Text style={styles.negName}>{neg.toUser.firstName} {neg.toUser.lastName}</Text>
              <Text style={styles.negTerms}>Dealer: {neg.dealerSharePct}% · Investor: {neg.investorSharePct}%</Text>
              <Text style={styles.negRound}>Kolo {neg.round}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

// ── Investor Dashboard ─────────────────────────────────────────────

function InvestorDashboard() {
  const user = useAuthStore((s) => s.user);
  const { data: statsData, refetch: refetchStats } = useMarketplaceStats();
  const { data: investData, refetch: refetchInvest } = useInvestments();
  const { data: fundingData, refetch: refetchFunding } = useOpportunities({ status: "FUNDING" });
  const [refreshing, setRefreshing] = useState(false);

  const stats = statsData?.stats as InvestorStats | undefined;
  const investments = investData?.investments ?? [];
  const activeInvestments = investments.filter((inv) =>
    inv.opportunity && ["FUNDING", "FUNDED", "IN_REPAIR", "FOR_SALE"].includes(inv.opportunity.status)
  );
  const fundingOpportunities = fundingData?.opportunities ?? [];

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchStats(), refetchInvest(), refetchFunding()]);
    setRefreshing(false);
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      <View style={styles.header}>
        <Text style={styles.greeting}>Portfolio</Text>
        <Text style={styles.subtitle}>{user?.firstName} {user?.lastName}</Text>
      </View>

      {stats && (
        <View style={styles.statsGrid}>
          <StatCard label="Investováno" value={`${(stats.totalInvested / 100).toLocaleString("cs-CZ")} Kč`} />
          <StatCard label="Aktivní" value={stats.totalInvestments - stats.completedPayouts} color={colors.info} />
          <StatCard label="Výnosy" value={`${(stats.totalReturns / 100).toLocaleString("cs-CZ")} Kč`} color={colors.success} />
          <StatCard label="Průměrné ROI" value={`${stats.averageROI}%`} color={colors.primary} />
        </View>
      )}

      {activeInvestments.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Aktivní investice</Text>
          {activeInvestments.slice(0, 5).map((inv) => {
            const opp = inv.opportunity!;
            const sc = STATUS_COLORS[opp.status] ?? STATUS_COLORS.FUNDING;
            const roi = opp.estimatedSalePrice && opp.purchasePrice
              ? Math.round(((opp.estimatedSalePrice - opp.purchasePrice - opp.repairCost) / (opp.purchasePrice + opp.repairCost)) * 100)
              : 0;
            return (
              <TouchableOpacity key={inv.id} style={styles.dealCard} onPress={() => router.push(`/(marketplace)/deals/${opp.id}`)}>
                <View style={styles.dealCardTop}>
                  <Text style={styles.dealTitle}>{opp.brand} {opp.model} ({opp.year})</Text>
                  <View style={[styles.statusBadge, { backgroundColor: sc.bg }]}>
                    <Text style={[styles.statusText, { color: sc.text }]}>{STATUS_LABELS[opp.status]}</Text>
                  </View>
                </View>
                <View style={styles.investRow}>
                  <Text style={styles.investAmount}>{(inv.amount / 100).toLocaleString("cs-CZ")} Kč</Text>
                  <Text style={styles.investRoi}>ROI ~{roi}%</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {fundingOpportunities.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Dostupné příležitosti</Text>
            <TouchableOpacity onPress={() => router.push("/(marketplace)/deals")}>
              <Text style={styles.seeAll}>Zobrazit vše</Text>
            </TouchableOpacity>
          </View>
          {fundingOpportunities.slice(0, 3).map((deal) => {
            const fundingPct = deal.totalNeeded > 0 ? Math.round((deal.confirmedFunding / deal.totalNeeded) * 100) : 0;
            const roi = Math.round(((deal.estimatedSalePrice - deal.purchasePrice - deal.repairCost) / (deal.purchasePrice + deal.repairCost)) * 100);
            return (
              <TouchableOpacity key={deal.id} style={styles.dealCard} onPress={() => router.push(`/(marketplace)/deals/${deal.id}`)}>
                <Text style={styles.dealTitle}>{deal.brand} {deal.model} ({deal.year})</Text>
                <View style={styles.fundingRow}>
                  <View style={styles.fundingBarBg}>
                    <View style={[styles.fundingBarFill, { width: `${Math.min(100, fundingPct)}%` }]} />
                  </View>
                  <Text style={styles.fundingPct}>{fundingPct}%</Text>
                </View>
                <View style={styles.investRow}>
                  <Text style={styles.investAmount}>{(deal.totalNeeded / 100).toLocaleString("cs-CZ")} Kč potřeba</Text>
                  <Text style={styles.investRoi}>ROI ~{roi}%</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

// ── Shared StatCard ────────────────────────────────────────────────

function StatCard({ label, value, color }: { label: string; value: number | string; color?: string }) {
  return (
    <View style={styles.statCard}>
      <Text style={[styles.statValue, color ? { color } : undefined]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

// ── Styles ─────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { paddingTop: 60, paddingHorizontal: 24, paddingBottom: 16 },
  greeting: { fontSize: 28, fontWeight: "700", color: colors.text },
  subtitle: { fontSize: 15, color: colors.textSecondary, marginTop: 4 },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 16, gap: 12 },
  statCard: {
    width: "47%", backgroundColor: colors.surface, borderRadius: 12,
    padding: 16, borderWidth: 1, borderColor: colors.border,
  },
  statValue: { fontSize: 20, fontWeight: "700", color: colors.text },
  statLabel: { fontSize: 12, color: colors.textSecondary, marginTop: 4 },
  section: { paddingHorizontal: 24, marginTop: 24 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: "700", color: colors.text, marginBottom: 12 },
  seeAll: { fontSize: 14, color: colors.primary, fontWeight: "600" },
  ctaButton: { backgroundColor: colors.primary, paddingVertical: 16, borderRadius: 12, alignItems: "center" },
  ctaText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  dealCard: {
    backgroundColor: colors.surface, borderRadius: 12, padding: 14,
    marginBottom: 8, borderWidth: 1, borderColor: colors.border,
  },
  dealCardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  dealTitle: { fontSize: 15, fontWeight: "600", color: colors.text, flex: 1, marginRight: 8 },
  dealDate: { fontSize: 12, color: colors.textMuted, marginTop: 4 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  statusText: { fontSize: 11, fontWeight: "600" },
  fundingRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4 },
  fundingBarBg: { flex: 1, height: 6, backgroundColor: colors.border, borderRadius: 3 },
  fundingBarFill: { height: 6, backgroundColor: colors.primary, borderRadius: 3 },
  fundingPct: { fontSize: 12, fontWeight: "600", color: colors.primary, width: 36, textAlign: "right" },
  investRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 6 },
  investAmount: { fontSize: 14, fontWeight: "600", color: colors.text },
  investRoi: { fontSize: 14, fontWeight: "700", color: colors.success },
  negCard: {
    backgroundColor: colors.surface, borderRadius: 12, padding: 14,
    marginBottom: 8, borderWidth: 1, borderColor: colors.border,
  },
  negName: { fontSize: 15, fontWeight: "600", color: colors.text },
  negTerms: { fontSize: 13, color: colors.textSecondary, marginTop: 4 },
  negRound: { fontSize: 12, color: colors.textMuted, marginTop: 4 },
});

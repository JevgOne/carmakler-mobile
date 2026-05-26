import {
  View, Text, ScrollView, TouchableOpacity, TextInput, Modal,
  Alert, Image, RefreshControl, StyleSheet, Linking,
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { useState } from "react";
import { useAuthStore } from "@/src/stores/auth";
import {
  useOpportunity, useMilestones, useNegotiations,
  useCreateInvestment, useCreateNegotiation, useRespondNegotiation, useAddMilestone,
} from "@/src/hooks/useMarketplace";
import {
  STATUS_LABELS, STATUS_COLORS, NEGOTIATION_STATUS_LABELS,
  type Milestone, type Negotiation, type Investment, type OpportunityStatus,
} from "@/src/api/marketplace";
import { colors } from "@/src/theme/colors";

const TIMELINE_STEPS: OpportunityStatus[] = [
  "PENDING_APPROVAL", "FUNDING", "FUNDED", "IN_REPAIR", "FOR_SALE", "SOLD", "PAYOUT_PENDING", "COMPLETED",
];

export default function DealDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const user = useAuthStore((s) => s.user);
  const isDealer = user?.role === "VERIFIED_DEALER";
  const isInvestor = user?.role === "INVESTOR";

  const { data, isLoading, refetch } = useOpportunity(id);
  const { data: milestonesData } = useMilestones(id);
  const { data: negData } = useNegotiations(id);
  const [refreshing, setRefreshing] = useState(false);

  // Modals
  const [investModalVisible, setInvestModalVisible] = useState(false);
  const [milestoneModalVisible, setMilestoneModalVisible] = useState(false);
  const [negResponseModalVisible, setNegResponseModalVisible] = useState(false);
  const [negCreateModalVisible, setNegCreateModalVisible] = useState(false);
  const [selectedNegotiation, setSelectedNegotiation] = useState<Negotiation | null>(null);

  const opp = data?.opportunity;
  const milestones = milestonesData?.milestones ?? [];
  const negotiations = negData?.negotiations ?? [];
  const pendingNegotiations = negotiations.filter((n) => n.status === "PENDING" && n.toUserId === user?.id);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  if (!opp && !isLoading) {
    return (
      <View style={styles.container}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backText}>Zpět</Text>
        </TouchableOpacity>
        <View style={styles.empty}><Text style={styles.emptyText}>Příležitost nenalezena</Text></View>
      </View>
    );
  }

  if (!opp) return <View style={styles.container}><Text style={styles.loading}>Načítám...</Text></View>;

  const photos: string[] = opp.photos ? JSON.parse(opp.photos) : [];
  const repairPhotos: string[] = opp.repairPhotos ? JSON.parse(opp.repairPhotos) : [];
  const sc = STATUS_COLORS[opp.status] ?? STATUS_COLORS.FUNDING;
  const totalNeeded = opp.purchasePrice + opp.repairCost;
  const fundingPct = totalNeeded > 0 ? Math.round((opp.confirmedFunding / totalNeeded) * 100) : 0;
  const expectedProfit = opp.estimatedSalePrice - opp.purchasePrice - opp.repairCost;
  const actualProfit = opp.actualSalePrice ? opp.actualSalePrice - opp.purchasePrice - opp.repairCost : null;
  const roi = totalNeeded > 0 ? Math.round((expectedProfit / totalNeeded) * 100) : 0;

  const currentStepIdx = TIMELINE_STEPS.indexOf(opp.status as OpportunityStatus);

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <ScrollView
        style={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backText}>Zpět</Text>
        </TouchableOpacity>

        {/* Photo Gallery */}
        {photos.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.gallery}>
            {photos.map((url, i) => (
              <Image key={i} source={{ uri: url }} style={styles.galleryImage} />
            ))}
          </ScrollView>
        )}

        {/* Vehicle Header */}
        <View style={styles.headerSection}>
          <Text style={styles.vehicleTitle}>{opp.brand} {opp.model} ({opp.year})</Text>
          <View style={styles.specRow}>
            <Text style={styles.specText}>{opp.mileage.toLocaleString("cs-CZ")} km</Text>
            {opp.vin && <Text style={styles.specText}>VIN: {opp.vin}</Text>}
            <Text style={styles.specText}>{opp.condition}</Text>
          </View>
          <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
            <View style={[styles.statusBadge, { backgroundColor: sc.bg }]}>
              <Text style={[styles.statusText, { color: sc.text }]}>{STATUS_LABELS[opp.status]}</Text>
            </View>
            {opp.dealScore != null && (
              <View style={styles.scoreBadge}>
                <Text style={styles.scoreText}>Score: {opp.dealScore}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Financials */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Finance</Text>
          <FinRow label="Nákupní cena" value={opp.purchasePrice} />
          <FinRow label="Náklady na opravu" value={opp.repairCost} />
          <FinRow label="Odhadovaná prodejní cena" value={opp.estimatedSalePrice} />
          {opp.actualSalePrice && <FinRow label="Skutečná prodejní cena" value={opp.actualSalePrice} highlight />}
          <View style={styles.finDivider} />
          <FinRow label="Celkem potřeba" value={totalNeeded} bold />
          <FinRow label="Očekávaný zisk" value={expectedProfit} color={expectedProfit > 0 ? colors.success : colors.error} />
          {actualProfit != null && <FinRow label="Skutečný zisk" value={actualProfit} color={actualProfit > 0 ? colors.success : colors.error} bold />}
          <Text style={styles.roiLine}>Očekávané ROI: <Text style={{ color: colors.success, fontWeight: "700" }}>{roi}%</Text></Text>
          <Text style={styles.feeNote}>CarMakléř provize: {opp.carmaklerFeePct}%</Text>
        </View>

        {/* Funding */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Financování</Text>
          <View style={styles.fundingRow}>
            <View style={styles.fundingBarBg}>
              <View style={[styles.fundingBarFill, { width: `${Math.min(100, fundingPct)}%` }]} />
            </View>
            <Text style={styles.fundingPct}>{fundingPct}%</Text>
          </View>
          <Text style={styles.fundingDetail}>
            {(opp.confirmedFunding / 100).toLocaleString("cs-CZ")} / {(totalNeeded / 100).toLocaleString("cs-CZ")} Kč
          </Text>

          {opp.investments.length > 0 && (
            <View style={{ marginTop: 12 }}>
              {opp.investments.map((inv: Investment) => (
                <View key={inv.id} style={styles.investorRow}>
                  <Text style={styles.investorName}>{inv.investor.firstName} {inv.investor.lastName}</Text>
                  <Text style={styles.investorAmount}>{(inv.amount / 100).toLocaleString("cs-CZ")} Kč</Text>
                  <Text style={[styles.investorStatus, { color: inv.paymentStatus === "CONFIRMED" ? colors.success : colors.warning }]}>
                    {inv.paymentStatus}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Dealer Info */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Realizátor</Text>
          <Text style={styles.dealerName}>{opp.dealer.firstName} {opp.dealer.lastName}</Text>
          {opp.dealer.companyName && <Text style={styles.dealerCompany}>{opp.dealer.companyName}</Text>}
        </View>

        {/* Timeline */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Průběh flipu</Text>
          {TIMELINE_STEPS.map((step, idx) => {
            const isCompleted = idx <= currentStepIdx;
            const isCurrent = idx === currentStepIdx;
            return (
              <View key={step} style={styles.timelineRow}>
                <View style={[styles.timelineDot, isCompleted && styles.timelineDotActive, isCurrent && styles.timelineDotCurrent]} />
                {idx < TIMELINE_STEPS.length - 1 && (
                  <View style={[styles.timelineLine, isCompleted && styles.timelineLineActive]} />
                )}
                <Text style={[styles.timelineLabel, isCompleted && styles.timelineLabelActive]}>
                  {STATUS_LABELS[step]}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Repair Progress */}
        {(opp.repairProgress > 0 || milestones.length > 0) && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Postup opravy — {milestonesData?.repairProgress ?? opp.repairProgress}%</Text>
            <View style={styles.fundingRow}>
              <View style={styles.fundingBarBg}>
                <View style={[styles.fundingBarFill, { width: `${Math.min(100, opp.repairProgress)}%`, backgroundColor: colors.info }]} />
              </View>
            </View>
            {milestones.map((m: Milestone, idx: number) => (
              <View key={idx} style={styles.milestoneRow}>
                <Text style={styles.milestoneLabel}>{m.label} — {m.progressPct}%</Text>
                {m.note && <Text style={styles.milestoneNote}>{m.note}</Text>}
                <Text style={styles.milestoneDate}>{new Date(m.date).toLocaleDateString("cs-CZ")}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Repair Description */}
        {opp.repairDescription && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Popis opravy</Text>
            <Text style={styles.descText}>{opp.repairDescription}</Text>
            {repairPhotos.length > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
                {repairPhotos.map((url, i) => (
                  <Image key={i} source={{ uri: url }} style={styles.thumbImage} />
                ))}
              </ScrollView>
            )}
          </View>
        )}

        {/* Negotiations */}
        {negotiations.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Vyjednávání</Text>
            {negotiations.map((neg: Negotiation) => {
              const isPending = neg.status === "PENDING" && neg.toUserId === user?.id;
              return (
                <View key={neg.id} style={styles.negCard}>
                  <View style={styles.negHeader}>
                    <Text style={styles.negFrom}>{neg.fromUser.firstName} {neg.fromUser.lastName}</Text>
                    <Text style={styles.negStatus}>{NEGOTIATION_STATUS_LABELS[neg.status]}</Text>
                  </View>
                  <Text style={styles.negTerms}>Dealer: {neg.dealerSharePct}% · Investor: {neg.investorSharePct}%</Text>
                  {neg.message && <Text style={styles.negMessage}>{neg.message}</Text>}
                  <Text style={styles.negMeta}>Kolo {neg.round} · {new Date(neg.createdAt).toLocaleDateString("cs-CZ")}</Text>
                  {isPending && (
                    <TouchableOpacity style={styles.negAction} onPress={() => {
                      setSelectedNegotiation(neg);
                      setNegResponseModalVisible(true);
                    }}>
                      <Text style={styles.negActionText}>Odpovědět</Text>
                    </TouchableOpacity>
                  )}
                </View>
              );
            })}
          </View>
        )}

        {/* Payout section */}
        {opp.status === "COMPLETED" && opp.actualSalePrice && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Vyúčtování</Text>
            <FinRow label="Prodejní cena" value={opp.actualSalePrice} bold />
            {opp.agreedDealerSharePct != null && (
              <Text style={styles.payoutSplit}>
                Dealer: {opp.agreedDealerSharePct}% · Investor: {opp.agreedInvestorSharePct}%
              </Text>
            )}
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom Bar */}
      <View style={styles.bottomBar}>
        {isInvestor && opp.status === "FUNDING" && (
          <TouchableOpacity style={styles.investBtn} onPress={() => setInvestModalVisible(true)}>
            <Text style={styles.investBtnText}>Investovat</Text>
          </TouchableOpacity>
        )}
        {isDealer && opp.dealerId === user?.id && ["IN_REPAIR", "FUNDED"].includes(opp.status) && (
          <TouchableOpacity style={styles.milestoneBtn} onPress={() => setMilestoneModalVisible(true)}>
            <Text style={styles.milestoneBtnText}>Přidat milník</Text>
          </TouchableOpacity>
        )}
        {isDealer && opp.dealerId === user?.id && ["FUNDING", "FUNDED"].includes(opp.status) && (
          <TouchableOpacity style={styles.negBtn} onPress={() => setNegCreateModalVisible(true)}>
            <Text style={styles.negBtnText}>Zahájit vyjednávání</Text>
          </TouchableOpacity>
        )}
        {pendingNegotiations.length > 0 && (
          <TouchableOpacity style={styles.negBtn} onPress={() => {
            setSelectedNegotiation(pendingNegotiations[0]);
            setNegResponseModalVisible(true);
          }}>
            <Text style={styles.negBtnText}>Odpovědět na nabídku</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Invest Modal */}
      <InvestModal
        visible={investModalVisible}
        onClose={() => setInvestModalVisible(false)}
        opportunity={opp}
        onSuccess={() => { setInvestModalVisible(false); refetch(); }}
      />

      {/* Milestone Modal */}
      <MilestoneModal
        visible={milestoneModalVisible}
        onClose={() => setMilestoneModalVisible(false)}
        opportunityId={id}
        onSuccess={() => { setMilestoneModalVisible(false); refetch(); }}
      />

      {/* Negotiation Response Modal */}
      {selectedNegotiation && (
        <NegotiationResponseModal
          visible={negResponseModalVisible}
          onClose={() => { setNegResponseModalVisible(false); setSelectedNegotiation(null); }}
          negotiation={selectedNegotiation}
          onSuccess={() => { setNegResponseModalVisible(false); setSelectedNegotiation(null); refetch(); }}
        />
      )}

      {/* Create Negotiation Modal */}
      <CreateNegotiationModal
        visible={negCreateModalVisible}
        onClose={() => setNegCreateModalVisible(false)}
        opportunityId={id}
        onSuccess={() => { setNegCreateModalVisible(false); refetch(); }}
      />
    </View>
  );
}

// ── Sub-components ─────────────────────────────────────────────────

function FinRow({ label, value, bold, highlight, color }: {
  label: string; value: number; bold?: boolean; highlight?: boolean; color?: string;
}) {
  return (
    <View style={styles.finRow}>
      <Text style={[styles.finLabel, bold && { fontWeight: "700" }]}>{label}</Text>
      <Text style={[styles.finValue, bold && { fontWeight: "700" }, highlight && { color: colors.primary }, color ? { color } : undefined]}>
        {(value / 100).toLocaleString("cs-CZ")} Kč
      </Text>
    </View>
  );
}

// ── Invest Modal ───────────────────────────────────────────────────

function InvestModal({ visible, onClose, opportunity, onSuccess }: {
  visible: boolean; onClose: () => void; opportunity: { id: string; totalNeeded: number; confirmedFunding: number; brand: string; model: string };
  onSuccess: () => void;
}) {
  const [amount, setAmount] = useState("");
  const [agreed, setAgreed] = useState(false);
  const createInvestment = useCreateInvestment();

  const remaining = (opportunity.totalNeeded - opportunity.confirmedFunding) / 100;
  const numAmount = Number(amount) || 0;
  const shareEstimate = opportunity.totalNeeded > 0
    ? Math.round((numAmount * 100 / (opportunity.totalNeeded / 100)) * 10) / 10
    : 0;

  const handleSubmit = () => {
    if (numAmount < 10000) return Alert.alert("Chyba", "Minimální investice je 10 000 Kč");
    if (numAmount > remaining) return Alert.alert("Chyba", `Maximální investice je ${remaining.toLocaleString("cs-CZ")} Kč`);
    if (!agreed) return Alert.alert("Chyba", "Musíte souhlasit s podmínkami");

    createInvestment.mutate(
      { opportunityId: opportunity.id, amount: numAmount * 100 },
      { onSuccess, onError: () => Alert.alert("Chyba", "Nepodařilo se investovat") },
    );
  };

  const quickAmounts = [10000, 50000, 100000];

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Investovat do {opportunity.brand} {opportunity.model}</Text>
          <Text style={styles.modalSub}>Zbývá: {remaining.toLocaleString("cs-CZ")} Kč</Text>

          <TextInput
            style={styles.amountInput}
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            placeholder="Částka (min. 10 000 Kč)"
          />

          <View style={styles.quickRow}>
            {quickAmounts.map((a) => (
              <TouchableOpacity key={a} style={styles.quickBtn} onPress={() => setAmount(String(a))}>
                <Text style={styles.quickBtnText}>{(a / 1000)}K</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.quickBtn} onPress={() => setAmount(String(Math.floor(remaining)))}>
              <Text style={styles.quickBtnText}>Vše</Text>
            </TouchableOpacity>
          </View>

          {numAmount > 0 && <Text style={styles.shareEstimate}>Váš podíl: ~{shareEstimate}%</Text>}

          <TouchableOpacity style={styles.checkboxRow} onPress={() => setAgreed(!agreed)}>
            <View style={[styles.checkbox, agreed && styles.checkboxChecked]} />
            <Text style={styles.checkboxLabel}>Souhlasím s podmínkami investice</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.submitBtn, (!agreed || numAmount < 10000 || createInvestment.isPending) && { opacity: 0.5 }]}
            onPress={handleSubmit}
            disabled={!agreed || numAmount < 10000 || createInvestment.isPending}
          >
            <Text style={styles.submitBtnText}>
              {createInvestment.isPending ? "Odesílám..." : `Investovat ${numAmount > 0 ? numAmount.toLocaleString("cs-CZ") : ""} Kč`}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={onClose} style={styles.cancelBtn}>
            <Text style={styles.cancelBtnText}>Zrušit</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

// ── Milestone Modal ────────────────────────────────────────────────

function MilestoneModal({ visible, onClose, opportunityId, onSuccess }: {
  visible: boolean; onClose: () => void; opportunityId: string; onSuccess: () => void;
}) {
  const [label, setLabel] = useState("");
  const [progress, setProgress] = useState("");
  const [note, setNote] = useState("");
  const addMilestone = useAddMilestone(opportunityId);

  const handleSubmit = () => {
    if (!label) return Alert.alert("Chyba", "Zadejte název milníku");
    const pct = Number(progress) || 0;
    if (pct < 0 || pct > 100) return Alert.alert("Chyba", "Progres musí být 0-100%");

    addMilestone.mutate(
      { label, progressPct: pct, note: note || undefined },
      {
        onSuccess: () => { setLabel(""); setProgress(""); setNote(""); onSuccess(); },
        onError: () => Alert.alert("Chyba", "Nepodařilo se přidat milník"),
      },
    );
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Přidat milník opravy</Text>

          <TextInput style={styles.modalInput} value={label} onChangeText={setLabel} placeholder="Název milníku" />
          <TextInput style={styles.modalInput} value={progress} onChangeText={setProgress} placeholder="Progres (%)" keyboardType="numeric" />
          <TextInput style={[styles.modalInput, { height: 80, textAlignVertical: "top" }]} value={note} onChangeText={setNote} placeholder="Poznámka (volitelné)" multiline />

          <TouchableOpacity
            style={[styles.submitBtn, (!label || addMilestone.isPending) && { opacity: 0.5 }]}
            onPress={handleSubmit}
            disabled={!label || addMilestone.isPending}
          >
            <Text style={styles.submitBtnText}>{addMilestone.isPending ? "Ukládám..." : "Přidat milník"}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={onClose} style={styles.cancelBtn}>
            <Text style={styles.cancelBtnText}>Zrušit</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

// ── Negotiation Response Modal ─────────────────────────────────────

function NegotiationResponseModal({ visible, onClose, negotiation, onSuccess }: {
  visible: boolean; onClose: () => void; negotiation: Negotiation; onSuccess: () => void;
}) {
  const [counterPct, setCounterPct] = useState(String(negotiation.investorSharePct));
  const [message, setMessage] = useState("");
  const [showCounter, setShowCounter] = useState(false);
  const respond = useRespondNegotiation(negotiation.id);

  const handleAction = (action: "ACCEPT" | "REJECT" | "COUNTER") => {
    const data: { action: "ACCEPT" | "REJECT" | "COUNTER"; dealerSharePct?: number; message?: string } = { action };
    if (action === "COUNTER") {
      const investorPct = Number(counterPct) || 50;
      data.dealerSharePct = 100 - investorPct;
      data.message = message || undefined;
    }
    respond.mutate(data, {
      onSuccess,
      onError: () => Alert.alert("Chyba", "Nepodařilo se odpovědět"),
    });
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Nabídka od {negotiation.fromUser.firstName}</Text>
          <Text style={styles.modalSub}>
            Dealer: {negotiation.dealerSharePct}% · Investor: {negotiation.investorSharePct}%
          </Text>
          {negotiation.message && <Text style={styles.negModalMsg}>{negotiation.message}</Text>}

          <View style={styles.actionRow}>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: "#D1FAE5" }]} onPress={() => handleAction("ACCEPT")} disabled={respond.isPending}>
              <Text style={[styles.actionBtnText, { color: "#065F46" }]}>Přijmout</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: "#FEE2E2" }]} onPress={() => handleAction("REJECT")} disabled={respond.isPending}>
              <Text style={[styles.actionBtnText, { color: "#DC2626" }]}>Odmítnout</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={() => setShowCounter(!showCounter)} style={styles.counterToggle}>
            <Text style={styles.counterToggleText}>{showCounter ? "Skrýt protinabídku" : "Protinabídka"}</Text>
          </TouchableOpacity>

          {showCounter && (
            <View>
              <Text style={styles.counterLabel}>Váš podíl (%)</Text>
              <TextInput style={styles.modalInput} value={counterPct} onChangeText={setCounterPct} keyboardType="numeric" />
              <Text style={styles.counterPreview}>Dealer: {100 - (Number(counterPct) || 0)}% · Investor: {Number(counterPct) || 0}%</Text>
              <TextInput style={[styles.modalInput, { height: 60, textAlignVertical: "top" }]} value={message} onChangeText={setMessage} placeholder="Zpráva (volitelné)" multiline />
              <TouchableOpacity style={[styles.submitBtn, respond.isPending && { opacity: 0.5 }]} onPress={() => handleAction("COUNTER")} disabled={respond.isPending}>
                <Text style={styles.submitBtnText}>Odeslat protinabídku</Text>
              </TouchableOpacity>
            </View>
          )}

          <TouchableOpacity onPress={onClose} style={styles.cancelBtn}>
            <Text style={styles.cancelBtnText}>Zavřít</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

// ── Create Negotiation Modal ──────────────────────────────────────

function CreateNegotiationModal({ visible, onClose, opportunityId, onSuccess }: {
  visible: boolean; onClose: () => void; opportunityId: string; onSuccess: () => void;
}) {
  const [dealerPct, setDealerPct] = useState("60");
  const [message, setMessage] = useState("");
  const createNeg = useCreateNegotiation();

  const investorPct = 100 - (Number(dealerPct) || 0);

  const handleSubmit = () => {
    const pct = Number(dealerPct) || 0;
    if (pct < 1 || pct > 99) return Alert.alert("Chyba", "Podíl musí být 1-99%");

    createNeg.mutate(
      { opportunityId, dealerSharePct: pct, investorSharePct: investorPct, message: message || undefined },
      {
        onSuccess: () => { setDealerPct("60"); setMessage(""); onSuccess(); },
        onError: () => Alert.alert("Chyba", "Nepodařilo se vytvořit nabídku"),
      },
    );
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Navrhnout rozdělení zisku</Text>
          <Text style={styles.modalSub}>Zadejte váš navrhovaný podíl na zisku z flipu.</Text>

          <Text style={styles.counterLabel}>Váš podíl — dealer (%)</Text>
          <TextInput
            style={styles.amountInput}
            value={dealerPct}
            onChangeText={setDealerPct}
            keyboardType="numeric"
          />
          <Text style={styles.counterPreview}>
            Dealer: {Number(dealerPct) || 0}% · Investor: {investorPct}%
          </Text>

          <TextInput
            style={[styles.modalInput, { height: 60, textAlignVertical: "top" }]}
            value={message}
            onChangeText={setMessage}
            placeholder="Zpráva pro investory (volitelné)"
            multiline
          />

          <TouchableOpacity
            style={[styles.submitBtn, createNeg.isPending && { opacity: 0.5 }]}
            onPress={handleSubmit}
            disabled={createNeg.isPending}
          >
            <Text style={styles.submitBtnText}>
              {createNeg.isPending ? "Odesílám..." : "Odeslat nabídku"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={onClose} style={styles.cancelBtn}>
            <Text style={styles.cancelBtnText}>Zrušit</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

// ── Styles ─────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  loading: { textAlign: "center", marginTop: 100, color: colors.textSecondary },
  backBtn: { paddingTop: 56, paddingHorizontal: 24, paddingBottom: 8 },
  backText: { fontSize: 16, color: colors.primary, fontWeight: "600" },
  empty: { alignItems: "center", paddingVertical: 60 },
  emptyText: { fontSize: 16, color: colors.textSecondary },

  // Gallery
  gallery: { paddingLeft: 24, marginBottom: 16 },
  galleryImage: { width: 260, height: 180, borderRadius: 12, marginRight: 12 },
  thumbImage: { width: 80, height: 60, borderRadius: 8, marginRight: 8 },

  // Header
  headerSection: { paddingHorizontal: 24, marginBottom: 16 },
  vehicleTitle: { fontSize: 24, fontWeight: "700", color: colors.text },
  specRow: { flexDirection: "row", gap: 12, marginTop: 6, flexWrap: "wrap" },
  specText: { fontSize: 13, color: colors.textSecondary },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8 },
  statusText: { fontSize: 12, fontWeight: "600" },
  scoreBadge: { backgroundColor: "#EEF2FF", paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8 },
  scoreText: { fontSize: 12, fontWeight: "600", color: "#4F46E5" },

  // Card
  card: { marginHorizontal: 24, marginBottom: 16, backgroundColor: colors.surface, borderRadius: 12, padding: 16, borderWidth: 1, borderColor: colors.border },
  cardTitle: { fontSize: 16, fontWeight: "700", color: colors.text, marginBottom: 12 },

  // Financials
  finRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  finLabel: { fontSize: 14, color: colors.textSecondary },
  finValue: { fontSize: 14, color: colors.text },
  finDivider: { height: 1, backgroundColor: colors.border, marginVertical: 8 },
  roiLine: { fontSize: 14, marginTop: 8, color: colors.text },
  feeNote: { fontSize: 12, color: colors.textMuted, marginTop: 4 },

  // Funding
  fundingRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  fundingBarBg: { flex: 1, height: 8, backgroundColor: colors.border, borderRadius: 4 },
  fundingBarFill: { height: 8, backgroundColor: colors.primary, borderRadius: 4 },
  fundingPct: { fontSize: 13, fontWeight: "600", color: colors.primary, width: 40, textAlign: "right" },
  fundingDetail: { fontSize: 13, color: colors.textSecondary, marginTop: 8 },
  investorRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  investorName: { fontSize: 13, color: colors.text, flex: 1 },
  investorAmount: { fontSize: 13, fontWeight: "600", color: colors.text, marginHorizontal: 8 },
  investorStatus: { fontSize: 11, fontWeight: "600" },

  // Dealer
  dealerName: { fontSize: 16, fontWeight: "600", color: colors.text },
  dealerCompany: { fontSize: 14, color: colors.textSecondary, marginTop: 4 },

  // Timeline
  timelineRow: { flexDirection: "row", alignItems: "center", marginBottom: 2, minHeight: 32 },
  timelineDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.border, marginRight: 12 },
  timelineDotActive: { backgroundColor: colors.success },
  timelineDotCurrent: { backgroundColor: colors.primary, borderWidth: 2, borderColor: colors.primaryDark },
  timelineLine: { position: "absolute", left: 5, top: 12, width: 2, height: 20, backgroundColor: colors.border },
  timelineLineActive: { backgroundColor: colors.success },
  timelineLabel: { fontSize: 13, color: colors.textMuted },
  timelineLabelActive: { color: colors.text, fontWeight: "600" },

  // Milestones
  milestoneRow: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
  milestoneLabel: { fontSize: 14, fontWeight: "600", color: colors.text },
  milestoneNote: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  milestoneDate: { fontSize: 12, color: colors.textMuted, marginTop: 2 },

  // Description
  descText: { fontSize: 14, color: colors.text, lineHeight: 20 },

  // Negotiations
  negCard: { backgroundColor: "#fff", borderRadius: 10, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: colors.border },
  negHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  negFrom: { fontSize: 14, fontWeight: "600", color: colors.text },
  negStatus: { fontSize: 12, fontWeight: "600", color: colors.textSecondary },
  negTerms: { fontSize: 13, color: colors.text },
  negMessage: { fontSize: 13, color: colors.textSecondary, fontStyle: "italic", marginTop: 4 },
  negMeta: { fontSize: 11, color: colors.textMuted, marginTop: 4 },
  negAction: { marginTop: 8, backgroundColor: colors.primary, paddingVertical: 8, borderRadius: 8, alignItems: "center" },
  negActionText: { color: "#fff", fontSize: 14, fontWeight: "600" },

  // Payout
  payoutSplit: { fontSize: 14, color: colors.textSecondary, marginTop: 8 },

  // Bottom bar
  bottomBar: {
    position: "absolute", bottom: 0, left: 0, right: 0,
    flexDirection: "row", gap: 12, paddingHorizontal: 24, paddingVertical: 16,
    backgroundColor: "#fff", borderTopWidth: 1, borderTopColor: colors.border,
  },
  investBtn: { flex: 1, backgroundColor: colors.primary, paddingVertical: 14, borderRadius: 12, alignItems: "center" },
  investBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  milestoneBtn: { flex: 1, backgroundColor: colors.info, paddingVertical: 14, borderRadius: 12, alignItems: "center" },
  milestoneBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  negBtn: { flex: 1, backgroundColor: "#EEF2FF", paddingVertical: 14, borderRadius: 12, alignItems: "center" },
  negBtnText: { color: "#4F46E5", fontSize: 16, fontWeight: "700" },

  // Modal shared
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalContent: { backgroundColor: "#fff", borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, maxHeight: "80%" },
  modalTitle: { fontSize: 20, fontWeight: "700", color: colors.text, marginBottom: 4 },
  modalSub: { fontSize: 14, color: colors.textSecondary, marginBottom: 16 },
  modalInput: {
    borderWidth: 1, borderColor: colors.border, borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 15,
    color: colors.text, backgroundColor: colors.surface, marginBottom: 12,
  },
  amountInput: {
    borderWidth: 2, borderColor: colors.primary, borderRadius: 12,
    paddingHorizontal: 16, paddingVertical: 14, fontSize: 20,
    fontWeight: "700", color: colors.text, textAlign: "center", marginBottom: 12,
  },
  quickRow: { flexDirection: "row", gap: 8, marginBottom: 12 },
  quickBtn: { flex: 1, backgroundColor: colors.surface, paddingVertical: 10, borderRadius: 8, alignItems: "center", borderWidth: 1, borderColor: colors.border },
  quickBtnText: { fontSize: 14, fontWeight: "600", color: colors.primary },
  shareEstimate: { fontSize: 14, color: colors.textSecondary, textAlign: "center", marginBottom: 12 },
  checkboxRow: { flexDirection: "row", alignItems: "center", marginBottom: 16, gap: 10 },
  checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: colors.border },
  checkboxChecked: { backgroundColor: colors.primary, borderColor: colors.primary },
  checkboxLabel: { fontSize: 14, color: colors.text, flex: 1 },
  submitBtn: { backgroundColor: colors.primary, paddingVertical: 16, borderRadius: 12, alignItems: "center", marginBottom: 8 },
  submitBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  cancelBtn: { alignItems: "center", paddingVertical: 12 },
  cancelBtnText: { fontSize: 15, color: colors.textSecondary },

  // Negotiation response modal
  negModalMsg: { fontSize: 14, color: colors.text, fontStyle: "italic", marginBottom: 16, backgroundColor: colors.surface, padding: 12, borderRadius: 8 },
  actionRow: { flexDirection: "row", gap: 12, marginBottom: 16 },
  actionBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, alignItems: "center" },
  actionBtnText: { fontSize: 16, fontWeight: "700" },
  counterToggle: { alignItems: "center", marginBottom: 12 },
  counterToggleText: { fontSize: 14, color: colors.primary, fontWeight: "600" },
  counterLabel: { fontSize: 14, fontWeight: "600", color: colors.text, marginBottom: 6 },
  counterPreview: { fontSize: 13, color: colors.textSecondary, marginBottom: 12, textAlign: "center" },
});

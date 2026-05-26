import { View, Text, TouchableOpacity, ScrollView, Image, StyleSheet, Alert, Linking } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { useLeadDetail, useUpdateLeadStatus } from "@/src/hooks/useLeads";
import { useVehicleWizardStore } from "@/src/stores/vehicleWizard";
import { colors } from "@/src/theme/colors";

const STATUS_LABELS: Record<string, string> = {
  NEW: "Nový",
  ASSIGNED: "Přiřazený",
  CONTACTED: "Kontaktováno",
  MEETING: "Schůzka domluvena",
  VEHICLE_ADDED: "Auto nabráno",
  REJECTED: "Zamítnuto",
};

const NEXT_STATUS: Record<string, string> = {
  NEW: "CONTACTED",
  ASSIGNED: "CONTACTED",
  CONTACTED: "MEETING",
  MEETING: "VEHICLE_ADDED",
};

const NEXT_LABEL: Record<string, string> = {
  NEW: "Označit jako kontaktováno",
  ASSIGNED: "Označit jako kontaktováno",
  CONTACTED: "Domluvit schůzku",
  MEETING: "Nabrat auto",
};

export default function LeadDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: lead, isLoading } = useLeadDetail(id);
  const updateStatus = useUpdateLeadStatus();
  const wizard = useVehicleWizardStore();

  if (isLoading || !lead) {
    return (
      <View style={styles.container}>
        <Text style={styles.loading}>Načítám...</Text>
      </View>
    );
  }

  const handleAdvanceStatus = () => {
    const next = NEXT_STATUS[lead.status];
    if (!next) return;
    updateStatus.mutate({ id: lead.id, status: next });
  };

  const handleNabratAuto = () => {
    // Prefill wizard with lead data
    wizard.reset();
    wizard.setVin(lead.vin || "");
    wizard.setContact({
      name: lead.sellerName || "",
      phone: lead.sellerPhone || "",
      email: lead.sellerEmail || "",
      address: lead.address || "",
      city: lead.city || "",
    });
    wizard.setDetails({
      brand: lead.brand,
      model: lead.model,
      year: lead.year,
      mileage: lead.mileage,
      fuelType: lead.fuelType || "",
      transmission: lead.transmission || "",
      city: lead.city || "",
    });
    wizard.setLeadId(lead.id);
    router.push("/(broker)/vehicles/new");
  };

  const formatPrice = (price: number | null) =>
    price ? new Intl.NumberFormat("cs-CZ", { style: "currency", currency: "CZK", maximumFractionDigits: 0 }).format(price) : "—";

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.backText}>← Zpět</Text>
      </TouchableOpacity>

      {lead.images.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.gallery}>
          {lead.images.map((img, i) => (
            <Image key={i} source={{ uri: img }} style={styles.galleryImage} />
          ))}
        </ScrollView>
      )}

      <View style={styles.titleSection}>
        <Text style={styles.title}>{lead.brand} {lead.model}</Text>
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>{STATUS_LABELS[lead.status] || lead.status}</Text>
        </View>
      </View>

      <View style={styles.specs}>
        {lead.year && <Text style={styles.specItem}>{lead.year}</Text>}
        {lead.mileage && <Text style={styles.specItem}>{lead.mileage.toLocaleString("cs-CZ")} km</Text>}
        {lead.fuelType && <Text style={styles.specItem}>{lead.fuelType}</Text>}
        {lead.transmission && <Text style={styles.specItem}>{lead.transmission}</Text>}
      </View>

      <Text style={styles.price}>{formatPrice(lead.price)}</Text>

      {lead.description && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Popis</Text>
          <Text style={styles.description}>{lead.description}</Text>
        </View>
      )}

      {lead.sellerName && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Prodejce</Text>
          <Text style={styles.sellerName}>{lead.sellerName}</Text>
          {lead.sellerPhone && (
            <TouchableOpacity onPress={() => Linking.openURL(`tel:${lead.sellerPhone}`)}>
              <Text style={styles.sellerPhone}>{lead.sellerPhone}</Text>
            </TouchableOpacity>
          )}
          {lead.city && <Text style={styles.sellerCity}>{lead.city}</Text>}
        </View>
      )}

      {lead.timeline.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Časová osa</Text>
          {lead.timeline.map((t) => (
            <View key={t.id} style={styles.timelineItem}>
              <View style={styles.timelineDot} />
              <View style={styles.timelineContent}>
                <Text style={styles.timelineAction}>{t.action}</Text>
                {t.note && <Text style={styles.timelineNote}>{t.note}</Text>}
                <Text style={styles.timelineDate}>
                  {new Date(t.createdAt).toLocaleString("cs-CZ")}
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}

      <View style={styles.bottomActions}>
        {NEXT_STATUS[lead.status] && lead.status !== "MEETING" && (
          <TouchableOpacity
            style={styles.advanceBtn}
            onPress={handleAdvanceStatus}
            disabled={updateStatus.isPending}
          >
            <Text style={styles.advanceBtnText}>{NEXT_LABEL[lead.status]}</Text>
          </TouchableOpacity>
        )}

        {(lead.status === "MEETING" || lead.status === "CONTACTED") && (
          <TouchableOpacity style={styles.nabratBtn} onPress={handleNabratAuto}>
            <Text style={styles.nabratBtnText}>Nabrat auto</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  content: { paddingBottom: 40 },
  loading: { marginTop: 100, textAlign: "center", color: "#9ca3af" },
  backText: { fontSize: 16, color: colors.primary, fontWeight: "500", paddingHorizontal: 24, paddingTop: 60 },
  gallery: { marginTop: 16, paddingLeft: 24 },
  galleryImage: { width: 200, height: 140, borderRadius: 12, marginRight: 12 },
  titleSection: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 24, paddingTop: 20 },
  title: { fontSize: 22, fontWeight: "700", flex: 1 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, backgroundColor: "#FEF3C7" },
  statusText: { fontSize: 11, fontWeight: "600", color: "#92400E" },
  specs: { flexDirection: "row", flexWrap: "wrap", gap: 8, paddingHorizontal: 24, marginTop: 8 },
  specItem: { fontSize: 13, color: "#6b7280", backgroundColor: "#f3f4f6", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  price: { fontSize: 24, fontWeight: "700", color: colors.primary, paddingHorizontal: 24, marginTop: 12 },
  section: { paddingHorizontal: 24, paddingTop: 24 },
  sectionTitle: { fontSize: 13, fontWeight: "600", color: "#9ca3af", textTransform: "uppercase", marginBottom: 8 },
  description: { fontSize: 14, color: "#374151", lineHeight: 20 },
  sellerName: { fontSize: 16, fontWeight: "600" },
  sellerPhone: { fontSize: 15, color: colors.primary, marginTop: 4 },
  sellerCity: { fontSize: 13, color: "#6b7280", marginTop: 2 },
  timelineItem: { flexDirection: "row", marginBottom: 16 },
  timelineDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary, marginTop: 5, marginRight: 12 },
  timelineContent: { flex: 1 },
  timelineAction: { fontSize: 14, fontWeight: "500" },
  timelineNote: { fontSize: 13, color: "#6b7280", marginTop: 2 },
  timelineDate: { fontSize: 11, color: "#9ca3af", marginTop: 2 },
  bottomActions: { paddingHorizontal: 24, paddingTop: 32, gap: 12 },
  advanceBtn: { paddingVertical: 14, borderRadius: 12, backgroundColor: "#f3f4f6", alignItems: "center" },
  advanceBtnText: { fontSize: 16, fontWeight: "600", color: "#374151" },
  nabratBtn: { paddingVertical: 16, borderRadius: 12, backgroundColor: colors.primary, alignItems: "center" },
  nabratBtnText: { fontSize: 16, fontWeight: "700", color: "#fff" },
});

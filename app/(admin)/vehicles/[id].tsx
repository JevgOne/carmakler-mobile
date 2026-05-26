import { View, Text, TouchableOpacity, ScrollView, Image, StyleSheet, Alert, Linking, TextInput, Modal } from "react-native";
import { useState } from "react";
import { useLocalSearchParams, router } from "expo-router";
import { useAdminVehicleDetail, useApproveVehicle, useRejectVehicle } from "@/src/hooks/useAdmin";
import { colors } from "@/src/theme/colors";

const STATUS_LABELS: Record<string, string> = {
  ACTIVE: "Aktivní", PENDING: "Čekající", REJECTED: "Odmítnuté", SOLD: "Prodané", DRAFT: "Návrh",
};
const STATUS_COLORS: Record<string, string> = {
  ACTIVE: "#10B981", PENDING: "#F59E0B", REJECTED: "#EF4444", SOLD: "#6B7280",
};

export default function AdminVehicleDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isLoading } = useAdminVehicleDetail(id);
  const approveMutation = useApproveVehicle();
  const rejectMutation = useRejectVehicle();
  const [rejectModalVisible, setRejectModalVisible] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const vehicle = data?.vehicle;

  if (isLoading || !vehicle) {
    return (
      <View style={styles.container}>
        <Text style={styles.loading}>Načítám...</Text>
      </View>
    );
  }

  const handleApprove = () => {
    Alert.alert("Schválit vozidlo", `Opravdu chcete schválit ${vehicle.brand} ${vehicle.model}?`, [
      { text: "Zrušit", style: "cancel" },
      { text: "Schválit", onPress: () => approveMutation.mutate(vehicle.id) },
    ]);
  };

  const handleReject = () => {
    setRejectReason("");
    setRejectModalVisible(true);
  };

  const confirmReject = () => {
    if (!rejectReason.trim()) {
      Alert.alert("Chyba", "Důvod odmítnutí je povinný");
      return;
    }
    rejectMutation.mutate(
      { id: vehicle.id, reason: rejectReason.trim() },
      { onSuccess: () => { setRejectModalVisible(false); Alert.alert("Odmítnuto", "Vozidlo bylo odmítnuto"); } }
    );
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("cs-CZ", { style: "currency", currency: "CZK", maximumFractionDigits: 0 }).format(price);

  const commission = Math.max(vehicle.price * 0.05, 25000);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.backText}>← Zpět</Text>
      </TouchableOpacity>

      {vehicle.images.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.gallery}>
          {vehicle.images.map((img) => (
            <Image key={img.id} source={{ uri: img.url }} style={styles.galleryImage} />
          ))}
        </ScrollView>
      )}

      <View style={styles.titleSection}>
        <Text style={styles.title}>{vehicle.brand} {vehicle.model} {vehicle.variant || ""}</Text>
        <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[vehicle.status] || "#9ca3af" }]}>
          <Text style={styles.statusText}>{STATUS_LABELS[vehicle.status] || vehicle.status}</Text>
        </View>
      </View>

      {vehicle.rejectionReason && (
        <View style={styles.rejectionBox}>
          <Text style={styles.rejectionLabel}>Důvod odmítnutí:</Text>
          <Text style={styles.rejectionText}>{vehicle.rejectionReason}</Text>
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Specifikace</Text>
        <View style={styles.specsGrid}>
          <View style={styles.specItem}><Text style={styles.specLabel}>VIN</Text><Text style={styles.specValue}>{vehicle.vin}</Text></View>
          <View style={styles.specItem}><Text style={styles.specLabel}>Rok</Text><Text style={styles.specValue}>{vehicle.year}</Text></View>
          <View style={styles.specItem}><Text style={styles.specLabel}>Nájezd</Text><Text style={styles.specValue}>{vehicle.mileage.toLocaleString("cs-CZ")} km</Text></View>
          <View style={styles.specItem}><Text style={styles.specLabel}>Palivo</Text><Text style={styles.specValue}>{vehicle.fuelType}</Text></View>
          <View style={styles.specItem}><Text style={styles.specLabel}>Převodovka</Text><Text style={styles.specValue}>{vehicle.transmission}</Text></View>
          {vehicle.enginePower && <View style={styles.specItem}><Text style={styles.specLabel}>Výkon</Text><Text style={styles.specValue}>{vehicle.enginePower} kW</Text></View>}
          {vehicle.bodyType && <View style={styles.specItem}><Text style={styles.specLabel}>Karoserie</Text><Text style={styles.specValue}>{vehicle.bodyType}</Text></View>}
          {vehicle.color && <View style={styles.specItem}><Text style={styles.specLabel}>Barva</Text><Text style={styles.specValue}>{vehicle.color}</Text></View>}
          <View style={styles.specItem}><Text style={styles.specLabel}>Stav</Text><Text style={styles.specValue}>{vehicle.condition}</Text></View>
          <View style={styles.specItem}><Text style={styles.specLabel}>Město</Text><Text style={styles.specValue}>{vehicle.city}</Text></View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Cena a provize</Text>
        <Text style={styles.price}>{formatPrice(vehicle.price)}</Text>
        {vehicle.priceNegotiable && <Text style={styles.negotiable}>Cena k jednání</Text>}
        <View style={styles.commissionCard}>
          <Text style={styles.commissionLabel}>Provize</Text>
          <Text style={styles.commissionValue}>{formatPrice(commission)}</Text>
          <Text style={styles.commissionNote}>5% z ceny, min. 25 000 Kč</Text>
        </View>
        <Text style={styles.viewCount}>{vehicle.viewCount} zobrazení</Text>
      </View>

      {vehicle.broker && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Makléř</Text>
          <Text style={styles.brokerName}>{vehicle.broker.firstName} {vehicle.broker.lastName}</Text>
          <Text style={styles.brokerEmail}>{vehicle.broker.email}</Text>
          {vehicle.broker.phone && (
            <TouchableOpacity onPress={() => Linking.openURL(`tel:${vehicle.broker!.phone}`)}>
              <Text style={styles.brokerPhone}>{vehicle.broker.phone}</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {vehicle.description && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Popis</Text>
          <Text style={styles.descriptionText}>{vehicle.description}</Text>
        </View>
      )}

      {vehicle.changeLog.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Historie změn</Text>
          {vehicle.changeLog.slice(0, 10).map((entry) => (
            <View key={entry.id} style={styles.logItem}>
              <Text style={styles.logAction}>{entry.action}</Text>
              {entry.details && <Text style={styles.logDetails}>{entry.details}</Text>}
              <Text style={styles.logDate}>{new Date(entry.createdAt).toLocaleString("cs-CZ")}</Text>
            </View>
          ))}
        </View>
      )}

      {vehicle.status === "PENDING" && (
        <View style={styles.bottomActions}>
          <TouchableOpacity style={styles.approveBtn} onPress={handleApprove} disabled={approveMutation.isPending}>
            <Text style={styles.approveBtnText}>{approveMutation.isPending ? "Schvaluji..." : "Schválit"}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.rejectBtn} onPress={handleReject}>
            <Text style={styles.rejectBtnText}>Odmítnout</Text>
          </TouchableOpacity>
        </View>
      )}

      <Modal visible={rejectModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Odmítnout vozidlo</Text>
            <Text style={styles.modalSubtitle}>Uveďte důvod odmítnutí:</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Důvod odmítnutí..."
              value={rejectReason}
              onChangeText={setRejectReason}
              multiline
              numberOfLines={3}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setRejectModalVisible(false)}>
                <Text style={styles.modalCancelText}>Zrušit</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalConfirm} onPress={confirmReject} disabled={rejectMutation.isPending}>
                <Text style={styles.modalConfirmText}>{rejectMutation.isPending ? "Odesílám..." : "Odmítnout"}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  content: { paddingBottom: 40 },
  loading: { marginTop: 100, textAlign: "center", color: "#9ca3af" },
  backText: { fontSize: 16, color: colors.primary, fontWeight: "500", paddingHorizontal: 24, paddingTop: 60 },
  gallery: { marginTop: 16, paddingLeft: 24 },
  galleryImage: { width: 220, height: 160, borderRadius: 12, marginRight: 12 },
  titleSection: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 24, paddingTop: 20 },
  title: { fontSize: 20, fontWeight: "700", flex: 1 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 11, fontWeight: "600", color: "#fff" },
  rejectionBox: { marginHorizontal: 24, marginTop: 12, padding: 12, backgroundColor: "#FEF2F2", borderRadius: 8 },
  rejectionLabel: { fontSize: 12, fontWeight: "600", color: "#EF4444" },
  rejectionText: { fontSize: 14, color: "#374151", marginTop: 4 },
  section: { paddingHorizontal: 24, paddingTop: 24 },
  sectionTitle: { fontSize: 13, fontWeight: "600", color: "#9ca3af", textTransform: "uppercase", marginBottom: 12 },
  specsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  specItem: { width: "47%" },
  specLabel: { fontSize: 11, color: "#9ca3af" },
  specValue: { fontSize: 14, fontWeight: "500", marginTop: 2 },
  price: { fontSize: 28, fontWeight: "700", color: colors.primary },
  negotiable: { fontSize: 13, color: "#6b7280", marginTop: 2 },
  commissionCard: { marginTop: 12, padding: 14, backgroundColor: "#FFF7ED", borderRadius: 10 },
  commissionLabel: { fontSize: 11, color: "#9ca3af", textTransform: "uppercase" },
  commissionValue: { fontSize: 20, fontWeight: "700", color: colors.primary, marginTop: 2 },
  commissionNote: { fontSize: 11, color: "#6b7280", marginTop: 2 },
  viewCount: { fontSize: 13, color: "#6b7280", marginTop: 8 },
  brokerName: { fontSize: 16, fontWeight: "600" },
  brokerEmail: { fontSize: 14, color: "#6b7280", marginTop: 2 },
  brokerPhone: { fontSize: 15, color: colors.primary, marginTop: 4 },
  descriptionText: { fontSize: 14, color: "#374151", lineHeight: 20 },
  logItem: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#f9fafb" },
  logAction: { fontSize: 14, fontWeight: "500" },
  logDetails: { fontSize: 13, color: "#6b7280", marginTop: 2 },
  logDate: { fontSize: 11, color: "#9ca3af", marginTop: 2 },
  bottomActions: { flexDirection: "row", gap: 12, paddingHorizontal: 24, paddingTop: 32 },
  approveBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, backgroundColor: "#10B981", alignItems: "center" },
  approveBtnText: { fontSize: 16, fontWeight: "600", color: "#fff" },
  rejectBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, backgroundColor: "#FEF2F2", alignItems: "center" },
  rejectBtnText: { fontSize: 16, fontWeight: "600", color: "#EF4444" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalContent: { backgroundColor: "#fff", borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, paddingBottom: 40 },
  modalTitle: { fontSize: 18, fontWeight: "700", marginBottom: 4 },
  modalSubtitle: { fontSize: 14, color: "#6b7280", marginBottom: 16 },
  modalInput: { borderWidth: 1, borderColor: "#E5E7EB", borderRadius: 10, padding: 12, fontSize: 14, minHeight: 80, textAlignVertical: "top" },
  modalActions: { flexDirection: "row", gap: 12, marginTop: 20 },
  modalCancel: { flex: 1, paddingVertical: 14, borderRadius: 12, backgroundColor: "#F3F4F6", alignItems: "center" },
  modalCancelText: { fontSize: 15, fontWeight: "600", color: "#374151" },
  modalConfirm: { flex: 1, paddingVertical: 14, borderRadius: 12, backgroundColor: "#EF4444", alignItems: "center" },
  modalConfirmText: { fontSize: 15, fontWeight: "600", color: "#fff" },
});

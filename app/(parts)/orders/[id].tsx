import { View, Text, ScrollView, TouchableOpacity, Alert, TextInput, Modal, RefreshControl, Linking, StyleSheet } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { useState } from "react";
import { useOrderDetail, useUpdateOrderStatus } from "@/src/hooks/useParts";
import { ORDER_STATUS_LABELS } from "@/src/api/parts";
import { colors } from "@/src/theme/colors";

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  PENDING: { bg: "#FEF3C7", text: "#D97706" },
  CONFIRMED: { bg: "#DBEAFE", text: "#2563EB" },
  SHIPPED: { bg: "#E0E7FF", text: "#4F46E5" },
  DELIVERED: { bg: "#D1FAE5", text: "#065F46" },
  CANCELLED: { bg: "#FEE2E2", text: "#DC2626" },
};

const PAYMENT_LABELS: Record<string, string> = {
  BANK_TRANSFER: "Bankovní převod",
  COD: "Dobírka",
  CARD: "Karta",
};

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isLoading, refetch } = useOrderDetail(id);
  const updateStatus = useUpdateOrderStatus();
  const [refreshing, setRefreshing] = useState(false);
  const [showTrackingModal, setShowTrackingModal] = useState(false);
  const [trackingNumber, setTrackingNumber] = useState("");

  const order = data?.order;

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleStatusChange = (status: string) => {
    if (status === "SHIPPED") {
      setShowTrackingModal(true);
      return;
    }
    const label = ORDER_STATUS_LABELS[status] || status;
    Alert.alert(`Změnit stav na "${label}"?`, undefined, [
      { text: "Zrušit", style: "cancel" },
      {
        text: "Potvrdit",
        onPress: () => updateStatus.mutate({ id, data: { status } }, { onSuccess: () => refetch() }),
      },
    ]);
  };

  const handleShip = () => {
    updateStatus.mutate(
      { id, data: { status: "SHIPPED", trackingNumber: trackingNumber || undefined } },
      {
        onSuccess: () => {
          setShowTrackingModal(false);
          setTrackingNumber("");
          refetch();
        },
      },
    );
  };

  const handleCancel = () => {
    Alert.alert("Zrušit objednávku?", "Tuto akci nelze vrátit.", [
      { text: "Ne", style: "cancel" },
      {
        text: "Zrušit objednávku",
        style: "destructive",
        onPress: () => updateStatus.mutate({ id, data: { status: "CANCELLED" } }, { onSuccess: () => refetch() }),
      },
    ]);
  };

  if (isLoading || !order) {
    return <View style={styles.loading}><Text style={styles.loadingText}>Načítám...</Text></View>;
  }

  const sc = STATUS_COLORS[order.status] ?? STATUS_COLORS.PENDING;

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backText}>← Zpět</Text>
        </TouchableOpacity>

        <View style={styles.content}>
          {/* Header */}
          <View style={styles.headerRow}>
            <Text style={styles.orderNumber}>#{order.orderNumber}</Text>
            <View style={[styles.statusBadge, { backgroundColor: sc.bg }]}>
              <Text style={[styles.statusText, { color: sc.text }]}>
                {ORDER_STATUS_LABELS[order.status] || order.status}
              </Text>
            </View>
          </View>

          {/* Buyer Card */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Kupující</Text>
            <Text style={styles.buyerName}>{order.deliveryName}</Text>
            <TouchableOpacity onPress={() => Linking.openURL(`tel:${order.deliveryPhone}`)}>
              <Text style={styles.contactLink}>{order.deliveryPhone}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => Linking.openURL(`mailto:${order.deliveryEmail}`)}>
              <Text style={styles.contactLink}>{order.deliveryEmail}</Text>
            </TouchableOpacity>
          </View>

          {/* Items */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Položky</Text>
            {order.items.map((item) => (
              <View key={item.id} style={styles.itemRow}>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName} numberOfLines={1}>{item.part.name}</Text>
                  <Text style={styles.itemQty}>{item.quantity}× {(item.unitPrice / 100).toLocaleString("cs-CZ")} Kč</Text>
                </View>
                <Text style={styles.itemTotal}>{(item.totalPrice / 100).toLocaleString("cs-CZ")} Kč</Text>
              </View>
            ))}
          </View>

          {/* Delivery */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Doručení</Text>
            <View style={styles.metaRow}><Text style={styles.metaLabel}>Způsob:</Text><Text style={styles.metaValue}>{order.deliveryMethod}</Text></View>
            <View style={styles.metaRow}><Text style={styles.metaLabel}>Adresa:</Text><Text style={styles.metaValue}>{order.deliveryAddress}, {order.deliveryCity} {order.deliveryZip}</Text></View>
            {order.trackingNumber && (
              <View style={styles.metaRow}><Text style={styles.metaLabel}>Tracking:</Text><Text style={styles.metaValue}>{order.trackingNumber}</Text></View>
            )}
            <View style={styles.metaRow}><Text style={styles.metaLabel}>Doprava:</Text><Text style={styles.metaValue}>{(order.shippingPrice / 100).toLocaleString("cs-CZ")} Kč</Text></View>
          </View>

          {/* Payment */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Platba</Text>
            <View style={styles.metaRow}><Text style={styles.metaLabel}>Způsob:</Text><Text style={styles.metaValue}>{PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod}</Text></View>
            <View style={styles.metaRow}><Text style={styles.metaLabel}>Stav:</Text><Text style={[styles.metaValue, { color: order.paymentStatus === "PAID" ? colors.success : colors.warning }]}>{order.paymentStatus === "PAID" ? "Zaplaceno" : "Čeká"}</Text></View>
            <View style={[styles.metaRow, { marginTop: 8 }]}><Text style={styles.totalLabel}>Celkem:</Text><Text style={styles.totalValue}>{(order.totalPrice / 100).toLocaleString("cs-CZ")} Kč</Text></View>
          </View>

          {/* Timeline */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Časová osa</Text>
            <View style={styles.metaRow}><Text style={styles.metaLabel}>Vytvořeno:</Text><Text style={styles.metaValue}>{new Date(order.createdAt).toLocaleString("cs-CZ")}</Text></View>
            {order.shippedAt && <View style={styles.metaRow}><Text style={styles.metaLabel}>Odesláno:</Text><Text style={styles.metaValue}>{new Date(order.shippedAt).toLocaleString("cs-CZ")}</Text></View>}
            {order.deliveredAt && <View style={styles.metaRow}><Text style={styles.metaLabel}>Doručeno:</Text><Text style={styles.metaValue}>{new Date(order.deliveredAt).toLocaleString("cs-CZ")}</Text></View>}
          </View>

          {order.note && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Poznámka</Text>
              <Text style={styles.note}>{order.note}</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Bottom Actions */}
      {order.status !== "DELIVERED" && order.status !== "CANCELLED" && (
        <View style={styles.bottomBar}>
          {order.status === "PENDING" && (
            <TouchableOpacity style={[styles.actionButton, { backgroundColor: "#DBEAFE" }]} onPress={() => handleStatusChange("CONFIRMED")}>
              <Text style={{ color: "#2563EB", fontWeight: "700" }}>Potvrdit objednávku</Text>
            </TouchableOpacity>
          )}
          {order.status === "CONFIRMED" && (
            <TouchableOpacity style={[styles.actionButton, { backgroundColor: "#E0E7FF" }]} onPress={() => handleStatusChange("SHIPPED")}>
              <Text style={{ color: "#4F46E5", fontWeight: "700" }}>Označit jako odeslané</Text>
            </TouchableOpacity>
          )}
          {order.status === "SHIPPED" && (
            <TouchableOpacity style={[styles.actionButton, { backgroundColor: "#D1FAE5" }]} onPress={() => handleStatusChange("DELIVERED")}>
              <Text style={{ color: "#065F46", fontWeight: "700" }}>Označit jako doručené</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={[styles.actionButton, { backgroundColor: "#FEE2E2" }]} onPress={handleCancel}>
            <Text style={{ color: "#DC2626", fontWeight: "700" }}>Zrušit</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Tracking Number Modal */}
      <Modal visible={showTrackingModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Číslo zásilky</Text>
            <TextInput
              style={styles.modalInput}
              value={trackingNumber}
              onChangeText={setTrackingNumber}
              placeholder="Tracking number (volitelné)"
              autoFocus
            />
            <View style={styles.modalActions}>
              <TouchableOpacity onPress={() => setShowTrackingModal(false)}>
                <Text style={{ color: colors.textSecondary, fontWeight: "600" }}>Zrušit</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalConfirm} onPress={handleShip} disabled={updateStatus.isPending}>
                <Text style={{ color: "#fff", fontWeight: "700" }}>
                  {updateStatus.isPending ? "Odesílám..." : "Potvrdit odeslání"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" },
  loadingText: { color: colors.textSecondary },
  backButton: { paddingTop: 56, paddingHorizontal: 24, paddingBottom: 8 },
  backText: { fontSize: 16, color: colors.primary, fontWeight: "600" },
  content: { padding: 24 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  orderNumber: { fontSize: 24, fontWeight: "700", color: colors.text },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  statusText: { fontSize: 13, fontWeight: "700" },
  card: {
    backgroundColor: colors.surface, borderRadius: 12, padding: 16,
    marginBottom: 12, borderWidth: 1, borderColor: colors.border,
  },
  cardTitle: { fontSize: 16, fontWeight: "700", color: colors.text, marginBottom: 12 },
  buyerName: { fontSize: 16, fontWeight: "600", color: colors.text, marginBottom: 4 },
  contactLink: { fontSize: 14, color: colors.primary, marginBottom: 4 },
  itemRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 14, fontWeight: "600", color: colors.text },
  itemQty: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  itemTotal: { fontSize: 14, fontWeight: "700", color: colors.text },
  metaRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 },
  metaLabel: { fontSize: 14, color: colors.textSecondary },
  metaValue: { fontSize: 14, fontWeight: "600", color: colors.text, flex: 1, textAlign: "right" },
  totalLabel: { fontSize: 16, fontWeight: "700", color: colors.text },
  totalValue: { fontSize: 18, fontWeight: "700", color: colors.primary },
  note: { fontSize: 14, color: colors.text, lineHeight: 20 },
  bottomBar: {
    flexDirection: "row", gap: 12, padding: 16,
    borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: "#fff",
  },
  actionButton: { flex: 1, paddingVertical: 14, borderRadius: 12, alignItems: "center" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalContent: { backgroundColor: "#fff", borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24 },
  modalTitle: { fontSize: 18, fontWeight: "700", color: colors.text, marginBottom: 16 },
  modalInput: {
    borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingHorizontal: 14,
    paddingVertical: 12, fontSize: 15, marginBottom: 16,
  },
  modalActions: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  modalConfirm: { backgroundColor: colors.primary, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 10 },
});

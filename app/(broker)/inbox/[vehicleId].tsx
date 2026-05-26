import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, KeyboardAvoidingView, Platform } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { useVehicleInquiries, useReplyToInquiry } from "@/src/hooks/useInbox";
import { colors } from "@/src/theme/colors";
import { Inquiry } from "@/src/api/inbox";

export default function VehicleInquiries() {
  const { vehicleId } = useLocalSearchParams<{ vehicleId: string }>();
  const { data, isLoading } = useVehicleInquiries(vehicleId);
  const replyMutation = useReplyToInquiry();
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  const handleReply = (inquiryId: string) => {
    if (!replyText.trim()) return;
    replyMutation.mutate(
      { inquiryId, message: replyText.trim() },
      {
        onSuccess: () => {
          setReplyText("");
          setReplyingTo(null);
        },
      }
    );
  };

  const renderInquiry = ({ item }: { item: Inquiry }) => (
    <View style={styles.inquiryCard}>
      <View style={styles.inquiryHeader}>
        <View>
          <Text style={styles.buyerName}>{item.buyerName}</Text>
          <Text style={styles.buyerPhone}>{item.buyerPhone}</Text>
        </View>
        <View style={[styles.statusBadge, item.status === "NEW" && styles.statusNew]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>

      {item.message && <Text style={styles.messageText}>{item.message}</Text>}
      <Text style={styles.date}>{new Date(item.createdAt).toLocaleString("cs-CZ")}</Text>

      {item.replies.length > 0 && (
        <View style={styles.repliesSection}>
          {item.replies.map((r) => (
            <View key={r.id} style={[styles.replyBubble, r.fromBroker && styles.replyBubbleBroker]}>
              <Text style={[styles.replyText, r.fromBroker && styles.replyTextBroker]}>{r.message}</Text>
              <Text style={styles.replyDate}>
                {new Date(r.createdAt).toLocaleString("cs-CZ", { hour: "2-digit", minute: "2-digit" })}
              </Text>
            </View>
          ))}
        </View>
      )}

      {replyingTo === item.id ? (
        <View style={styles.replyBox}>
          <TextInput
            style={styles.replyInput}
            placeholder="Vaše odpověď..."
            value={replyText}
            onChangeText={setReplyText}
            multiline
          />
          <View style={styles.replyActions}>
            <TouchableOpacity onPress={() => setReplyingTo(null)}>
              <Text style={styles.cancelBtn}>Zrušit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.sendBtn, replyMutation.isPending && styles.sendBtnDisabled]}
              onPress={() => handleReply(item.id)}
              disabled={replyMutation.isPending}
            >
              <Text style={styles.sendBtnText}>{replyMutation.isPending ? "..." : "Odeslat"}</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <TouchableOpacity style={styles.replyTrigger} onPress={() => setReplyingTo(item.id)}>
          <Text style={styles.replyTriggerText}>Odpovědět</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>← Zpět</Text>
        </TouchableOpacity>
        {data?.vehicle && (
          <Text style={styles.headerTitle}>
            {data.vehicle.brand} {data.vehicle.model} ({data.vehicle.year})
          </Text>
        )}
      </View>

      <FlatList
        data={data?.inquiries || []}
        keyExtractor={(item) => item.id}
        renderItem={renderInquiry}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>{isLoading ? "Načítám..." : "Žádné dotazy"}</Text>
        }
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { paddingHorizontal: 24, paddingTop: 60, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: "#f3f4f6" },
  backText: { fontSize: 16, color: colors.primary, fontWeight: "500" },
  headerTitle: { fontSize: 18, fontWeight: "700", marginTop: 8 },
  list: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 40 },
  inquiryCard: { marginBottom: 20, padding: 16, backgroundColor: "#f9fafb", borderRadius: 12 },
  inquiryHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  buyerName: { fontSize: 15, fontWeight: "600" },
  buyerPhone: { fontSize: 13, color: "#6b7280", marginTop: 2 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, backgroundColor: "#e5e7eb" },
  statusNew: { backgroundColor: "#FEF3C7" },
  statusText: { fontSize: 11, fontWeight: "600", color: "#374151" },
  messageText: { fontSize: 14, marginTop: 10, lineHeight: 20 },
  date: { fontSize: 11, color: "#9ca3af", marginTop: 6 },
  repliesSection: { marginTop: 12, gap: 8 },
  replyBubble: { padding: 10, borderRadius: 10, backgroundColor: "#e5e7eb", alignSelf: "flex-start", maxWidth: "85%" },
  replyBubbleBroker: { backgroundColor: colors.primary, alignSelf: "flex-end" },
  replyText: { fontSize: 13, color: "#374151" },
  replyTextBroker: { color: "#fff" },
  replyDate: { fontSize: 10, color: "#9ca3af", marginTop: 2 },
  replyTrigger: { marginTop: 10 },
  replyTriggerText: { fontSize: 13, color: colors.primary, fontWeight: "500" },
  replyBox: { marginTop: 10 },
  replyInput: { borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, backgroundColor: "#fff", minHeight: 60 },
  replyActions: { flexDirection: "row", justifyContent: "flex-end", gap: 12, marginTop: 8 },
  cancelBtn: { fontSize: 14, color: "#6b7280", paddingVertical: 8 },
  sendBtn: { backgroundColor: colors.primary, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  sendBtnDisabled: { opacity: 0.6 },
  sendBtnText: { color: "#fff", fontWeight: "600", fontSize: 14 },
  empty: { textAlign: "center", color: "#9ca3af", marginTop: 60, fontSize: 14 },
});

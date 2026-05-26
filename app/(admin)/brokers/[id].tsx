import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert, Linking } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { useAdminBrokerDetail, useUpdateBrokerStatus } from "@/src/hooks/useAdmin";
import { colors } from "@/src/theme/colors";

export default function AdminBrokerDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isLoading } = useAdminBrokerDetail(id);
  const statusMutation = useUpdateBrokerStatus();
  const broker = data?.broker;

  if (isLoading || !broker) {
    return <View style={styles.container}><Text style={styles.loading}>Načítám...</Text></View>;
  }

  const handleSuspend = () => {
    Alert.alert("Pozastavit makléře", `Pozastavit ${broker.firstName} ${broker.lastName}?`, [
      { text: "Zrušit", style: "cancel" },
      { text: "Pozastavit", style: "destructive", onPress: () => statusMutation.mutate({ id: broker.id, status: "SUSPENDED" }) },
    ]);
  };

  const handleReactivate = () => {
    statusMutation.mutate({ id: broker.id, status: "ACTIVE" });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.backText}>← Zpět</Text>
      </TouchableOpacity>

      <View style={styles.profileHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{broker.firstName[0]}{broker.lastName[0]}</Text>
        </View>
        <Text style={styles.name}>{broker.firstName} {broker.lastName}</Text>
        <View style={[styles.statusBadge, { backgroundColor: broker.status === "ACTIVE" ? "#D1FAE5" : "#FEF3C7" }]}>
          <Text style={[styles.statusText, { color: broker.status === "ACTIVE" ? "#059669" : "#D97706" }]}>
            {broker.status === "ACTIVE" ? "Aktivní" : broker.status === "SUSPENDED" ? "Pozastavený" : broker.status}
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Kontakt</Text>
        <Text style={styles.infoText}>{broker.email}</Text>
        {broker.phone && (
          <TouchableOpacity onPress={() => Linking.openURL(`tel:${broker.phone}`)}>
            <Text style={styles.phoneText}>{broker.phone}</Text>
          </TouchableOpacity>
        )}
      </View>

      {broker.bio && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Bio</Text>
          <Text style={styles.infoText}>{broker.bio}</Text>
        </View>
      )}

      {broker.specializations.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Specializace</Text>
          <View style={styles.pillsRow}>
            {broker.specializations.map((s) => (
              <View key={s} style={styles.pill}><Text style={styles.pillText}>{s}</Text></View>
            ))}
          </View>
        </View>
      )}

      {broker.cities.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Města</Text>
          <View style={styles.pillsRow}>
            {broker.cities.map((c) => (
              <View key={c} style={styles.pill}><Text style={styles.pillText}>{c}</Text></View>
            ))}
          </View>
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Údaje</Text>
        {broker.ico && <Text style={styles.infoText}>IČO: {broker.ico}</Text>}
        {broker.bankAccount && <Text style={styles.infoText}>Účet: {broker.bankAccount}</Text>}
      </View>

      <View style={styles.bottomActions}>
        {broker.status === "ACTIVE" && (
          <TouchableOpacity style={styles.suspendBtn} onPress={handleSuspend}>
            <Text style={styles.suspendBtnText}>Pozastavit</Text>
          </TouchableOpacity>
        )}
        {broker.status === "SUSPENDED" && (
          <TouchableOpacity style={styles.activateBtn} onPress={handleReactivate}>
            <Text style={styles.activateBtnText}>Reaktivovat</Text>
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
  profileHeader: { alignItems: "center", paddingTop: 24 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: "#FFF7ED", justifyContent: "center", alignItems: "center" },
  avatarText: { fontSize: 24, fontWeight: "700", color: colors.primary },
  name: { fontSize: 20, fontWeight: "700", marginTop: 12 },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8, marginTop: 8 },
  statusText: { fontSize: 12, fontWeight: "600" },
  section: { paddingHorizontal: 24, paddingTop: 24 },
  sectionTitle: { fontSize: 13, fontWeight: "600", color: "#9ca3af", textTransform: "uppercase", marginBottom: 8 },
  infoText: { fontSize: 14, color: "#374151", marginBottom: 4 },
  phoneText: { fontSize: 15, color: colors.primary, marginTop: 4 },
  pillsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  pill: { paddingHorizontal: 10, paddingVertical: 4, backgroundColor: "#F3F4F6", borderRadius: 8 },
  pillText: { fontSize: 12, color: "#374151" },
  bottomActions: { paddingHorizontal: 24, paddingTop: 32 },
  suspendBtn: { paddingVertical: 14, borderRadius: 12, backgroundColor: "#FEF3C7", alignItems: "center" },
  suspendBtnText: { fontSize: 16, fontWeight: "600", color: "#D97706" },
  activateBtn: { paddingVertical: 14, borderRadius: 12, backgroundColor: "#D1FAE5", alignItems: "center" },
  activateBtnText: { fontSize: 16, fontWeight: "600", color: "#059669" },
});

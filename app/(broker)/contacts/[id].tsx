import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Linking, Alert } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { useContactDetail } from "@/src/hooks/useContacts";
import { colors } from "@/src/theme/colors";

export default function ContactDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: contact, isLoading } = useContactDetail(id);

  if (isLoading || !contact) {
    return (
      <View style={styles.container}>
        <Text style={styles.loading}>Načítám...</Text>
      </View>
    );
  }

  const handleCall = () => Linking.openURL(`tel:${contact.phone}`);
  const handleSMS = () => Linking.openURL(`sms:${contact.phone}`);
  const handleWhatsApp = () => {
    const phone = contact.phone.replace(/[^0-9+]/g, "");
    Linking.openURL(`whatsapp://send?phone=${phone}`).catch(() =>
      Alert.alert("Chyba", "WhatsApp není nainstalován")
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backText}>← Zpět</Text>
      </TouchableOpacity>

      <View style={styles.profileSection}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{contact.name.charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={styles.name}>{contact.name}</Text>
        <Text style={styles.type}>{contact.type}</Text>
        {contact.city && <Text style={styles.city}>{contact.city}</Text>}
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionBtn} onPress={handleCall}>
          <Text style={styles.actionIcon}>📞</Text>
          <Text style={styles.actionLabel}>Zavolat</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={handleSMS}>
          <Text style={styles.actionIcon}>💬</Text>
          <Text style={styles.actionLabel}>SMS</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={handleWhatsApp}>
          <Text style={styles.actionIcon}>📱</Text>
          <Text style={styles.actionLabel}>WhatsApp</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.infoSection}>
        <Text style={styles.sectionTitle}>Kontaktní údaje</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Telefon</Text>
          <Text style={styles.infoValue}>{contact.phone}</Text>
        </View>
        {contact.email && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Email</Text>
            <Text style={styles.infoValue}>{contact.email}</Text>
          </View>
        )}
        {contact.note && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Poznámka</Text>
            <Text style={styles.infoValue}>{contact.note}</Text>
          </View>
        )}
      </View>

      {contact.vehicles.length > 0 && (
        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>Vozidla ({contact.vehicles.length})</Text>
          {contact.vehicles.map((v) => (
            <TouchableOpacity
              key={v.id}
              style={styles.vehicleCard}
              onPress={() => router.push(`/(broker)/vehicles/${v.id}`)}
            >
              <Text style={styles.vehicleName}>{v.brand} {v.model} ({v.year})</Text>
              <Text style={styles.vehicleStatus}>{v.status}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {contact.communications.length > 0 && (
        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>Komunikace</Text>
          {contact.communications.slice(0, 10).map((c) => (
            <View key={c.id} style={styles.commItem}>
              <Text style={styles.commType}>{c.type}</Text>
              <Text style={styles.commNote}>{c.note}</Text>
              <Text style={styles.commDate}>{new Date(c.createdAt).toLocaleDateString("cs-CZ")}</Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  content: { paddingBottom: 40 },
  loading: { marginTop: 100, textAlign: "center", color: "#9ca3af" },
  backButton: { paddingHorizontal: 24, paddingTop: 60 },
  backText: { fontSize: 16, color: colors.primary, fontWeight: "500" },
  profileSection: { alignItems: "center", paddingTop: 24 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: "#FFF7ED", justifyContent: "center", alignItems: "center" },
  avatarText: { fontSize: 28, fontWeight: "700", color: colors.primary },
  name: { fontSize: 22, fontWeight: "700", marginTop: 12 },
  type: { fontSize: 13, color: "#6b7280", marginTop: 4 },
  city: { fontSize: 13, color: "#9ca3af", marginTop: 2 },
  actions: { flexDirection: "row", justifyContent: "center", gap: 24, marginTop: 24, paddingBottom: 24, borderBottomWidth: 1, borderBottomColor: "#f3f4f6" },
  actionBtn: { alignItems: "center", width: 72 },
  actionIcon: { fontSize: 24 },
  actionLabel: { fontSize: 12, color: "#6b7280", marginTop: 4 },
  infoSection: { paddingHorizontal: 24, paddingTop: 24 },
  sectionTitle: { fontSize: 14, fontWeight: "600", color: "#9ca3af", textTransform: "uppercase", marginBottom: 12 },
  infoRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#f9fafb" },
  infoLabel: { fontSize: 14, color: "#6b7280" },
  infoValue: { fontSize: 14, fontWeight: "500" },
  vehicleCard: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#f9fafb" },
  vehicleName: { fontSize: 15, fontWeight: "500" },
  vehicleStatus: { fontSize: 12, color: colors.primary, fontWeight: "500" },
  commItem: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#f9fafb" },
  commType: { fontSize: 12, fontWeight: "600", color: colors.primary },
  commNote: { fontSize: 14, marginTop: 2 },
  commDate: { fontSize: 11, color: "#9ca3af", marginTop: 2 },
});

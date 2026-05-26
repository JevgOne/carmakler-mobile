import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { router } from "expo-router";
import { useVehicleWizardStore } from "@/src/stores/vehicleWizard";
import { colors } from "@/src/theme/colors";

export default function ContactStep() {
  const { contact, setContact } = useVehicleWizardStore();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.stepLabel}>Krok 2 / 8</Text>
      <Text style={styles.title}>Kontakt na prodejce</Text>

      <TextInput style={styles.input} placeholder="Jméno *" value={contact.name} onChangeText={(v) => setContact({ name: v })} />
      <TextInput style={styles.input} placeholder="Telefon *" value={contact.phone} onChangeText={(v) => setContact({ phone: v })} keyboardType="phone-pad" />
      <TextInput style={styles.input} placeholder="Email" value={contact.email} onChangeText={(v) => setContact({ email: v })} keyboardType="email-address" autoCapitalize="none" />
      <TextInput style={styles.input} placeholder="Adresa" value={contact.address} onChangeText={(v) => setContact({ address: v })} />
      <TextInput style={styles.input} placeholder="Město" value={contact.city} onChangeText={(v) => setContact({ city: v })} />

      <View style={styles.buttons}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>Zpět</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.nextBtn} onPress={() => router.push("/(broker)/vehicles/new/inspection")}>
          <Text style={styles.nextBtnText}>Další</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  content: { paddingHorizontal: 24, paddingTop: 80 },
  stepLabel: { fontSize: 12, color: "#9ca3af", textTransform: "uppercase", marginBottom: 8 },
  title: { fontSize: 24, fontWeight: "700", marginBottom: 24 },
  input: {
    borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 12,
    paddingHorizontal: 16, paddingVertical: 14, fontSize: 16, marginBottom: 12, backgroundColor: "#f9fafb",
  },
  buttons: { flexDirection: "row", gap: 12, marginTop: 20, marginBottom: 40 },
  backBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, backgroundColor: "#f3f4f6", alignItems: "center" },
  backBtnText: { fontSize: 16, fontWeight: "600", color: "#374151" },
  nextBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, backgroundColor: colors.primary, alignItems: "center" },
  nextBtnText: { fontSize: 16, fontWeight: "600", color: "#fff" },
});

import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { router } from "expo-router";
import { useVehicleWizardStore } from "@/src/stores/vehicleWizard";
import { colors } from "@/src/theme/colors";

export default function DetailsStep() {
  const { details, setDetails } = useVehicleWizardStore();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.stepLabel}>Krok 5 / 8</Text>
      <Text style={styles.title}>Údaje o vozidle</Text>

      <TextInput style={styles.input} placeholder="Značka *" value={details.brand} onChangeText={(v) => setDetails({ brand: v })} />
      <TextInput style={styles.input} placeholder="Model *" value={details.model} onChangeText={(v) => setDetails({ model: v })} />
      <TextInput style={styles.input} placeholder="Varianta" value={details.variant} onChangeText={(v) => setDetails({ variant: v })} />
      <TextInput style={styles.input} placeholder="Rok výroby *" value={details.year?.toString() || ""} onChangeText={(v) => setDetails({ year: parseInt(v) || null })} keyboardType="numeric" />
      <TextInput style={styles.input} placeholder="Nájezd (km) *" value={details.mileage?.toString() || ""} onChangeText={(v) => setDetails({ mileage: parseInt(v) || null })} keyboardType="numeric" />
      <TextInput style={styles.input} placeholder="Palivo (PETROL/DIESEL/...)" value={details.fuelType} onChangeText={(v) => setDetails({ fuelType: v })} />
      <TextInput style={styles.input} placeholder="Převodovka (MANUAL/AUTOMATIC)" value={details.transmission} onChangeText={(v) => setDetails({ transmission: v })} />
      <TextInput style={styles.input} placeholder="Výkon (kW)" value={details.enginePower?.toString() || ""} onChangeText={(v) => setDetails({ enginePower: parseInt(v) || null })} keyboardType="numeric" />
      <TextInput style={styles.input} placeholder="Karoserie (SEDAN/SUV/...)" value={details.bodyType} onChangeText={(v) => setDetails({ bodyType: v })} />
      <TextInput style={styles.input} placeholder="Barva" value={details.color} onChangeText={(v) => setDetails({ color: v })} />
      <TextInput style={styles.input} placeholder="Stav (EXCELLENT/GOOD/FAIR)" value={details.condition} onChangeText={(v) => setDetails({ condition: v })} />
      <TextInput style={styles.input} placeholder="Město *" value={details.city} onChangeText={(v) => setDetails({ city: v })} />

      <View style={styles.buttons}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>Zpět</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.nextBtn} onPress={() => router.push("/(broker)/vehicles/new/equipment")}>
          <Text style={styles.nextBtnText}>Další</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  content: { paddingHorizontal: 24, paddingTop: 80, paddingBottom: 40 },
  stepLabel: { fontSize: 12, color: "#9ca3af", textTransform: "uppercase", marginBottom: 8 },
  title: { fontSize: 24, fontWeight: "700", marginBottom: 24 },
  input: {
    borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 12,
    paddingHorizontal: 16, paddingVertical: 14, fontSize: 16, marginBottom: 12, backgroundColor: "#f9fafb",
  },
  buttons: { flexDirection: "row", gap: 12, marginTop: 20 },
  backBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, backgroundColor: "#f3f4f6", alignItems: "center" },
  backBtnText: { fontSize: 16, fontWeight: "600", color: "#374151" },
  nextBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, backgroundColor: colors.primary, alignItems: "center" },
  nextBtnText: { fontSize: 16, fontWeight: "600", color: "#fff" },
});

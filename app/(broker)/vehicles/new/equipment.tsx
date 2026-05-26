import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { router } from "expo-router";
import { useVehicleWizardStore } from "@/src/stores/vehicleWizard";
import { colors } from "@/src/theme/colors";

const EQUIPMENT_OPTIONS = [
  "Klimatizace", "Tempomat", "Navigace", "Parkovací senzory", "Kamera",
  "Vyhřívaná sedadla", "Kožené sedadla", "Panoramatická střecha", "LED světla",
  "Bluetooth", "Apple CarPlay", "Android Auto", "Keyless", "Střešní okno",
  "Tažné zařízení", "Xenony", "Elektrická sedadla", "Vyhřívaný volant",
  "Head-up display", "Adaptivní tempomat", "Nezávislé topení", "360° kamera",
];

export default function EquipmentStep() {
  const { equipment, setEquipment } = useVehicleWizardStore();
  const [search, setSearch] = useState("");

  const filtered = search
    ? EQUIPMENT_OPTIONS.filter((e) => e.toLowerCase().includes(search.toLowerCase()))
    : EQUIPMENT_OPTIONS;

  const toggle = (item: string) => {
    if (equipment.includes(item)) {
      setEquipment(equipment.filter((e) => e !== item));
    } else {
      setEquipment([...equipment, item]);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.stepLabel}>Krok 6 / 8</Text>
      <Text style={styles.title}>Výbava ({equipment.length})</Text>

      <TextInput
        style={styles.searchInput}
        placeholder="Hledat výbavu..."
        value={search}
        onChangeText={setSearch}
      />

      <View style={styles.chips}>
        {filtered.map((item) => (
          <TouchableOpacity
            key={item}
            style={[styles.chip, equipment.includes(item) && styles.chipActive]}
            onPress={() => toggle(item)}
          >
            <Text style={[styles.chipText, equipment.includes(item) && styles.chipTextActive]}>
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.buttons}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>Zpět</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.nextBtn} onPress={() => router.push("/(broker)/vehicles/new/pricing")}>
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
  title: { fontSize: 24, fontWeight: "700", marginBottom: 16 },
  searchInput: {
    borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 12,
    paddingHorizontal: 16, paddingVertical: 12, fontSize: 16, marginBottom: 16, backgroundColor: "#f9fafb",
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: "#f3f4f6" },
  chipActive: { backgroundColor: colors.primary },
  chipText: { fontSize: 14, color: "#374151" },
  chipTextActive: { color: "#fff", fontWeight: "500" },
  buttons: { flexDirection: "row", gap: 12, marginTop: 32 },
  backBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, backgroundColor: "#f3f4f6", alignItems: "center" },
  backBtnText: { fontSize: 16, fontWeight: "600", color: "#374151" },
  nextBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, backgroundColor: colors.primary, alignItems: "center" },
  nextBtnText: { fontSize: 16, fontWeight: "600", color: "#fff" },
});

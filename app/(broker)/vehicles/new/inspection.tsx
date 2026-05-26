import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Switch } from "react-native";
import { router } from "expo-router";
import { useVehicleWizardStore } from "@/src/stores/vehicleWizard";
import { colors } from "@/src/theme/colors";

function CheckItem({ label, value, onToggle }: { label: string; value: boolean; onToggle: () => void }) {
  return (
    <View style={styles.checkItem}>
      <Text style={styles.checkLabel}>{label}</Text>
      <Switch value={value} onValueChange={onToggle} trackColor={{ true: colors.primary }} />
    </View>
  );
}

export default function InspectionStep() {
  const { inspection, setInspection } = useVehicleWizardStore();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.stepLabel}>Krok 3 / 8</Text>
      <Text style={styles.title}>Kontrola dokumentů</Text>

      <CheckItem label="Technický průkaz" value={inspection.hasRegistrationDoc} onToggle={() => setInspection({ hasRegistrationDoc: !inspection.hasRegistrationDoc })} />
      <CheckItem label="Servisní knížka" value={inspection.hasServiceBook} onToggle={() => setInspection({ hasServiceBook: !inspection.hasServiceBook })} />
      <CheckItem label="Platná STK" value={inspection.hasStkValid} onToggle={() => setInspection({ hasStkValid: !inspection.hasStkValid })} />
      <CheckItem label="Klíče (2 sady)" value={inspection.hasKeys} onToggle={() => setInspection({ hasKeys: !inspection.hasKeys })} />
      <CheckItem label="Rezervní kolo" value={inspection.hasSpareWheel} onToggle={() => setInspection({ hasSpareWheel: !inspection.hasSpareWheel })} />

      <View style={styles.buttons}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>Zpět</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.nextBtn} onPress={() => router.push("/(broker)/vehicles/new/photos")}>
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
  checkItem: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: "#f3f4f6",
  },
  checkLabel: { fontSize: 16 },
  buttons: { flexDirection: "row", gap: 12, marginTop: 32, marginBottom: 40 },
  backBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, backgroundColor: "#f3f4f6", alignItems: "center" },
  backBtnText: { fontSize: 16, fontWeight: "600", color: "#374151" },
  nextBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, backgroundColor: colors.primary, alignItems: "center" },
  nextBtnText: { fontSize: 16, fontWeight: "600", color: "#fff" },
});

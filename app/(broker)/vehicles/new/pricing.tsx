import { View, Text, TextInput, TouchableOpacity, StyleSheet, Switch } from "react-native";
import { router } from "expo-router";
import { useVehicleWizardStore } from "@/src/stores/vehicleWizard";
import { colors } from "@/src/theme/colors";

export default function PricingStep() {
  const { pricing, setPricing } = useVehicleWizardStore();

  const commission = pricing.price ? Math.max(pricing.price * 0.05, 25000) : 0;

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.stepLabel}>Krok 7 / 8</Text>
        <Text style={styles.title}>Cena</Text>

        <TextInput
          style={styles.priceInput}
          placeholder="Prodejní cena (Kč)"
          value={pricing.price?.toString() || ""}
          onChangeText={(v) => setPricing({ ...pricing, price: parseInt(v) || null })}
          keyboardType="numeric"
        />

        <View style={styles.row}>
          <Text style={styles.rowLabel}>Cena k jednání</Text>
          <Switch
            value={pricing.negotiable}
            onValueChange={(v) => setPricing({ ...pricing, negotiable: v })}
            trackColor={{ true: colors.primary }}
          />
        </View>

        {pricing.price && pricing.price > 0 && (
          <View style={styles.commissionCard}>
            <Text style={styles.commissionLabel}>Odhadovaná provize</Text>
            <Text style={styles.commissionValue}>
              {new Intl.NumberFormat("cs-CZ", { style: "currency", currency: "CZK", maximumFractionDigits: 0 }).format(commission)}
            </Text>
            <Text style={styles.commissionNote}>5% z prodejní ceny, min. 25 000 Kč</Text>
          </View>
        )}
      </View>

      <View style={styles.buttons}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>Zpět</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.nextBtn} onPress={() => router.push("/(broker)/vehicles/new/review")}>
          <Text style={styles.nextBtnText}>Souhrn</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  content: { flex: 1, paddingHorizontal: 24, paddingTop: 80 },
  stepLabel: { fontSize: 12, color: "#9ca3af", textTransform: "uppercase", marginBottom: 8 },
  title: { fontSize: 24, fontWeight: "700", marginBottom: 24 },
  priceInput: {
    borderWidth: 2, borderColor: "#e5e7eb", borderRadius: 12,
    paddingHorizontal: 16, paddingVertical: 16, fontSize: 24, textAlign: "center", fontWeight: "700",
  },
  row: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    marginTop: 20, paddingVertical: 12,
  },
  rowLabel: { fontSize: 16 },
  commissionCard: {
    marginTop: 24, padding: 20, backgroundColor: "#FFF7ED", borderRadius: 12,
  },
  commissionLabel: { fontSize: 12, color: "#9ca3af", textTransform: "uppercase" },
  commissionValue: { fontSize: 24, fontWeight: "700", color: colors.primary, marginTop: 4 },
  commissionNote: { fontSize: 12, color: "#6b7280", marginTop: 4 },
  buttons: {
    flexDirection: "row", gap: 12, paddingHorizontal: 24, paddingBottom: 32,
  },
  backBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, backgroundColor: "#f3f4f6", alignItems: "center" },
  backBtnText: { fontSize: 16, fontWeight: "600", color: "#374151" },
  nextBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, backgroundColor: colors.primary, alignItems: "center" },
  nextBtnText: { fontSize: 16, fontWeight: "600", color: "#fff" },
});

import {
  View, Text, ScrollView, TextInput, TouchableOpacity, Alert, StyleSheet,
} from "react-native";
import { router } from "expo-router";
import { useState } from "react";
import { useCreateOpportunity } from "@/src/hooks/useMarketplace";
import { CONDITION_OPTIONS } from "@/src/api/marketplace";
import { colors } from "@/src/theme/colors";

export default function CreateOpportunityScreen() {
  const createMutation = useCreateOpportunity();

  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [mileage, setMileage] = useState("");
  const [vin, setVin] = useState("");
  const [condition, setCondition] = useState("GOOD");
  const [purchasePrice, setPurchasePrice] = useState("");
  const [repairCost, setRepairCost] = useState("");
  const [estimatedSalePrice, setEstimatedSalePrice] = useState("");
  const [repairDescription, setRepairDescription] = useState("");

  const numPurchase = Number(purchasePrice) || 0;
  const numRepair = Number(repairCost) || 0;
  const numSale = Number(estimatedSalePrice) || 0;
  const totalNeeded = numPurchase + numRepair;
  const expectedProfit = numSale - totalNeeded;
  const roi = totalNeeded > 0 ? Math.round((expectedProfit / totalNeeded) * 100) : 0;

  const handleSubmit = () => {
    if (!brand || !model || !year || !mileage || !purchasePrice || !repairCost || !estimatedSalePrice) {
      return Alert.alert("Chyba", "Vyplňte všechna povinná pole");
    }

    createMutation.mutate(
      {
        brand,
        model,
        year: Number(year),
        mileage: Number(mileage),
        vin: vin || undefined,
        condition,
        purchasePrice: Number(purchasePrice) * 100,
        repairCost: Number(repairCost) * 100,
        estimatedSalePrice: Number(estimatedSalePrice) * 100,
        repairDescription: repairDescription || undefined,
      },
      {
        onSuccess: () => {
          Alert.alert("Odesláno", "Příležitost čeká na schválení.", [
            { text: "OK", onPress: () => router.back() },
          ]);
        },
        onError: () => Alert.alert("Chyba", "Nepodařilo se vytvořit příležitost"),
      },
    );
  };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.cancelText}>Zrušit</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Nová příležitost</Text>
        <View style={{ width: 50 }} />
      </View>

      {/* Vehicle Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Vozidlo</Text>

        <Text style={styles.label}>Značka *</Text>
        <TextInput style={styles.input} value={brand} onChangeText={setBrand} placeholder="např. BMW" />

        <Text style={styles.label}>Model *</Text>
        <TextInput style={styles.input} value={model} onChangeText={setModel} placeholder="např. 3 Series" />

        <Text style={styles.label}>Rok *</Text>
        <TextInput style={styles.input} value={year} onChangeText={setYear} keyboardType="numeric" placeholder="2020" />

        <Text style={styles.label}>Nájezd (km) *</Text>
        <TextInput style={styles.input} value={mileage} onChangeText={setMileage} keyboardType="numeric" placeholder="120000" />

        <Text style={styles.label}>VIN</Text>
        <TextInput style={styles.input} value={vin} onChangeText={setVin} autoCapitalize="characters" placeholder="Volitelné" />

        <Text style={styles.label}>Stav</Text>
        <View style={styles.chipRow}>
          {CONDITION_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.key}
              style={[styles.chip, condition === opt.key && styles.chipActive]}
              onPress={() => setCondition(opt.key)}
            >
              <Text style={[styles.chipText, condition === opt.key && styles.chipTextActive]}>{opt.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Finance Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Finance</Text>

        <Text style={styles.label}>Nákupní cena (Kč) *</Text>
        <TextInput style={styles.input} value={purchasePrice} onChangeText={setPurchasePrice} keyboardType="numeric" placeholder="350000" />

        <Text style={styles.label}>Náklady na opravu (Kč) *</Text>
        <TextInput style={styles.input} value={repairCost} onChangeText={setRepairCost} keyboardType="numeric" placeholder="80000" />

        <Text style={styles.label}>Odhadovaná prodejní cena (Kč) *</Text>
        <TextInput style={styles.input} value={estimatedSalePrice} onChangeText={setEstimatedSalePrice} keyboardType="numeric" placeholder="520000" />

        {totalNeeded > 0 && (
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Celkem potřeba:</Text>
              <Text style={styles.summaryValue}>{totalNeeded.toLocaleString("cs-CZ")} Kč</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Očekávaný zisk:</Text>
              <Text style={[styles.summaryValue, { color: expectedProfit > 0 ? colors.success : colors.error }]}>
                {expectedProfit.toLocaleString("cs-CZ")} Kč
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>ROI:</Text>
              <Text style={[styles.summaryValue, { color: roi > 0 ? colors.success : colors.error }]}>{roi}%</Text>
            </View>
          </View>
        )}
      </View>

      {/* Repair Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Oprava</Text>
        <TextInput
          style={[styles.input, { height: 100, textAlignVertical: "top" }]}
          value={repairDescription}
          onChangeText={setRepairDescription}
          multiline
          placeholder="Popis plánované opravy..."
        />
      </View>

      {/* Submit */}
      <View style={styles.section}>
        <TouchableOpacity
          style={[styles.submitBtn, createMutation.isPending && { opacity: 0.5 }]}
          onPress={handleSubmit}
          disabled={createMutation.isPending}
        >
          <Text style={styles.submitBtnText}>
            {createMutation.isPending ? "Odesílám..." : "Odeslat ke schválení"}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingTop: 60, paddingHorizontal: 24, paddingBottom: 16,
  },
  cancelText: { fontSize: 16, color: colors.primary },
  title: { fontSize: 18, fontWeight: "700", color: colors.text },
  section: { paddingHorizontal: 24, marginTop: 16 },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: colors.text, marginBottom: 12 },
  label: { fontSize: 14, fontWeight: "600", color: colors.text, marginTop: 10, marginBottom: 6 },
  input: {
    borderWidth: 1, borderColor: colors.border, borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 15,
    color: colors.text, backgroundColor: colors.surface,
  },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 13, fontWeight: "600", color: colors.textSecondary },
  chipTextActive: { color: "#fff" },
  summaryCard: {
    marginTop: 16, backgroundColor: colors.surface, borderRadius: 12,
    padding: 16, borderWidth: 1, borderColor: colors.border,
  },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  summaryLabel: { fontSize: 14, color: colors.textSecondary },
  summaryValue: { fontSize: 14, fontWeight: "700", color: colors.text },
  submitBtn: { backgroundColor: colors.primary, paddingVertical: 16, borderRadius: 12, alignItems: "center" },
  submitBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});

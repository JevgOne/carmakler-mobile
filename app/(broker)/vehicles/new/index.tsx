import { useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform } from "react-native";
import { router } from "expo-router";
import { useVehicleWizardStore } from "@/src/stores/vehicleWizard";
import { apiClient } from "@/src/api/client";
import { colors } from "@/src/theme/colors";
import { useState } from "react";

export default function VinStep() {
  const { vin, setVin, setVinData, setDetails, reset } = useVehicleWizardStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => { reset(); }, []);

  const handleDecode = async () => {
    if (vin.length < 17) {
      setError("VIN musí mít 17 znaků");
      return;
    }
    setLoading(true);
    setError("");

    try {
      const data = await apiClient.post<any>("/api/vin/decode", { vin });
      setVinData(data);
      setDetails({
        brand: data.brand || "",
        model: data.model || "",
        year: data.year || null,
        fuelType: data.fuelType || "",
        enginePower: data.enginePower || null,
        bodyType: data.bodyType || "",
        transmission: data.transmission || "",
      });
      router.push("/(broker)/vehicles/new/contact");
    } catch (err: any) {
      setError(err.error || "Nepodařilo se dekódovat VIN");
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = () => {
    router.push("/(broker)/vehicles/new/contact");
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <View style={styles.content}>
        <TouchableOpacity style={styles.closeBtn} onPress={() => router.back()}>
          <Text style={styles.closeBtnText}>✕</Text>
        </TouchableOpacity>

        <Text style={styles.stepLabel}>Krok 1 / 8</Text>
        <Text style={styles.title}>VIN vozidla</Text>
        <Text style={styles.subtitle}>Zadejte VIN pro automatické doplnění údajů</Text>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <TextInput
          style={styles.vinInput}
          placeholder="např. WVWZZZ3CZWE123456"
          value={vin}
          onChangeText={setVin}
          autoCapitalize="characters"
          maxLength={17}
        />

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleDecode}
          disabled={loading}
        >
          <Text style={styles.buttonText}>{loading ? "Dekóduji..." : "Dekódovat VIN"}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.skipLink} onPress={handleSkip}>
          <Text style={styles.skipText}>Přeskočit — zadat ručně</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  content: { flex: 1, justifyContent: "center", paddingHorizontal: 24 },
  closeBtn: { position: "absolute", top: 56, right: 24 },
  closeBtnText: { fontSize: 20, color: "#6b7280" },
  stepLabel: { fontSize: 12, color: "#9ca3af", textTransform: "uppercase", marginBottom: 8 },
  title: { fontSize: 28, fontWeight: "700", marginBottom: 8 },
  subtitle: { fontSize: 14, color: "#6b7280", marginBottom: 24 },
  error: { color: "#ef4444", marginBottom: 12, fontSize: 14 },
  vinInput: {
    borderWidth: 2, borderColor: "#e5e7eb", borderRadius: 12,
    paddingHorizontal: 16, paddingVertical: 16, fontSize: 18,
    fontFamily: "monospace", textAlign: "center", letterSpacing: 2,
  },
  button: {
    backgroundColor: colors.primary, borderRadius: 12, paddingVertical: 16, marginTop: 20,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: "#fff", textAlign: "center", fontSize: 16, fontWeight: "600" },
  skipLink: { marginTop: 16, alignItems: "center" },
  skipText: { color: "#6b7280", fontSize: 14 },
});

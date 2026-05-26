import { useState } from "react";
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert } from "react-native";
import { router } from "expo-router";
import { useVehicleWizardStore } from "@/src/stores/vehicleWizard";
import { apiClient } from "@/src/api/client";
import { colors } from "@/src/theme/colors";
import { useQueryClient } from "@tanstack/react-query";

export default function ReviewStep() {
  const wizard = useVehicleWizardStore();
  const [submitting, setSubmitting] = useState(false);
  const queryClient = useQueryClient();

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      // Upload photos to Cloudinary first
      const uploadedUrls: string[] = [];
      for (const photo of wizard.photos) {
        if (photo.cloudinaryUrl) {
          uploadedUrls.push(photo.cloudinaryUrl);
        } else {
          const formData = new FormData();
          formData.append("file", { uri: photo.uri, type: "image/jpeg", name: "photo.jpg" } as any);
          const result = await apiClient.request<{ url: string }>("/api/upload", {
            method: "POST",
            headers: {},
            body: formData,
          });
          uploadedUrls.push(result.url);
        }
      }

      // Create vehicle
      const vehicleData = {
        vin: wizard.vin,
        brand: wizard.details.brand,
        model: wizard.details.model,
        variant: wizard.details.variant || undefined,
        year: wizard.details.year,
        mileage: wizard.details.mileage,
        fuelType: wizard.details.fuelType,
        transmission: wizard.details.transmission,
        enginePower: wizard.details.enginePower || undefined,
        bodyType: wizard.details.bodyType || undefined,
        color: wizard.details.color || undefined,
        condition: wizard.details.condition,
        city: wizard.details.city || wizard.contact.city,
        price: wizard.pricing.price,
        priceNegotiable: wizard.pricing.negotiable,
        equipment: JSON.stringify(wizard.equipment),
        sellerName: wizard.contact.name,
        sellerPhone: wizard.contact.phone,
        sellerEmail: wizard.contact.email || undefined,
        leadId: wizard.leadId || undefined,
      };

      const result = await apiClient.post<{ vehicle: { id: string } }>("/api/vehicles", vehicleData);

      // Attach images
      if (uploadedUrls.length > 0) {
        await apiClient.post(`/api/vehicles/${result.vehicle.id}/images`, {
          images: uploadedUrls.map((url, i) => ({
            url,
            isPrimary: wizard.photos[i]?.isPrimary ?? i === 0,
            order: i,
          })),
        });
      }

      queryClient.invalidateQueries({ queryKey: ["broker", "vehicles"] });
      wizard.reset();
      Alert.alert("Hotovo", "Vozidlo bylo vytvořeno a odesláno ke schválení.", [
        { text: "OK", onPress: () => router.replace("/(broker)/vehicles") },
      ]);
    } catch (err: any) {
      Alert.alert("Chyba", err.error || "Nepodařilo se vytvořit vozidlo");
    } finally {
      setSubmitting(false);
    }
  };

  const formatPrice = (price: number | null) =>
    price ? new Intl.NumberFormat("cs-CZ", { style: "currency", currency: "CZK", maximumFractionDigits: 0 }).format(price) : "—";

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.stepLabel}>Krok 8 / 8</Text>
      <Text style={styles.title}>Souhrn</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Vozidlo</Text>
        <Text style={styles.detail}>{wizard.details.brand} {wizard.details.model} {wizard.details.variant}</Text>
        <Text style={styles.detailSub}>{wizard.details.year} • {wizard.details.mileage?.toLocaleString("cs-CZ")} km • {wizard.details.fuelType}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>VIN</Text>
        <Text style={styles.detail}>{wizard.vin || "Nezadáno"}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Prodejce</Text>
        <Text style={styles.detail}>{wizard.contact.name}</Text>
        <Text style={styles.detailSub}>{wizard.contact.phone}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Fotky</Text>
        <Text style={styles.detail}>{wizard.photos.length} fotografií</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Výbava</Text>
        <Text style={styles.detail}>{wizard.equipment.length} položek</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Cena</Text>
        <Text style={styles.priceText}>{formatPrice(wizard.pricing.price)}</Text>
      </View>

      <View style={styles.buttons}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>Zpět</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={submitting}
        >
          <Text style={styles.submitBtnText}>{submitting ? "Odesílám..." : "Odeslat ke schválení"}</Text>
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
  section: { marginBottom: 20, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: "#f3f4f6" },
  sectionTitle: { fontSize: 12, color: "#9ca3af", textTransform: "uppercase", marginBottom: 4 },
  detail: { fontSize: 16, fontWeight: "500" },
  detailSub: { fontSize: 14, color: "#6b7280", marginTop: 2 },
  priceText: { fontSize: 22, fontWeight: "700", color: colors.primary },
  buttons: { flexDirection: "row", gap: 12, marginTop: 24 },
  backBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, backgroundColor: "#f3f4f6", alignItems: "center" },
  backBtnText: { fontSize: 16, fontWeight: "600", color: "#374151" },
  submitBtn: { flex: 2, paddingVertical: 14, borderRadius: 12, backgroundColor: colors.primary, alignItems: "center" },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnText: { fontSize: 16, fontWeight: "600", color: "#fff" },
});

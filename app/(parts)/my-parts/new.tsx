import { View, Text, ScrollView, TextInput, TouchableOpacity, Image, Alert, StyleSheet } from "react-native";
import { router } from "expo-router";
import { useState } from "react";
import * as ImagePicker from "expo-image-picker";
import { usePartWizardStore, type WizardPhoto } from "@/src/stores/partWizard";
import { useCreatePart } from "@/src/hooks/useParts";
import {
  CATEGORY_LABELS, CONDITION_LABELS,
  type PartCategory, type PartCondition,
} from "@/src/api/parts";
import { API_URL } from "@/src/utils/constants";
import { colors } from "@/src/theme/colors";

const CATEGORIES = Object.keys(CATEGORY_LABELS) as PartCategory[];
const CONDITIONS = Object.keys(CONDITION_LABELS) as PartCondition[];

export default function AddPartWizard() {
  const store = usePartWizardStore();
  const createMutation = useCreatePart();
  const [uploading, setUploading] = useState(false);

  const pickImages = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
    });
    if (!result.canceled) {
      const newPhotos: WizardPhoto[] = result.assets.map((a, i) => ({
        uri: a.uri,
        isPrimary: store.photos.length === 0 && i === 0,
      }));
      store.setPhotos([...store.photos, ...newPhotos]);
    }
  };

  const takePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) return;
    const result = await ImagePicker.launchCameraAsync({ quality: 0.8 });
    if (!result.canceled) {
      const photo: WizardPhoto = {
        uri: result.assets[0].uri,
        isPrimary: store.photos.length === 0,
      };
      store.setPhotos([...store.photos, photo]);
    }
  };

  const removePhoto = (index: number) => {
    const updated = store.photos.filter((_, i) => i !== index);
    if (updated.length > 0 && !updated.some((p) => p.isPrimary)) {
      updated[0].isPrimary = true;
    }
    store.setPhotos(updated);
  };

  const setPrimary = (index: number) => {
    const updated = store.photos.map((p, i) => ({ ...p, isPrimary: i === index }));
    store.setPhotos(updated);
  };

  const uploadPhotos = async (): Promise<{ url: string; order: number; isPrimary: boolean }[]> => {
    const results: { url: string; order: number; isPrimary: boolean }[] = [];
    for (let i = 0; i < store.photos.length; i++) {
      const photo = store.photos[i];
      if (photo.cloudinaryUrl) {
        results.push({ url: photo.cloudinaryUrl, order: i, isPrimary: photo.isPrimary });
        continue;
      }
      const formData = new FormData();
      const filename = photo.uri.split("/").pop() || "photo.jpg";
      formData.append("file", { uri: photo.uri, name: filename, type: "image/jpeg" } as unknown as Blob);
      formData.append("upload_preset", "parts");

      const response = await fetch(`${API_URL}/api/upload`, {
        method: "POST",
        body: formData,
        headers: { Authorization: `Bearer ${await getToken()}` },
      });
      const data = await response.json();
      if (data.url) {
        results.push({ url: data.url, order: i, isPrimary: photo.isPrimary });
      }
    }
    return results;
  };

  const handleSubmit = async () => {
    if (store.photos.length === 0) {
      Alert.alert("Přidejte alespoň 1 fotku");
      return;
    }
    if (!store.name.trim()) {
      Alert.alert("Vyplňte název dílu");
      return;
    }
    if (!store.price || parseInt(store.price) <= 0) {
      Alert.alert("Vyplňte cenu");
      return;
    }

    setUploading(true);
    try {
      const images = await uploadPhotos();
      await createMutation.mutateAsync({
        name: store.name.trim(),
        category: store.category,
        condition: store.condition,
        price: Math.round(parseFloat(store.price) * 100),
        description: store.description || undefined,
        oemNumber: store.oemNumber || undefined,
        partNumber: store.partNumber || undefined,
        manufacturer: store.manufacturer || undefined,
        warranty: store.warranty || undefined,
        stock: parseInt(store.stock) || 1,
        vatIncluded: store.vatIncluded,
        weight: store.weight ? parseFloat(store.weight) : undefined,
        dimensions: store.dimensions || undefined,
        compatibleBrands: store.compatibleBrands.length > 0 ? store.compatibleBrands : undefined,
        compatibleModels: store.compatibleModels.length > 0 ? store.compatibleModels : undefined,
        compatibleYearFrom: store.compatibleYearFrom ? parseInt(store.compatibleYearFrom) : undefined,
        compatibleYearTo: store.compatibleYearTo ? parseInt(store.compatibleYearTo) : undefined,
        universalFit: store.universalFit,
        images,
      });
      store.reset();
      router.back();
      Alert.alert("Díl byl přidán!");
    } catch (e: unknown) {
      const msg = (e as { error?: string })?.error || "Nepodařilo se vytvořit díl";
      Alert.alert("Chyba", msg);
    } finally {
      setUploading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Step Indicator */}
      <View style={styles.stepBar}>
        <TouchableOpacity style={styles.closeButton} onPress={() => { store.reset(); router.back(); }}>
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>
        <View style={styles.steps}>
          {[1, 2, 3].map((s) => (
            <View key={s} style={[styles.stepDot, s === store.step && styles.stepDotActive, s < store.step && styles.stepDotDone]} />
          ))}
        </View>
        <Text style={styles.stepLabel}>
          {store.step === 1 ? "Fotky" : store.step === 2 ? "Detaily" : "Cena"}
        </Text>
      </View>

      <ScrollView style={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* STEP 1: Photos */}
        {store.step === 1 && (
          <View>
            <Text style={styles.sectionTitle}>Fotografie dílu</Text>
            <Text style={styles.hint}>Přidejte alespoň 1 fotku. Klepnutím nastavíte hlavní.</Text>

            <View style={styles.photoGrid}>
              {store.photos.map((photo, i) => (
                <TouchableOpacity key={i} style={styles.photoItem} onPress={() => setPrimary(i)}>
                  <Image source={{ uri: photo.uri }} style={styles.photoImage} />
                  {photo.isPrimary && (
                    <View style={styles.primaryBadge}><Text style={styles.primaryText}>Hlavní</Text></View>
                  )}
                  <TouchableOpacity style={styles.removePhoto} onPress={() => removePhoto(i)}>
                    <Text style={styles.removePhotoText}>✕</Text>
                  </TouchableOpacity>
                </TouchableOpacity>
              ))}
              <TouchableOpacity style={styles.addPhotoButton} onPress={pickImages}>
                <Text style={styles.addPhotoIcon}>+</Text>
                <Text style={styles.addPhotoText}>Galerie</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.addPhotoButton} onPress={takePhoto}>
                <Text style={styles.addPhotoIcon}>📷</Text>
                <Text style={styles.addPhotoText}>Fotit</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* STEP 2: Details */}
        {store.step === 2 && (
          <View>
            <Text style={styles.sectionTitle}>Informace o dílu</Text>

            <Text style={styles.label}>Název *</Text>
            <TextInput
              style={styles.input}
              value={store.name}
              onChangeText={(v) => store.updateField("name", v)}
              placeholder="např. Turbo Garrett GT1749V"
            />

            <Text style={styles.label}>Kategorie</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.chip, store.category === cat && styles.chipActive]}
                  onPress={() => store.updateField("category", cat)}
                >
                  <Text style={[styles.chipText, store.category === cat && styles.chipTextActive]}>
                    {CATEGORY_LABELS[cat]}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.label}>Stav</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
              {CONDITIONS.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[styles.chip, store.condition === c && styles.chipActive]}
                  onPress={() => store.updateField("condition", c)}
                >
                  <Text style={[styles.chipText, store.condition === c && styles.chipTextActive]}>
                    {CONDITION_LABELS[c]}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.label}>Popis</Text>
            <TextInput
              style={[styles.input, { height: 80, textAlignVertical: "top" }]}
              value={store.description}
              onChangeText={(v) => store.updateField("description", v)}
              multiline
              placeholder="Popis dílu..."
            />

            <Text style={styles.label}>OEM číslo</Text>
            <TextInput style={styles.input} value={store.oemNumber} onChangeText={(v) => store.updateField("oemNumber", v)} placeholder="např. 03G253010J" />

            <Text style={styles.label}>Katalogové číslo</Text>
            <TextInput style={styles.input} value={store.partNumber} onChangeText={(v) => store.updateField("partNumber", v)} />

            <Text style={styles.label}>Výrobce</Text>
            <TextInput style={styles.input} value={store.manufacturer} onChangeText={(v) => store.updateField("manufacturer", v)} placeholder="např. Bosch, Valeo..." />

            <TouchableOpacity
              style={styles.checkboxRow}
              onPress={() => store.updateField("universalFit", !store.universalFit)}
            >
              <View style={[styles.checkbox, store.universalFit && styles.checkboxActive]}>
                {store.universalFit && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.checkboxLabel}>Univerzální díl (pasuje na vše)</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* STEP 3: Pricing */}
        {store.step === 3 && (
          <View>
            <Text style={styles.sectionTitle}>Cena a skladem</Text>

            <Text style={styles.label}>Cena (Kč) *</Text>
            <TextInput
              style={styles.input}
              value={store.price}
              onChangeText={(v) => store.updateField("price", v)}
              keyboardType="numeric"
              placeholder="0"
            />

            <TouchableOpacity
              style={styles.checkboxRow}
              onPress={() => store.updateField("vatIncluded", !store.vatIncluded)}
            >
              <View style={[styles.checkbox, store.vatIncluded && styles.checkboxActive]}>
                {store.vatIncluded && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.checkboxLabel}>Cena vč. DPH</Text>
            </TouchableOpacity>

            <Text style={styles.label}>Počet kusů</Text>
            <TextInput
              style={styles.input}
              value={store.stock}
              onChangeText={(v) => store.updateField("stock", v)}
              keyboardType="numeric"
            />

            <Text style={styles.label}>Záruka</Text>
            <TextInput
              style={styles.input}
              value={store.warranty}
              onChangeText={(v) => store.updateField("warranty", v)}
              placeholder="např. 6 měsíců"
            />

            <Text style={styles.label}>Hmotnost (kg)</Text>
            <TextInput
              style={styles.input}
              value={store.weight}
              onChangeText={(v) => store.updateField("weight", v)}
              keyboardType="numeric"
            />

            <Text style={styles.label}>Rozměry</Text>
            <TextInput
              style={styles.input}
              value={store.dimensions}
              onChangeText={(v) => store.updateField("dimensions", v)}
              placeholder="š × v × h cm"
            />
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Navigation Buttons */}
      <View style={styles.navBar}>
        {store.step > 1 ? (
          <TouchableOpacity style={styles.navButtonSecondary} onPress={() => store.setStep(store.step - 1)}>
            <Text style={styles.navButtonSecondaryText}>← Zpět</Text>
          </TouchableOpacity>
        ) : <View />}

        {store.step < 3 ? (
          <TouchableOpacity
            style={styles.navButtonPrimary}
            onPress={() => {
              if (store.step === 1 && store.photos.length === 0) {
                Alert.alert("Přidejte alespoň 1 fotku");
                return;
              }
              if (store.step === 2 && !store.name.trim()) {
                Alert.alert("Vyplňte název dílu");
                return;
              }
              store.setStep(store.step + 1);
            }}
          >
            <Text style={styles.navButtonPrimaryText}>Další →</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.navButtonPrimary, (uploading || createMutation.isPending) && { opacity: 0.5 }]}
            onPress={handleSubmit}
            disabled={uploading || createMutation.isPending}
          >
            <Text style={styles.navButtonPrimaryText}>
              {uploading ? "Nahrávám fotky..." : createMutation.isPending ? "Ukládám..." : "Vytvořit díl"}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

async function getToken(): Promise<string> {
  const { storage } = await import("@/src/utils/storage");
  return (await storage.getAccessToken()) ?? "";
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  stepBar: { paddingTop: 56, paddingHorizontal: 24, paddingBottom: 12, flexDirection: "row", alignItems: "center", gap: 12 },
  closeButton: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center" },
  closeText: { fontSize: 16, color: colors.textSecondary },
  steps: { flexDirection: "row", gap: 8, flex: 1, justifyContent: "center" },
  stepDot: { width: 32, height: 4, borderRadius: 2, backgroundColor: colors.border },
  stepDotActive: { backgroundColor: colors.primary },
  stepDotDone: { backgroundColor: colors.success },
  stepLabel: { fontSize: 14, fontWeight: "600", color: colors.text, width: 60, textAlign: "right" },
  scrollContent: { flex: 1, paddingHorizontal: 24 },
  sectionTitle: { fontSize: 20, fontWeight: "700", color: colors.text, marginBottom: 8, marginTop: 8 },
  hint: { fontSize: 13, color: colors.textSecondary, marginBottom: 16 },
  photoGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  photoItem: { width: 100, height: 100, borderRadius: 12, overflow: "hidden" },
  photoImage: { width: "100%", height: "100%", borderRadius: 12 },
  primaryBadge: {
    position: "absolute", bottom: 4, left: 4, backgroundColor: colors.primary,
    paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4,
  },
  primaryText: { fontSize: 10, color: "#fff", fontWeight: "700" },
  removePhoto: {
    position: "absolute", top: 4, right: 4, width: 22, height: 22,
    borderRadius: 11, backgroundColor: "rgba(0,0,0,0.5)", alignItems: "center", justifyContent: "center",
  },
  removePhotoText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  addPhotoButton: {
    width: 100, height: 100, borderRadius: 12, borderWidth: 2, borderStyle: "dashed",
    borderColor: colors.border, alignItems: "center", justifyContent: "center",
  },
  addPhotoIcon: { fontSize: 24, marginBottom: 4 },
  addPhotoText: { fontSize: 11, color: colors.textSecondary },
  label: { fontSize: 14, fontWeight: "600", color: colors.text, marginTop: 16, marginBottom: 6 },
  input: {
    borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingHorizontal: 14,
    paddingVertical: 12, fontSize: 15, color: colors.text, backgroundColor: colors.surface,
  },
  chipScroll: { marginBottom: 4 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: colors.surface, marginRight: 8, borderWidth: 1, borderColor: colors.border },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 13, fontWeight: "600", color: colors.textSecondary },
  chipTextActive: { color: "#fff" },
  checkboxRow: { flexDirection: "row", alignItems: "center", marginTop: 16, gap: 10 },
  checkbox: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: colors.border, alignItems: "center", justifyContent: "center" },
  checkboxActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  checkmark: { color: "#fff", fontWeight: "700", fontSize: 14 },
  checkboxLabel: { fontSize: 14, color: colors.text },
  navBar: {
    flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 24, paddingVertical: 12,
    borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: "#fff",
  },
  navButtonSecondary: { paddingHorizontal: 20, paddingVertical: 14 },
  navButtonSecondaryText: { fontSize: 15, color: colors.primary, fontWeight: "600" },
  navButtonPrimary: { backgroundColor: colors.primary, paddingHorizontal: 24, paddingVertical: 14, borderRadius: 12 },
  navButtonPrimaryText: { color: "#fff", fontSize: 15, fontWeight: "700" },
});

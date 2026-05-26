import { View, Text, TouchableOpacity, Image, FlatList, StyleSheet, Alert } from "react-native";
import { router } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { useVehicleWizardStore } from "@/src/stores/vehicleWizard";
import { colors } from "@/src/theme/colors";

export default function PhotosStep() {
  const { photos, setPhotos } = useVehicleWizardStore();

  const pickImages = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets) {
      const newPhotos = result.assets.map((asset, i) => ({
        uri: asset.uri,
        isPrimary: photos.length === 0 && i === 0,
      }));
      setPhotos([...photos, ...newPhotos]);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Oprávnění", "Povolte přístup ke kameře v nastavení.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({ quality: 0.8 });
    if (!result.canceled && result.assets[0]) {
      setPhotos([...photos, { uri: result.assets[0].uri, isPrimary: photos.length === 0 }]);
    }
  };

  const removePhoto = (index: number) => {
    const updated = photos.filter((_, i) => i !== index);
    if (updated.length > 0 && !updated.some((p) => p.isPrimary)) {
      updated[0].isPrimary = true;
    }
    setPhotos(updated);
  };

  const setPrimary = (index: number) => {
    const updated = photos.map((p, i) => ({ ...p, isPrimary: i === index }));
    setPhotos(updated);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.stepLabel}>Krok 4 / 8</Text>
        <Text style={styles.title}>Fotografie ({photos.length})</Text>
        <Text style={styles.subtitle}>Minimum 5 fotografií</Text>
      </View>

      <FlatList
        data={photos}
        numColumns={3}
        keyExtractor={(_, i) => i.toString()}
        contentContainerStyle={styles.grid}
        renderItem={({ item, index }) => (
          <TouchableOpacity style={styles.photoItem} onLongPress={() => removePhoto(index)} onPress={() => setPrimary(index)}>
            <Image source={{ uri: item.uri }} style={styles.photoImage} />
            {item.isPrimary && (
              <View style={styles.primaryBadge}>
                <Text style={styles.primaryText}>Hlavní</Text>
              </View>
            )}
          </TouchableOpacity>
        )}
        ListFooterComponent={
          <View style={styles.addButtons}>
            <TouchableOpacity style={styles.addBtn} onPress={pickImages}>
              <Text style={styles.addBtnText}>Galerie</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.addBtn} onPress={takePhoto}>
              <Text style={styles.addBtnText}>Fotoaparát</Text>
            </TouchableOpacity>
          </View>
        }
      />

      <View style={styles.buttons}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>Zpět</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.nextBtn, photos.length < 5 && styles.nextBtnDisabled]}
          onPress={() => photos.length >= 5 && router.push("/(broker)/vehicles/new/details")}
        >
          <Text style={styles.nextBtnText}>Další</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { paddingHorizontal: 24, paddingTop: 80 },
  stepLabel: { fontSize: 12, color: "#9ca3af", textTransform: "uppercase", marginBottom: 8 },
  title: { fontSize: 24, fontWeight: "700", marginBottom: 4 },
  subtitle: { fontSize: 14, color: "#6b7280", marginBottom: 16 },
  grid: { paddingHorizontal: 24 },
  photoItem: { width: "33%", aspectRatio: 1, padding: 4 },
  photoImage: { width: "100%", height: "100%", borderRadius: 8 },
  primaryBadge: {
    position: "absolute", bottom: 8, left: 8,
    backgroundColor: colors.primary, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2,
  },
  primaryText: { color: "#fff", fontSize: 10, fontWeight: "600" },
  addButtons: { flexDirection: "row", gap: 12, padding: 24 },
  addBtn: {
    flex: 1, paddingVertical: 40, borderRadius: 12,
    borderWidth: 2, borderColor: "#e5e7eb", borderStyle: "dashed", alignItems: "center",
  },
  addBtnText: { fontSize: 14, color: "#6b7280" },
  buttons: {
    flexDirection: "row", gap: 12, paddingHorizontal: 24, paddingBottom: 32,
  },
  backBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, backgroundColor: "#f3f4f6", alignItems: "center" },
  backBtnText: { fontSize: 16, fontWeight: "600", color: "#374151" },
  nextBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, backgroundColor: colors.primary, alignItems: "center" },
  nextBtnDisabled: { opacity: 0.4 },
  nextBtnText: { fontSize: 16, fontWeight: "600", color: "#fff" },
});

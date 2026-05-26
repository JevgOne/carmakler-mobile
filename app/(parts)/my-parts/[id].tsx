import { View, Text, ScrollView, Image, TouchableOpacity, Alert, RefreshControl, StyleSheet } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { useState } from "react";
import { usePartDetail, useUpdatePart, useDeletePart } from "@/src/hooks/useParts";
import { CATEGORY_LABELS, CONDITION_LABELS } from "@/src/api/parts";
import { colors } from "@/src/theme/colors";

export default function PartDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isLoading, refetch } = usePartDetail(id);
  const updateMutation = useUpdatePart();
  const deleteMutation = useDeletePart();
  const [refreshing, setRefreshing] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);

  const part = data?.part;

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleToggleStatus = () => {
    if (!part) return;
    const newStatus = part.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    const label = newStatus === "ACTIVE" ? "aktivovat" : "deaktivovat";
    Alert.alert(`Opravdu chcete díl ${label}?`, undefined, [
      { text: "Zrušit", style: "cancel" },
      {
        text: "Potvrdit",
        onPress: () => updateMutation.mutate(
          { id, data: { status: newStatus } },
          { onSuccess: () => refetch() },
        ),
      },
    ]);
  };

  const handleDelete = () => {
    Alert.alert("Smazat díl?", "Díl bude deaktivován.", [
      { text: "Zrušit", style: "cancel" },
      {
        text: "Smazat",
        style: "destructive",
        onPress: () => deleteMutation.mutate(id, { onSuccess: () => router.back() }),
      },
    ]);
  };

  if (isLoading || !part) {
    return (
      <View style={styles.loading}>
        <Text style={styles.loadingText}>Načítám...</Text>
      </View>
    );
  }

  const images = part.images ?? [];
  const compatBrands = part.compatibleBrands ? JSON.parse(part.compatibleBrands) as string[] : [];
  const compatModels = part.compatibleModels ? JSON.parse(part.compatibleModels) as string[] : [];

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        {/* Back button */}
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backText}>← Zpět</Text>
        </TouchableOpacity>

        {/* Image Gallery */}
        {images.length > 0 ? (
          <View>
            <Image source={{ uri: images[imageIndex]?.url }} style={styles.mainImage} />
            {images.length > 1 && (
              <ScrollView horizontal style={styles.thumbnails} showsHorizontalScrollIndicator={false}>
                {images.map((img, i) => (
                  <TouchableOpacity key={img.id} onPress={() => setImageIndex(i)}>
                    <Image
                      source={{ uri: img.url }}
                      style={[styles.thumbnail, i === imageIndex && styles.thumbnailActive]}
                    />
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          </View>
        ) : (
          <View style={styles.noImageLarge}><Text style={{ fontSize: 48 }}>📦</Text></View>
        )}

        <View style={styles.content}>
          {/* Title + Status */}
          <View style={styles.titleRow}>
            <Text style={styles.partName}>{part.name}</Text>
            <View style={[styles.statusPill, {
              backgroundColor: part.status === "ACTIVE" ? "#D1FAE5" : part.status === "SOLD" ? "#FEF3C7" : "#F3F4F6",
            }]}>
              <Text style={[styles.statusPillText, {
                color: part.status === "ACTIVE" ? "#065F46" : part.status === "SOLD" ? "#92400E" : "#6B7280",
              }]}>
                {part.status === "ACTIVE" ? "Aktivní" : part.status === "SOLD" ? "Prodáno" : "Neaktivní"}
              </Text>
            </View>
          </View>

          {/* Pricing Card */}
          <View style={styles.card}>
            <Text style={styles.price}>{(part.price / 100).toLocaleString("cs-CZ")} Kč</Text>
            <Text style={styles.vatInfo}>{part.vatIncluded ? "vč. DPH" : "bez DPH"}</Text>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Skladem:</Text>
              <Text style={styles.metaValue}>{part.stock} ks</Text>
            </View>
            {part.warranty && (
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Záruka:</Text>
                <Text style={styles.metaValue}>{part.warranty}</Text>
              </View>
            )}
            {part.weight != null && (
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Hmotnost:</Text>
                <Text style={styles.metaValue}>{part.weight} kg</Text>
              </View>
            )}
            {part.dimensions && (
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Rozměry:</Text>
                <Text style={styles.metaValue}>{part.dimensions}</Text>
              </View>
            )}
          </View>

          {/* Details Card */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Detaily</Text>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Kategorie:</Text>
              <Text style={styles.metaValue}>{CATEGORY_LABELS[part.category] || part.category}</Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Stav:</Text>
              <Text style={styles.metaValue}>{CONDITION_LABELS[part.condition] || part.condition}</Text>
            </View>
            {part.oemNumber && (
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>OEM číslo:</Text>
                <Text style={styles.metaValue}>{part.oemNumber}</Text>
              </View>
            )}
            {part.partNumber && (
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Katalogové č.:</Text>
                <Text style={styles.metaValue}>{part.partNumber}</Text>
              </View>
            )}
            {part.manufacturer && (
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Výrobce:</Text>
                <Text style={styles.metaValue}>{part.manufacturer}</Text>
              </View>
            )}
            {part.description && (
              <View style={{ marginTop: 12 }}>
                <Text style={styles.metaLabel}>Popis:</Text>
                <Text style={styles.description}>{part.description}</Text>
              </View>
            )}
          </View>

          {/* Compatibility Card */}
          {(compatBrands.length > 0 || compatModels.length > 0 || part.universalFit) && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Kompatibilita</Text>
              {part.universalFit && (
                <View style={[styles.pill, { backgroundColor: "#DBEAFE" }]}>
                  <Text style={{ color: "#1E40AF", fontWeight: "600" }}>Univerzální</Text>
                </View>
              )}
              {compatBrands.length > 0 && (
                <View style={{ marginTop: 8 }}>
                  <Text style={styles.metaLabel}>Značky:</Text>
                  <View style={styles.pillRow}>
                    {compatBrands.map((b) => (
                      <View key={b} style={styles.pill}><Text style={styles.pillText}>{b}</Text></View>
                    ))}
                  </View>
                </View>
              )}
              {compatModels.length > 0 && (
                <View style={{ marginTop: 8 }}>
                  <Text style={styles.metaLabel}>Modely:</Text>
                  <View style={styles.pillRow}>
                    {compatModels.map((m) => (
                      <View key={m} style={styles.pill}><Text style={styles.pillText}>{m}</Text></View>
                    ))}
                  </View>
                </View>
              )}
              {(part.compatibleYearFrom || part.compatibleYearTo) && (
                <View style={styles.metaRow}>
                  <Text style={styles.metaLabel}>Roky:</Text>
                  <Text style={styles.metaValue}>
                    {part.compatibleYearFrom ?? "?"} – {part.compatibleYearTo ?? "?"}
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* Stats Card */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Statistiky</Text>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Zobrazení:</Text>
              <Text style={styles.metaValue}>{part.viewCount}</Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Vytvořeno:</Text>
              <Text style={styles.metaValue}>{new Date(part.createdAt).toLocaleDateString("cs-CZ")}</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Bar */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={[styles.bottomButton, { backgroundColor: part.status === "ACTIVE" ? "#FEF3C7" : "#D1FAE5" }]}
          onPress={handleToggleStatus}
        >
          <Text style={{ fontWeight: "700", color: part.status === "ACTIVE" ? "#92400E" : "#065F46" }}>
            {part.status === "ACTIVE" ? "Deaktivovat" : "Aktivovat"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.bottomButton, { backgroundColor: "#FEE2E2" }]} onPress={handleDelete}>
          <Text style={{ fontWeight: "700", color: "#DC2626" }}>Smazat</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" },
  loadingText: { color: colors.textSecondary },
  backButton: { paddingTop: 56, paddingHorizontal: 24, paddingBottom: 8 },
  backText: { fontSize: 16, color: colors.primary, fontWeight: "600" },
  mainImage: { width: "100%", height: 280, resizeMode: "cover" },
  noImageLarge: { height: 200, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center" },
  thumbnails: { paddingHorizontal: 16, paddingVertical: 8 },
  thumbnail: { width: 56, height: 56, borderRadius: 8, marginRight: 8, borderWidth: 2, borderColor: "transparent" },
  thumbnailActive: { borderColor: colors.primary },
  content: { padding: 24 },
  titleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 },
  partName: { fontSize: 22, fontWeight: "700", color: colors.text, flex: 1, marginRight: 12 },
  statusPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  statusPillText: { fontSize: 12, fontWeight: "600" },
  card: {
    backgroundColor: colors.surface, borderRadius: 12, padding: 16,
    marginBottom: 12, borderWidth: 1, borderColor: colors.border,
  },
  cardTitle: { fontSize: 16, fontWeight: "700", color: colors.text, marginBottom: 12 },
  price: { fontSize: 28, fontWeight: "700", color: colors.primary },
  vatInfo: { fontSize: 13, color: colors.textSecondary, marginTop: 2, marginBottom: 12 },
  metaRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 6 },
  metaLabel: { fontSize: 14, color: colors.textSecondary },
  metaValue: { fontSize: 14, fontWeight: "600", color: colors.text },
  description: { fontSize: 14, color: colors.text, marginTop: 4, lineHeight: 20 },
  pillRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 4 },
  pill: { backgroundColor: colors.surface, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, borderWidth: 1, borderColor: colors.border },
  pillText: { fontSize: 12, color: colors.text, fontWeight: "500" },
  bottomBar: {
    flexDirection: "row", gap: 12, padding: 16,
    borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: "#fff",
  },
  bottomButton: { flex: 1, paddingVertical: 14, borderRadius: 12, alignItems: "center" },
});

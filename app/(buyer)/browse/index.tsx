import {
  View, Text, TextInput, FlatList, TouchableOpacity, Image,
  StyleSheet, RefreshControl, Platform,
} from "react-native";
import React, { useState, useCallback } from "react";
import { router } from "expo-router";
import { usePublicVehicles } from "@/src/hooks/useBuyer";
import { useToggleFavorite, useFavorites } from "@/src/hooks/useBuyer";
import { FUEL_LABELS, TRANSMISSION_LABELS, type PublicVehicle } from "@/src/api/buyer";
import { LoadingScreen } from "@/src/components/LoadingScreen";
import { colors } from "@/src/theme/colors";

const FUEL_FILTERS = [
  { key: "", label: "Vše" },
  { key: "BENZIN", label: "Benzín" },
  { key: "DIESEL", label: "Diesel" },
  { key: "HYBRID", label: "Hybrid" },
  { key: "ELECTRIC", label: "Elektro" },
];

const SORT_OPTIONS = [
  { key: "newest", label: "Nejnovější" },
  { key: "cheapest", label: "Nejlevnější" },
  { key: "expensive", label: "Nejdražší" },
];

export default function BrowseScreen() {
  const [search, setSearch] = useState("");
  const [fuelFilter, setFuelFilter] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const searchParts = search.trim().split(/\s+/);
  const brand = searchParts[0] || undefined;
  const model = searchParts.slice(1).join(" ") || undefined;

  const { data, isLoading, refetch, isRefetching } = usePublicVehicles({
    brand: search ? brand : undefined,
    model: search ? model : undefined,
    fuelType: fuelFilter || undefined,
    sort,
    page,
  });
  const { data: favData } = useFavorites();
  const toggleFav = useToggleFavorite();

  const favoriteIds = new Set(
    favData?.favorites?.map((f) => f.listingId).filter(Boolean) ?? []
  );

  const handleRefresh = useCallback(() => {
    setPage(1);
    refetch();
  }, [refetch]);

  const vehicles = data?.vehicles ?? [];
  const totalPages = data?.totalPages ?? 1;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Prohlížet vozidla</Text>
      </View>

      {/* Search */}
      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="Hledat značku, model..."
          placeholderTextColor={colors.textMuted}
          value={search}
          onChangeText={setSearch}
          returnKeyType="search"
        />
      </View>

      {/* Fuel filter chips */}
      <FlatList
        data={FUEL_FILTERS}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
        keyExtractor={(item) => item.key}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.chip, fuelFilter === item.key && styles.chipActive]}
            onPress={() => { setFuelFilter(item.key); setPage(1); }}
          >
            <Text style={[styles.chipText, fuelFilter === item.key && styles.chipTextActive]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        )}
      />

      {/* Sort */}
      <FlatList
        data={SORT_OPTIONS}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.sortRow}
        keyExtractor={(item) => item.key}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => { setSort(item.key); setPage(1); }}>
            <Text style={[styles.sortText, sort === item.key && styles.sortTextActive]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        )}
      />

      {/* Vehicle List */}
      {isLoading ? (
        <LoadingScreen />
      ) : (
        <FlatList
          data={vehicles}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={handleRefresh} tintColor={colors.primary} />}
          initialNumToRender={6}
          maxToRenderPerBatch={8}
          removeClippedSubviews={Platform.OS === "android"}
          ListEmptyComponent={
            <Text style={styles.empty}>Žádná vozidla nenalezena</Text>
          }
          renderItem={({ item }) => (
            <VehicleCard
              vehicle={item}
              isFavorite={favoriteIds.has(item.id)}
              onPress={() => router.push(`/(buyer)/browse/${item.id}`)}
              onToggleFavorite={() => toggleFav.mutate({ listingId: item.id })}
            />
          )}
          ListFooterComponent={
            totalPages > 1 ? (
              <View style={styles.pagination}>
                <TouchableOpacity
                  disabled={page <= 1}
                  onPress={() => setPage((p) => p - 1)}
                  style={[styles.pageBtn, page <= 1 && { opacity: 0.3 }]}
                >
                  <Text style={styles.pageBtnText}>Předchozí</Text>
                </TouchableOpacity>
                <Text style={styles.pageInfo}>{page} / {totalPages}</Text>
                <TouchableOpacity
                  disabled={page >= totalPages}
                  onPress={() => setPage((p) => p + 1)}
                  style={[styles.pageBtn, page >= totalPages && { opacity: 0.3 }]}
                >
                  <Text style={styles.pageBtnText}>Další</Text>
                </TouchableOpacity>
              </View>
            ) : null
          }
        />
      )}
    </View>
  );
}

const VehicleCard = React.memo(function VehicleCard({
  vehicle, isFavorite, onPress, onToggleFavorite,
}: {
  vehicle: PublicVehicle;
  isFavorite: boolean;
  onPress: () => void;
  onToggleFavorite: () => void;
}) {
  const primaryImage = vehicle.images?.find((i) => i.isPrimary) ?? vehicle.images?.[0];

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      {primaryImage ? (
        <Image source={{ uri: primaryImage.url }} style={styles.cardImage} />
      ) : (
        <View style={[styles.cardImage, styles.noImage]}>
          <Text style={styles.noImageText}>Bez fotky</Text>
        </View>
      )}

      <TouchableOpacity style={styles.favBtn} onPress={onToggleFavorite}>
        <Text style={{ fontSize: 20 }}>{isFavorite ? "\u2764\uFE0F" : "\u2661"}</Text>
      </TouchableOpacity>

      <View style={styles.cardBody}>
        <Text style={styles.cardTitle} numberOfLines={1}>
          {vehicle.brand} {vehicle.model} {vehicle.variant ?? ""}
        </Text>
        <Text style={styles.cardYear}>{vehicle.year} | {vehicle.mileage.toLocaleString("cs-CZ")} km</Text>

        <View style={styles.cardTags}>
          <Text style={styles.tag}>{FUEL_LABELS[vehicle.fuelType] ?? vehicle.fuelType}</Text>
          <Text style={styles.tag}>{TRANSMISSION_LABELS[vehicle.transmission] ?? vehicle.transmission}</Text>
          {vehicle.city && <Text style={styles.tag}>{vehicle.city}</Text>}
        </View>

        <Text style={styles.cardPrice}>{(vehicle.price / 100).toLocaleString("cs-CZ")} Kč</Text>
      </View>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { paddingTop: 60, paddingHorizontal: 20, paddingBottom: 8 },
  title: { fontSize: 24, fontWeight: "700", color: colors.text },
  searchRow: { paddingHorizontal: 16, marginBottom: 8 },
  searchInput: {
    borderWidth: 1, borderColor: colors.border, borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 10, fontSize: 15,
    color: colors.text, backgroundColor: colors.surface,
  },
  chipRow: { paddingHorizontal: 16, gap: 8, marginBottom: 4 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 13, fontWeight: "600", color: colors.textSecondary },
  chipTextActive: { color: "#fff" },
  sortRow: { paddingHorizontal: 16, gap: 16, marginBottom: 8 },
  sortText: { fontSize: 13, color: colors.textMuted, fontWeight: "600" },
  sortTextActive: { color: colors.primary },
  empty: { textAlign: "center", color: colors.textMuted, marginTop: 40, fontSize: 15 },
  card: {
    backgroundColor: colors.surface, borderRadius: 12,
    borderWidth: 1, borderColor: colors.border, marginBottom: 12, overflow: "hidden",
  },
  cardImage: { width: "100%", height: 180, backgroundColor: colors.surface },
  noImage: { alignItems: "center", justifyContent: "center" },
  noImageText: { color: colors.textMuted, fontSize: 14 },
  favBtn: {
    position: "absolute", top: 8, right: 8, width: 36, height: 36,
    borderRadius: 18, backgroundColor: "rgba(255,255,255,0.9)",
    alignItems: "center", justifyContent: "center",
  },
  cardBody: { padding: 12 },
  cardTitle: { fontSize: 16, fontWeight: "700", color: colors.text },
  cardYear: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  cardTags: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 8 },
  tag: {
    fontSize: 11, color: colors.textSecondary, backgroundColor: colors.surface,
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6,
    borderWidth: 1, borderColor: colors.border,
  },
  cardPrice: { fontSize: 18, fontWeight: "700", color: colors.primary, marginTop: 8 },
  pagination: {
    flexDirection: "row", justifyContent: "center", alignItems: "center",
    gap: 16, paddingVertical: 12,
  },
  pageBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  pageBtnText: { fontSize: 13, fontWeight: "600", color: colors.text },
  pageInfo: { fontSize: 14, color: colors.textSecondary },
});

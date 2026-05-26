import {
  View, Text, FlatList, TouchableOpacity, Image,
  StyleSheet, RefreshControl, Platform,
} from "react-native";
import React from "react";
import { router } from "expo-router";
import { useFavorites, useToggleFavorite } from "@/src/hooks/useBuyer";
import { FUEL_LABELS } from "@/src/api/buyer";
import { type Favorite } from "@/src/api/buyer";
import { LoadingScreen } from "@/src/components/LoadingScreen";
import { colors } from "@/src/theme/colors";

export default function BuyerFavorites() {
  const { data, isLoading, refetch, isRefetching } = useFavorites();
  const toggleFav = useToggleFavorite();

  const favorites = data?.favorites ?? [];

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Oblíbené</Text>
        <Text style={styles.count}>{favorites.length} položek</Text>
      </View>

      <FlatList
        data={favorites}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        removeClippedSubviews={Platform.OS === "android"}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Žádné oblíbené</Text>
            <Text style={styles.emptyText}>Přidejte si vozidla do oblíbených při prohlížení</Text>
            <TouchableOpacity style={styles.browseBtn} onPress={() => router.push("/(buyer)/browse")}>
              <Text style={styles.browseBtnText}>Prohlížet vozidla</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => <FavoriteCard favorite={item} onRemove={toggleFav} />}
      />
    </View>
  );
}

const FavoriteCard = React.memo(function FavoriteCard({ favorite, onRemove }: { favorite: Favorite; onRemove: ReturnType<typeof useToggleFavorite> }) {
  if (favorite.listing) {
    const v = favorite.listing;
    const primaryImage = v.images?.find((i) => i.isPrimary) ?? v.images?.[0];

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push(`/(buyer)/browse/${v.id}`)}
        activeOpacity={0.7}
      >
        {primaryImage ? (
          <Image source={{ uri: primaryImage.url }} style={styles.cardImage} />
        ) : (
          <View style={[styles.cardImage, styles.noImage]}>
            <Text style={styles.noImageText}>-</Text>
          </View>
        )}
        <View style={styles.cardBody}>
          <Text style={styles.cardTitle} numberOfLines={1}>{v.brand} {v.model}</Text>
          <Text style={styles.cardSub}>{v.year} | {v.mileage.toLocaleString("cs-CZ")} km | {FUEL_LABELS[v.fuelType] ?? v.fuelType}</Text>
          <Text style={styles.cardPrice}>{(v.price / 100).toLocaleString("cs-CZ")} Kč</Text>
        </View>
        <TouchableOpacity
          style={styles.removeBtn}
          onPress={() => onRemove.mutate({ listingId: v.id })}
        >
          <Text style={styles.removeBtnText}>X</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  }

  if (favorite.part) {
    const p = favorite.part;
    const img = p.images?.[0];

    return (
      <View style={styles.card}>
        {img ? (
          <Image source={{ uri: img.url }} style={styles.cardImage} />
        ) : (
          <View style={[styles.cardImage, styles.noImage]}>
            <Text style={styles.noImageText}>-</Text>
          </View>
        )}
        <View style={styles.cardBody}>
          <Text style={styles.cardTitle} numberOfLines={1}>{p.name}</Text>
          <Text style={styles.cardSub}>Skladem: {p.stock} ks</Text>
          <Text style={styles.cardPrice}>{(p.price / 100).toLocaleString("cs-CZ")} Kč</Text>
        </View>
        <TouchableOpacity
          style={styles.removeBtn}
          onPress={() => onRemove.mutate({ partId: p.id })}
        >
          <Text style={styles.removeBtnText}>X</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return null;
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" },
  header: { paddingTop: 60, paddingHorizontal: 20, paddingBottom: 12 },
  title: { fontSize: 24, fontWeight: "700", color: colors.text },
  count: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  emptyState: { alignItems: "center", paddingTop: 60 },
  emptyTitle: { fontSize: 18, fontWeight: "600", color: colors.text, marginBottom: 6 },
  emptyText: { fontSize: 14, color: colors.textMuted, textAlign: "center", marginBottom: 20 },
  browseBtn: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 10, backgroundColor: colors.primary },
  browseBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" },
  card: {
    flexDirection: "row", backgroundColor: colors.surface, borderRadius: 12,
    borderWidth: 1, borderColor: colors.border, marginBottom: 10, overflow: "hidden",
  },
  cardImage: { width: 100, height: 90, backgroundColor: colors.surface },
  noImage: { alignItems: "center", justifyContent: "center" },
  noImageText: { color: colors.textMuted },
  cardBody: { flex: 1, padding: 10, justifyContent: "center" },
  cardTitle: { fontSize: 15, fontWeight: "700", color: colors.text },
  cardSub: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  cardPrice: { fontSize: 15, fontWeight: "700", color: colors.primary, marginTop: 4 },
  removeBtn: {
    width: 36, alignItems: "center", justifyContent: "center",
    borderLeftWidth: 1, borderLeftColor: colors.border,
  },
  removeBtnText: { fontSize: 16, fontWeight: "600", color: colors.error },
});

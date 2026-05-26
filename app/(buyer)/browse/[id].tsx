import {
  View, Text, ScrollView, Image, TouchableOpacity, Linking,
  ActivityIndicator, StyleSheet, Dimensions,
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { useVehicleDetail } from "@/src/hooks/useBuyer";
import { useToggleFavorite, useFavorites } from "@/src/hooks/useBuyer";
import { FUEL_LABELS, TRANSMISSION_LABELS } from "@/src/api/buyer";
import { colors } from "@/src/theme/colors";

const { width } = Dimensions.get("window");

export default function VehicleDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isLoading } = useVehicleDetail(id);
  const { data: favData } = useFavorites();
  const toggleFav = useToggleFavorite();

  const vehicle = data?.vehicle;
  const isFavorite = favData?.favorites?.some((f) => f.listingId === id) ?? false;

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!vehicle) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Vozidlo nenalezeno</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backLink}>Zpět</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const images = vehicle.images ?? [];
  const specs = [
    { label: "Rok", value: String(vehicle.year) },
    { label: "Nájezd", value: `${vehicle.mileage.toLocaleString("cs-CZ")} km` },
    { label: "Palivo", value: FUEL_LABELS[vehicle.fuelType] ?? vehicle.fuelType },
    { label: "Převodovka", value: TRANSMISSION_LABELS[vehicle.transmission] ?? vehicle.transmission },
    vehicle.bodyType && { label: "Karoserie", value: vehicle.bodyType },
    { label: "Stav", value: vehicle.condition },
    vehicle.enginePower && { label: "Výkon", value: `${vehicle.enginePower} kW` },
    vehicle.engineCapacity && { label: "Objem", value: `${vehicle.engineCapacity} ccm` },
    vehicle.color && { label: "Barva", value: vehicle.color },
    vehicle.doorsCount && { label: "Dveře", value: String(vehicle.doorsCount) },
    vehicle.seatsCount && { label: "Míst", value: String(vehicle.seatsCount) },
    vehicle.stkValidUntil && { label: "STK do", value: new Date(vehicle.stkValidUntil).toLocaleDateString("cs-CZ") },
    { label: "Servisní kniha", value: vehicle.serviceBook ? "Ano" : "Ne" },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <ScrollView>
        {/* Back button overlay */}
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>{"<"} Zpět</Text>
        </TouchableOpacity>

        {/* Image gallery */}
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
          {images.length > 0 ? (
            images.map((img, i) => (
              <Image key={i} source={{ uri: img.url }} style={styles.galleryImage} />
            ))
          ) : (
            <View style={[styles.galleryImage, styles.noImage]}>
              <Text style={styles.noImageText}>Bez fotek</Text>
            </View>
          )}
        </ScrollView>
        {images.length > 1 && (
          <Text style={styles.imageCount}>{images.length} fotek</Text>
        )}

        <View style={styles.content}>
          {/* Title + price */}
          <View style={styles.titleRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.vehicleTitle}>
                {vehicle.brand} {vehicle.model} {vehicle.variant ?? ""}
              </Text>
              <Text style={styles.vehicleYear}>{vehicle.year} | {vehicle.city}</Text>
            </View>
            <TouchableOpacity onPress={() => toggleFav.mutate({ listingId: vehicle.id })}>
              <Text style={{ fontSize: 24 }}>{isFavorite ? "\u2764\uFE0F" : "\u2661"}</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.price}>
            {(vehicle.price / 100).toLocaleString("cs-CZ")} Kč
            {vehicle.priceNegotiable && <Text style={styles.negotiable}> (dohodou)</Text>}
          </Text>

          {/* Specs grid */}
          <View style={styles.specsGrid}>
            {specs.map((s, i) => (
              <View key={i} style={styles.specItem}>
                <Text style={styles.specLabel}>{s.label}</Text>
                <Text style={styles.specValue}>{s.value}</Text>
              </View>
            ))}
          </View>

          {/* VIN */}
          {vehicle.vin && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>VIN</Text>
              <Text style={styles.vinText}>{vehicle.vin}</Text>
            </View>
          )}

          {/* Equipment */}
          {vehicle.equipment && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Výbava</Text>
              <Text style={styles.descText}>{vehicle.equipment}</Text>
            </View>
          )}

          {/* Description */}
          {vehicle.description && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Popis</Text>
              <Text style={styles.descText}>{vehicle.description}</Text>
            </View>
          )}

          {/* Broker / Seller */}
          {vehicle.broker && (
            <View style={styles.brokerCard}>
              <Text style={styles.sectionTitle}>Prodávající</Text>
              <View style={styles.brokerRow}>
                {vehicle.broker.avatar ? (
                  <Image source={{ uri: vehicle.broker.avatar }} style={styles.brokerAvatar} />
                ) : (
                  <View style={[styles.brokerAvatar, styles.brokerAvatarPlaceholder]}>
                    <Text style={styles.brokerInitials}>
                      {vehicle.broker.firstName[0]}{vehicle.broker.lastName[0]}
                    </Text>
                  </View>
                )}
                <Text style={styles.brokerName}>
                  {vehicle.broker.firstName} {vehicle.broker.lastName}
                </Text>
              </View>

              <View style={styles.contactRow}>
                {vehicle.broker.phone && (
                  <TouchableOpacity
                    style={styles.contactBtn}
                    onPress={() => Linking.openURL(`tel:${vehicle.broker!.phone}`)}
                  >
                    <Text style={styles.contactBtnText}>Zavolat</Text>
                  </TouchableOpacity>
                )}
                {vehicle.broker.phone && (
                  <TouchableOpacity
                    style={[styles.contactBtn, styles.contactBtnSecondary]}
                    onPress={() => Linking.openURL(`sms:${vehicle.broker!.phone}`)}
                  >
                    <Text style={[styles.contactBtnText, styles.contactBtnTextSecondary]}>SMS</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={[styles.contactBtn, styles.contactBtnSecondary]}
                  onPress={() => Linking.openURL(`mailto:${vehicle.broker!.email}`)}
                >
                  <Text style={[styles.contactBtnText, styles.contactBtnTextSecondary]}>E-mail</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* View count */}
          <Text style={styles.viewCount}>{vehicle.viewCount} zobrazení</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" },
  errorText: { fontSize: 16, color: colors.textSecondary, marginBottom: 12 },
  backLink: { fontSize: 16, color: colors.primary, fontWeight: "600" },
  backBtn: {
    position: "absolute", top: 52, left: 16, zIndex: 10,
    backgroundColor: "rgba(255,255,255,0.9)", paddingHorizontal: 12,
    paddingVertical: 6, borderRadius: 8,
  },
  backBtnText: { fontSize: 15, fontWeight: "600", color: colors.text },
  galleryImage: { width, height: 260, backgroundColor: colors.surface },
  noImage: { alignItems: "center", justifyContent: "center" },
  noImageText: { color: colors.textMuted, fontSize: 14 },
  imageCount: { textAlign: "center", fontSize: 12, color: colors.textMuted, marginTop: 4 },
  content: { padding: 20 },
  titleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  vehicleTitle: { fontSize: 22, fontWeight: "700", color: colors.text },
  vehicleYear: { fontSize: 14, color: colors.textSecondary, marginTop: 2 },
  price: { fontSize: 24, fontWeight: "700", color: colors.primary, marginTop: 12 },
  negotiable: { fontSize: 14, fontWeight: "400", color: colors.textMuted },
  specsGrid: {
    flexDirection: "row", flexWrap: "wrap", marginTop: 20,
    borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 16,
  },
  specItem: { width: "50%", marginBottom: 14 },
  specLabel: { fontSize: 12, color: colors.textMuted, marginBottom: 2 },
  specValue: { fontSize: 14, fontWeight: "600", color: colors.text },
  section: { marginTop: 20 },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: colors.text, marginBottom: 8 },
  vinText: { fontSize: 14, fontFamily: "monospace", color: colors.textSecondary },
  descText: { fontSize: 14, color: colors.textSecondary, lineHeight: 20 },
  brokerCard: {
    marginTop: 24, padding: 16, backgroundColor: colors.surface,
    borderRadius: 12, borderWidth: 1, borderColor: colors.border,
  },
  brokerRow: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  brokerAvatar: { width: 44, height: 44, borderRadius: 22, marginRight: 12 },
  brokerAvatarPlaceholder: {
    backgroundColor: colors.primary, alignItems: "center", justifyContent: "center",
  },
  brokerInitials: { fontSize: 16, fontWeight: "700", color: "#fff" },
  brokerName: { fontSize: 16, fontWeight: "600", color: colors.text },
  contactRow: { flexDirection: "row", gap: 8 },
  contactBtn: {
    flex: 1, paddingVertical: 12, borderRadius: 10,
    backgroundColor: colors.primary, alignItems: "center",
  },
  contactBtnSecondary: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  contactBtnText: { fontSize: 14, fontWeight: "700", color: "#fff" },
  contactBtnTextSecondary: { color: colors.text },
  viewCount: { textAlign: "center", fontSize: 12, color: colors.textMuted, marginTop: 20 },
});

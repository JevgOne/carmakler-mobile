import { View, Text, ScrollView, Image, TouchableOpacity, StyleSheet, Dimensions, Share, Linking } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { useVehicleDetail } from "@/src/hooks/useBrokerData";
import { LoadingScreen } from "@/src/components/LoadingScreen";
import { colors } from "@/src/theme/colors";

const { width } = Dimensions.get("window");
const IMAGE_HEIGHT = 260;

function SpecItem({ label, value }: { label: string; value: string | number | null | undefined }) {
  if (!value) return null;
  return (
    <View style={styles.specItem}>
      <Text style={styles.specLabel}>{label}</Text>
      <Text style={styles.specValue}>{value}</Text>
    </View>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colorMap: Record<string, string> = {
    ACTIVE: "#22c55e", PENDING: "#eab308", DRAFT: "#9ca3af",
    RESERVED: "#3b82f6", SOLD: "#6b7280", REJECTED: "#ef4444",
  };
  const color = colorMap[status] || "#9ca3af";
  return (
    <View style={[styles.badge, { backgroundColor: color + "20" }]}>
      <Text style={[styles.badgeText, { color }]}>{status}</Text>
    </View>
  );
}

export default function VehicleDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: vehicle, isLoading } = useVehicleDetail(id!);

  if (isLoading || !vehicle) return <LoadingScreen />;

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("cs-CZ", { style: "currency", currency: "CZK", maximumFractionDigits: 0 }).format(price);

  const handleShare = async () => {
    await Share.share({
      message: `${vehicle.brand} ${vehicle.model} ${vehicle.year} — ${formatPrice(vehicle.price)}`,
    });
  };

  const handleCallSeller = () => {
    if (vehicle.sellerPhone) {
      Linking.openURL(`tel:${vehicle.sellerPhone}`);
    }
  };

  const equipment = vehicle.equipment ? JSON.parse(vehicle.equipment) as string[] : [];

  return (
    <View style={styles.container}>
      <ScrollView>
        {/* Image Gallery */}
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
          {vehicle.images.length > 0 ? (
            vehicle.images.map((img) => (
              <Image key={img.id} source={{ uri: img.url }} style={styles.galleryImage} resizeMode="cover" />
            ))
          ) : (
            <View style={[styles.galleryImage, styles.noImage]}>
              <Text style={styles.noImageText}>Bez fotografií</Text>
            </View>
          )}
        </ScrollView>

        {/* Back button */}
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>

        {/* Image counter */}
        {vehicle.images.length > 1 && (
          <View style={styles.imageCounter}>
            <Text style={styles.imageCounterText}>{vehicle.images.length} fotek</Text>
          </View>
        )}

        <View style={styles.content}>
          {/* Header */}
          <View style={styles.vehicleHeader}>
            <Text style={styles.vehicleTitle}>
              {vehicle.brand} {vehicle.model} {vehicle.variant || ""}
            </Text>
            <StatusBadge status={vehicle.status} />
          </View>
          <Text style={styles.vehiclePrice}>{formatPrice(vehicle.price)}</Text>
          {vehicle.priceNegotiable && <Text style={styles.negotiable}>Cena k jednání</Text>}

          {/* Stats bar */}
          <View style={styles.statsBar}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{vehicle.viewCount}</Text>
              <Text style={styles.statLabel}>Zobrazení</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{vehicle.inquiries?.length ?? 0}</Text>
              <Text style={styles.statLabel}>Poptávky</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{vehicle.year}</Text>
              <Text style={styles.statLabel}>Rok</Text>
            </View>
          </View>

          {/* Seller info */}
          {vehicle.sellerName && (
            <TouchableOpacity style={styles.sellerCard} onPress={handleCallSeller}>
              <View>
                <Text style={styles.sellerName}>{vehicle.sellerName}</Text>
                <Text style={styles.sellerPhone}>{vehicle.sellerPhone}</Text>
              </View>
              <Text style={styles.callIcon}>📞</Text>
            </TouchableOpacity>
          )}

          {/* Specs grid */}
          <Text style={styles.sectionTitle}>Specifikace</Text>
          <View style={styles.specsGrid}>
            <SpecItem label="Rok" value={vehicle.year} />
            <SpecItem label="Nájezd" value={`${vehicle.mileage.toLocaleString("cs-CZ")} km`} />
            <SpecItem label="Palivo" value={vehicle.fuelType} />
            <SpecItem label="Převodovka" value={vehicle.transmission} />
            <SpecItem label="Výkon" value={vehicle.enginePower ? `${vehicle.enginePower} kW` : null} />
            <SpecItem label="Barva" value={vehicle.color} />
            <SpecItem label="Karoserie" value={vehicle.bodyType} />
            <SpecItem label="Stav" value={vehicle.condition} />
            <SpecItem label="VIN" value={vehicle.vin} />
            <SpecItem label="Město" value={vehicle.city} />
          </View>

          {/* Equipment */}
          {equipment.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Výbava</Text>
              <View style={styles.equipmentList}>
                {equipment.map((item, i) => (
                  <View key={i} style={styles.equipmentChip}>
                    <Text style={styles.equipmentText}>{item}</Text>
                  </View>
                ))}
              </View>
            </>
          )}

          {/* Description */}
          {vehicle.description && (
            <>
              <Text style={styles.sectionTitle}>Popis</Text>
              <Text style={styles.description}>{vehicle.description}</Text>
            </>
          )}

          {/* Inquiries preview */}
          {vehicle.inquiries && vehicle.inquiries.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Poptávky ({vehicle.inquiries.length})</Text>
              {vehicle.inquiries.slice(0, 3).map((inq) => (
                <View key={inq.id} style={styles.inquiryItem}>
                  <Text style={styles.inquiryName}>{inq.buyerName}</Text>
                  <Text style={styles.inquiryDate}>
                    {new Date(inq.createdAt).toLocaleDateString("cs-CZ")}
                  </Text>
                </View>
              ))}
            </>
          )}

          {/* Change log */}
          {vehicle.changeLog && vehicle.changeLog.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Historie změn</Text>
              {vehicle.changeLog.slice(0, 5).map((entry) => (
                <View key={entry.id} style={styles.changeLogItem}>
                  <Text style={styles.changeLogAction}>{entry.action}</Text>
                  <Text style={styles.changeLogDate}>
                    {new Date(entry.createdAt).toLocaleDateString("cs-CZ")}
                  </Text>
                </View>
              ))}
            </>
          )}

          <View style={{ height: 100 }} />
        </View>
      </ScrollView>

      {/* Bottom action bar */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.actionButton} onPress={() => {/* Edit — Sprint 2 Part 2 */}}>
          <Text style={styles.actionButtonText}>Upravit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButtonSecondary} onPress={handleShare}>
          <Text style={styles.actionButtonSecondaryText}>Sdílet</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  galleryImage: { width, height: IMAGE_HEIGHT },
  noImage: { backgroundColor: "#f3f4f6", alignItems: "center", justifyContent: "center" },
  noImageText: { fontSize: 16, color: "#9ca3af" },
  backButton: {
    position: "absolute", top: 50, left: 16,
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.5)", alignItems: "center", justifyContent: "center",
  },
  backButtonText: { color: "#fff", fontSize: 20 },
  imageCounter: {
    position: "absolute", top: 50, right: 16,
    backgroundColor: "rgba(0,0,0,0.5)", borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4,
  },
  imageCounterText: { color: "#fff", fontSize: 12 },
  content: { paddingHorizontal: 24, paddingTop: 20 },
  vehicleHeader: { flexDirection: "row", alignItems: "center", gap: 12 },
  vehicleTitle: { fontSize: 22, fontWeight: "700", flex: 1 },
  badge: { borderRadius: 6, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { fontSize: 12, fontWeight: "600" },
  vehiclePrice: { fontSize: 24, fontWeight: "700", color: colors.primary, marginTop: 8 },
  negotiable: { fontSize: 12, color: "#6b7280", marginTop: 2 },
  statsBar: {
    flexDirection: "row", marginTop: 20, marginBottom: 20,
    backgroundColor: "#f9fafb", borderRadius: 12, padding: 16,
  },
  statItem: { flex: 1, alignItems: "center" },
  statNumber: { fontSize: 18, fontWeight: "700" },
  statLabel: { fontSize: 11, color: "#6b7280", marginTop: 2 },
  sellerCard: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    padding: 16, backgroundColor: "#f0fdf4", borderRadius: 12, marginBottom: 20,
  },
  sellerName: { fontSize: 16, fontWeight: "600" },
  sellerPhone: { fontSize: 14, color: "#6b7280", marginTop: 2 },
  callIcon: { fontSize: 24 },
  sectionTitle: { fontSize: 18, fontWeight: "600", marginTop: 20, marginBottom: 12 },
  specsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 0 },
  specItem: {
    width: "50%", paddingVertical: 8,
    borderBottomWidth: 1, borderBottomColor: "#f3f4f6",
  },
  specLabel: { fontSize: 12, color: "#6b7280" },
  specValue: { fontSize: 14, fontWeight: "500", marginTop: 2 },
  equipmentList: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  equipmentChip: {
    backgroundColor: "#f3f4f6", borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6,
  },
  equipmentText: { fontSize: 13, color: "#374151" },
  description: { fontSize: 14, color: "#374151", lineHeight: 22 },
  inquiryItem: {
    flexDirection: "row", justifyContent: "space-between",
    paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#f3f4f6",
  },
  inquiryName: { fontSize: 14, fontWeight: "500" },
  inquiryDate: { fontSize: 12, color: "#9ca3af" },
  changeLogItem: {
    flexDirection: "row", justifyContent: "space-between",
    paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#f3f4f6",
  },
  changeLogAction: { fontSize: 13, color: "#374151" },
  changeLogDate: { fontSize: 12, color: "#9ca3af" },
  bottomBar: {
    position: "absolute", bottom: 0, left: 0, right: 0,
    flexDirection: "row", gap: 12, padding: 16, paddingBottom: 32,
    backgroundColor: "#fff", borderTopWidth: 1, borderTopColor: "#e5e7eb",
  },
  actionButton: {
    flex: 1, paddingVertical: 14, borderRadius: 12,
    backgroundColor: colors.primary, alignItems: "center",
  },
  actionButtonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  actionButtonSecondary: {
    flex: 1, paddingVertical: 14, borderRadius: 12,
    backgroundColor: "#f3f4f6", alignItems: "center",
  },
  actionButtonSecondaryText: { color: "#374151", fontSize: 16, fontWeight: "600" },
});

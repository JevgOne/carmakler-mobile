import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet } from "react-native";
import { router } from "expo-router";
import { useContacts } from "@/src/hooks/useContacts";
import { colors } from "@/src/theme/colors";
import { Contact } from "@/src/api/contacts";

const TYPES = ["ALL", "SELLER", "BUYER", "BOTH"] as const;
const TYPE_LABELS: Record<string, string> = { ALL: "Vše", SELLER: "Prodejci", BUYER: "Kupci", BOTH: "Obojí" };

export default function ContactsList() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("ALL");
  const { data, isLoading, refetch } = useContacts(
    search || undefined,
    typeFilter === "ALL" ? undefined : typeFilter
  );

  const renderContact = ({ item }: { item: Contact }) => (
    <TouchableOpacity style={styles.card} onPress={() => router.push(`/(broker)/contacts/${item.id}`)}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{item.name.charAt(0).toUpperCase()}</Text>
      </View>
      <View style={styles.cardContent}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.phone}>{item.phone}</Text>
        {item.city && <Text style={styles.city}>{item.city}</Text>}
      </View>
      <View style={styles.cardRight}>
        <Text style={styles.badge}>{item.vehicleCount} aut</Text>
        <Text style={styles.typeBadge}>{TYPE_LABELS[item.type] || item.type}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Kontakty</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => router.push("/(broker)/contacts/new")}>
          <Text style={styles.addBtnText}>+ Nový</Text>
        </TouchableOpacity>
      </View>

      <TextInput
        style={styles.searchInput}
        placeholder="Hledat jméno, telefon..."
        value={search}
        onChangeText={setSearch}
      />

      <View style={styles.filters}>
        {TYPES.map((t) => (
          <TouchableOpacity
            key={t}
            style={[styles.filterChip, typeFilter === t && styles.filterChipActive]}
            onPress={() => setTypeFilter(t)}
          >
            <Text style={[styles.filterText, typeFilter === t && styles.filterTextActive]}>
              {TYPE_LABELS[t]}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={data?.contacts || []}
        keyExtractor={(item) => item.id}
        renderItem={renderContact}
        refreshing={isLoading}
        onRefresh={refetch}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>{isLoading ? "Načítám..." : "Žádné kontakty"}</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 24, paddingTop: 60 },
  title: { fontSize: 24, fontWeight: "700" },
  addBtn: { paddingHorizontal: 16, paddingVertical: 8, backgroundColor: colors.primary, borderRadius: 8 },
  addBtnText: { color: "#fff", fontWeight: "600", fontSize: 14 },
  searchInput: {
    marginHorizontal: 24, marginTop: 16,
    borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 12,
    paddingHorizontal: 16, paddingVertical: 12, fontSize: 16, backgroundColor: "#f9fafb",
  },
  filters: { flexDirection: "row", gap: 8, paddingHorizontal: 24, marginTop: 12 },
  filterChip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16, backgroundColor: "#f3f4f6" },
  filterChipActive: { backgroundColor: colors.primary },
  filterText: { fontSize: 13, color: "#6b7280" },
  filterTextActive: { color: "#fff", fontWeight: "500" },
  list: { paddingHorizontal: 24, paddingTop: 16 },
  card: { flexDirection: "row", alignItems: "center", paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#f3f4f6" },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: "#FFF7ED", justifyContent: "center", alignItems: "center" },
  avatarText: { fontSize: 18, fontWeight: "700", color: colors.primary },
  cardContent: { flex: 1, marginLeft: 12 },
  name: { fontSize: 16, fontWeight: "600" },
  phone: { fontSize: 14, color: "#6b7280", marginTop: 2 },
  city: { fontSize: 12, color: "#9ca3af", marginTop: 1 },
  cardRight: { alignItems: "flex-end" },
  badge: { fontSize: 12, color: "#6b7280" },
  typeBadge: { fontSize: 11, color: colors.primary, marginTop: 2, fontWeight: "500" },
  empty: { textAlign: "center", color: "#9ca3af", marginTop: 40, fontSize: 14 },
});

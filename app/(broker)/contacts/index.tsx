import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet } from "react-native";
import { router } from "expo-router";
import { useContacts } from "@/src/hooks/useContacts";
import { colors } from "@/src/theme/colors";
import { Contact } from "@/src/api/contacts";

const FILTERS = ["ALL", "with_vehicle", "without_vehicle", "follow_up"] as const;
const FILTER_LABELS: Record<string, string> = { ALL: "Vše", with_vehicle: "S autem", without_vehicle: "Bez auta", follow_up: "Follow-up" };

export default function ContactsList() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<string>("ALL");
  const { data, isLoading, refetch } = useContacts(
    search || undefined,
    filter === "ALL" ? undefined : filter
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
        <Text style={styles.badge}>{item.totalVehicles} aut</Text>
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
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterChip, filter === f && styles.filterChipActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {FILTER_LABELS[f]}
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
  empty: { textAlign: "center", color: "#9ca3af", marginTop: 40, fontSize: 14 },
});

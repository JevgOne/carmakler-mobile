import { View, Text, StyleSheet } from "react-native";

export default function MarketplaceDeals() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Deals</Text>
      <Text style={styles.placeholder}>Investiční příležitosti — Sprint 2</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", paddingTop: 60, paddingHorizontal: 24 },
  title: { fontSize: 24, fontWeight: "700", marginBottom: 16 },
  placeholder: { fontSize: 14, color: "#9ca3af", fontStyle: "italic" },
});

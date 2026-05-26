import { View, Text, StyleSheet } from "react-native";

export default function PartnerInventory() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Inventář</Text>
      <Text style={styles.placeholder}>Vozidla / díly partnera — Sprint 2</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", paddingTop: 60, paddingHorizontal: 24 },
  title: { fontSize: 24, fontWeight: "700", marginBottom: 16 },
  placeholder: { fontSize: 14, color: "#9ca3af", fontStyle: "italic" },
});

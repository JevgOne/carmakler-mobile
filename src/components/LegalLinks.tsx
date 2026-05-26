import { View, Text, TouchableOpacity, Linking, StyleSheet } from "react-native";
import { colors } from "../theme/colors";

const LINKS = [
  { label: "Ochrana osobních údajů", url: "https://carmakler.cz/ochrana-osobnich-udaju" },
  { label: "Obchodní podmínky", url: "https://carmakler.cz/obchodni-podminky" },
];

const SUPPORT = [
  { label: "podpora@carmakler.cz", url: "mailto:podpora@carmakler.cz" },
  { label: "+420 733 179 199", url: "tel:+420733179199" },
  { label: "carmakler.cz/kontakt", url: "https://carmakler.cz/kontakt" },
];

export function LegalLinks() {
  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Právní informace</Text>
      <View style={styles.card}>
        {LINKS.map((link, i) => (
          <TouchableOpacity
            key={i}
            style={[styles.row, i < LINKS.length - 1 && styles.rowBorder]}
            onPress={() => Linking.openURL(link.url)}
          >
            <Text style={styles.linkText}>{link.label}</Text>
            <Text style={styles.arrow}>{">"}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Podpora</Text>
      <View style={styles.card}>
        {SUPPORT.map((item, i) => (
          <TouchableOpacity
            key={i}
            style={[styles.row, i < SUPPORT.length - 1 && styles.rowBorder]}
            onPress={() => Linking.openURL(item.url)}
          >
            <Text style={styles.linkText}>{item.label}</Text>
            <Text style={styles.arrow}>{">"}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 20 },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: colors.text, marginBottom: 12 },
  card: {
    backgroundColor: colors.surface, borderRadius: 12,
    borderWidth: 1, borderColor: colors.border, overflow: "hidden",
  },
  row: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingHorizontal: 16, paddingVertical: 14,
  },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  linkText: { fontSize: 14, color: colors.primary },
  arrow: { fontSize: 14, color: colors.textMuted },
});

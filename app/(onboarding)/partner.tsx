import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { router } from "expo-router";
import { colors } from "@/src/theme/colors";

export default function PartnerOnboarding() {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.icon}>{"\uD83E\uDD1D"}</Text>
        <Text style={styles.title}>Registrace partnerů</Text>
        <Text style={styles.subtitle}>bude brzy dostupná</Text>
        <Text style={styles.description}>
          Pracujeme na registračním procesu pro autoservisy, autobazary,
          pojišťovny a další partnery. Díky za váš zájem — ozveme se vám,
          jakmile bude registrace otevřená.
        </Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.replace("/(auth)/login")}>
          <Text style={styles.backBtnText}>Zpět na přihlášení</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", justifyContent: "center" },
  content: { alignItems: "center", paddingHorizontal: 32 },
  icon: { fontSize: 48, marginBottom: 16 },
  title: { fontSize: 22, fontWeight: "700", color: colors.text, textAlign: "center" },
  subtitle: { fontSize: 18, fontWeight: "600", color: colors.primary, marginTop: 4, marginBottom: 20 },
  description: { fontSize: 14, color: colors.textSecondary, textAlign: "center", lineHeight: 20, marginBottom: 16 },
  backBtn: {
    marginTop: 8, paddingHorizontal: 24, paddingVertical: 12,
    borderRadius: 10, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
  },
  backBtnText: { fontSize: 15, fontWeight: "600", color: colors.text },
});

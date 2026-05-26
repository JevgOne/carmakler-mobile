import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { router } from "expo-router";
import { colors } from "@/src/theme/colors";

export default function PartsOnboarding() {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.icon}>{"\uD83D\uDD27"}</Text>
        <Text style={styles.title}>Registrace dodavatelů dílů</Text>
        <Text style={styles.subtitle}>bude brzy dostupná</Text>
        <Text style={styles.description}>
          Pracujeme na registračním procesu pro vrakoviště a dodavatele autodílů.
          Díky za váš zájem — ozveme se vám, jakmile bude registrace otevřená.
        </Text>
        <Text style={styles.highlight}>
          Registrace i používání platformy je zcela zdarma.{"\n"}
          Platíte pouze provizi z prodaných dílů.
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
  highlight: {
    fontSize: 13, color: colors.text, textAlign: "center", lineHeight: 20,
    backgroundColor: "#FFF7ED", padding: 14, borderRadius: 10, borderWidth: 1, borderColor: "#FFEDD5",
  },
  backBtn: {
    marginTop: 24, paddingHorizontal: 24, paddingVertical: 12,
    borderRadius: 10, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
  },
  backBtnText: { fontSize: 15, fontWeight: "600", color: colors.text },
});

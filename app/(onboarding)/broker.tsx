import { View, Text, StyleSheet } from "react-native";
import { colors } from "@/src/theme/colors";
import { useAuthStore } from "@/src/stores/auth";

export default function BrokerOnboarding() {
  const user = useAuthStore((s) => s.user);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Onboarding makléře</Text>
      <Text style={styles.subtitle}>
        Krok {(user?.onboardingStep ?? 0) + 1} z 5
      </Text>
      <Text style={styles.placeholder}>
        Profil → Dokumenty → Školení → Smlouva → Schválení
      </Text>
      <Text style={styles.note}>Plná implementace — Sprint 2</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", justifyContent: "center", paddingHorizontal: 24 },
  title: { fontSize: 28, fontWeight: "700", color: colors.primary, textAlign: "center", marginBottom: 8 },
  subtitle: { fontSize: 18, textAlign: "center", marginBottom: 24 },
  placeholder: { fontSize: 14, color: "#6b7280", textAlign: "center", marginBottom: 8 },
  note: { fontSize: 12, color: "#9ca3af", textAlign: "center", fontStyle: "italic" },
});

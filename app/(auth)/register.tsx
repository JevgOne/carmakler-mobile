import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from "react-native";
import { router } from "expo-router";
import { colors } from "@/src/theme/colors";

export default function RegisterScreen() {
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Registrace</Text>
        <Text style={styles.subtitle}>Vyberte typ účtu</Text>

        <TouchableOpacity
          style={styles.card}
          onPress={() => router.push("/(auth)/register-broker")}
        >
          <Text style={styles.cardTitle}>Makléř</Text>
          <Text style={styles.cardDesc}>
            Mám pozvánku a chci se stát autokamléřem
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.card}
          onPress={() => {/* Buyer registration — future */}}
        >
          <Text style={styles.cardTitle}>Kupující</Text>
          <Text style={styles.cardDesc}>
            Hledám prověřené ojeté auto
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.backLink}
          onPress={() => router.back()}
        >
          <Text style={styles.backText}>Zpět na přihlášení</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  content: { flexGrow: 1, justifyContent: "center", paddingHorizontal: 24 },
  title: { fontSize: 28, fontWeight: "700", textAlign: "center", marginBottom: 8 },
  subtitle: { fontSize: 16, color: "#6b7280", textAlign: "center", marginBottom: 32 },
  card: {
    borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 12,
    padding: 20, marginBottom: 16,
  },
  cardTitle: { fontSize: 18, fontWeight: "600", marginBottom: 4 },
  cardDesc: { fontSize: 14, color: "#6b7280" },
  backLink: { marginTop: 16, alignItems: "center" },
  backText: { color: colors.primary, fontSize: 14 },
});

import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Alert } from "react-native";
import { router } from "expo-router";
import { authApi } from "@/src/api/auth";
import { colors } from "@/src/theme/colors";

export default function RegisterBrokerScreen() {
  const [token, setToken] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async () => {
    if (!token || !firstName || !lastName || !email || !phone || !password) {
      setError("Vyplňte všechna pole");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await authApi.registerBroker({ token, email, password, firstName, lastName, phone });
      Alert.alert(
        "Registrace úspěšná",
        "Nyní se můžete přihlásit.",
        [{ text: "OK", onPress: () => router.replace("/(auth)/login") }]
      );
    } catch (err: any) {
      setError(err.message || "Registrace se nezdařila");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Registrace makléře</Text>
        <Text style={styles.subtitle}>Zadejte pozvánkový kód a údaje</Text>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <TextInput style={styles.input} placeholder="Pozvánkový kód" value={token} onChangeText={setToken} autoCapitalize="none" />
        <TextInput style={styles.input} placeholder="Jméno" value={firstName} onChangeText={setFirstName} />
        <TextInput style={styles.input} placeholder="Příjmení" value={lastName} onChangeText={setLastName} />
        <TextInput style={styles.input} placeholder="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
        <TextInput style={styles.input} placeholder="Telefon" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        <TextInput style={styles.input} placeholder="Heslo" value={password} onChangeText={setPassword} secureTextEntry />

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleRegister}
          disabled={loading}
        >
          <Text style={styles.buttonText}>{loading ? "Registrace..." : "Zaregistrovat se"}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.backLink} onPress={() => router.back()}>
          <Text style={styles.backText}>Zpět</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  content: { flexGrow: 1, justifyContent: "center", paddingHorizontal: 24, paddingVertical: 40 },
  title: { fontSize: 24, fontWeight: "700", textAlign: "center", marginBottom: 8 },
  subtitle: { fontSize: 14, color: "#6b7280", textAlign: "center", marginBottom: 24 },
  error: { color: "#ef4444", textAlign: "center", marginBottom: 12, fontSize: 14 },
  input: {
    borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 12,
    paddingHorizontal: 16, paddingVertical: 14, fontSize: 16,
    marginBottom: 12, backgroundColor: "#f9fafb",
  },
  button: { backgroundColor: colors.primary, borderRadius: 12, paddingVertical: 16, marginTop: 8 },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: "#fff", textAlign: "center", fontSize: 16, fontWeight: "600" },
  backLink: { marginTop: 16, alignItems: "center" },
  backText: { color: colors.primary, fontSize: 14 },
});

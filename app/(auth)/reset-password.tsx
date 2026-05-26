import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, Alert } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { authApi } from "@/src/api/auth";
import { colors } from "@/src/theme/colors";

export default function ResetPasswordScreen() {
  const { token } = useLocalSearchParams<{ token: string }>();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!password || !confirmPassword) {
      setError("Vyplňte obě pole");
      return;
    }
    if (password !== confirmPassword) {
      setError("Hesla se neshodují");
      return;
    }
    if (password.length < 8) {
      setError("Heslo musí mít alespoň 8 znaků");
      return;
    }
    if (!token) {
      setError("Chybí reset token");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await authApi.resetPassword(token, password);
      Alert.alert(
        "Heslo změněno",
        "Nyní se můžete přihlásit s novým heslem.",
        [{ text: "OK", onPress: () => router.replace("/(auth)/login") }]
      );
    } catch (err: any) {
      setError(err.message || "Něco se pokazilo");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.content}>
        <Text style={styles.title}>Nové heslo</Text>
        <Text style={styles.subtitle}>Zadejte nové heslo pro váš účet</Text>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <TextInput
          style={styles.input}
          placeholder="Nové heslo"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TextInput
          style={styles.input}
          placeholder="Potvrzení hesla"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
        />

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={styles.buttonText}>{loading ? "Ukládání..." : "Nastavit heslo"}</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  content: { flex: 1, justifyContent: "center", paddingHorizontal: 24 },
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
});

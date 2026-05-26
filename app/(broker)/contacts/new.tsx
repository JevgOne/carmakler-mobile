import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from "react-native";
import { router } from "expo-router";
import { useCreateContact } from "@/src/hooks/useContacts";
import { colors } from "@/src/theme/colors";

export default function CreateContact() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [note, setNote] = useState("");
  const mutation = useCreateContact();

  const handleSubmit = () => {
    if (!name.trim() || !phone.trim()) {
      Alert.alert("Chyba", "Jméno a telefon jsou povinné");
      return;
    }
    mutation.mutate(
      { name: name.trim(), phone: phone.trim(), email: email.trim() || undefined, city: city.trim() || undefined, note: note.trim() || undefined },
      {
        onSuccess: () => {
          Alert.alert("Hotovo", "Kontakt byl vytvořen", [
            { text: "OK", onPress: () => router.back() },
          ]);
        },
        onError: (err: any) => {
          Alert.alert("Chyba", err.error || "Nepodařilo se vytvořit kontakt");
        },
      }
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.backText}>← Zpět</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Nový kontakt</Text>

      <TextInput style={styles.input} placeholder="Jméno *" value={name} onChangeText={setName} />
      <TextInput style={styles.input} placeholder="Telefon *" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      <TextInput style={styles.input} placeholder="Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
      <TextInput style={styles.input} placeholder="Město" value={city} onChangeText={setCity} />

      <TextInput
        style={[styles.input, styles.noteInput]}
        placeholder="Poznámka"
        value={note}
        onChangeText={setNote}
        multiline
        numberOfLines={3}
      />

      <TouchableOpacity
        style={[styles.submitBtn, mutation.isPending && styles.submitBtnDisabled]}
        onPress={handleSubmit}
        disabled={mutation.isPending}
      >
        <Text style={styles.submitBtnText}>
          {mutation.isPending ? "Ukládám..." : "Vytvořit kontakt"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  content: { paddingHorizontal: 24, paddingTop: 60, paddingBottom: 40 },
  backText: { fontSize: 16, color: colors.primary, fontWeight: "500", marginBottom: 16 },
  title: { fontSize: 24, fontWeight: "700", marginBottom: 24 },
  input: {
    borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 12,
    paddingHorizontal: 16, paddingVertical: 14, fontSize: 16, marginBottom: 12, backgroundColor: "#f9fafb",
  },
  noteInput: { height: 80, textAlignVertical: "top" },
  submitBtn: { marginTop: 24, paddingVertical: 16, borderRadius: 12, backgroundColor: colors.primary, alignItems: "center" },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnText: { fontSize: 16, fontWeight: "600", color: "#fff" },
});

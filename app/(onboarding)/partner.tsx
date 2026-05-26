import {
  View, Text, ScrollView, TextInput, TouchableOpacity, Alert,
  StyleSheet,
} from "react-native";
import { router } from "expo-router";
import { useState } from "react";
import * as ImagePicker from "expo-image-picker";
import { useAuthStore } from "@/src/stores/auth";
import { colors } from "@/src/theme/colors";

const STEPS = ["Profil", "Dokumenty", "Schválení"];

const PARTNER_TYPES = [
  { key: "autoservis", label: "Autoservis" },
  { key: "autobazar", label: "Autobazar" },
  { key: "poistovna", label: "Pojišťovna" },
  { key: "financovani", label: "Financování" },
  { key: "jine", label: "Jiné" },
];

export default function PartnerOnboarding() {
  const user = useAuthStore((s) => s.user);
  const currentStep = user?.onboardingStep ?? 1;

  return (
    <View style={styles.container}>
      {/* Progress */}
      <View style={styles.progressHeader}>
        <Text style={styles.headerTitle}>Onboarding partnera</Text>
        <View style={styles.progressBar}>
          {STEPS.map((label, i) => (
            <View key={i} style={styles.progressStep}>
              <View style={[
                styles.progressDot,
                i + 1 <= currentStep && styles.progressDotActive,
                i + 1 < currentStep && styles.progressDotCompleted,
              ]}>
                <Text style={[styles.progressDotText, i + 1 <= currentStep && styles.progressDotTextActive]}>
                  {i + 1 < currentStep ? "\u2713" : i + 1}
                </Text>
              </View>
              <Text style={[styles.progressLabel, i + 1 <= currentStep && styles.progressLabelActive]}>
                {label}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <ScrollView style={styles.content} keyboardShouldPersistTaps="handled">
        {currentStep === 1 && <ProfileStep />}
        {currentStep === 2 && <DocumentsStep />}
        {currentStep >= 3 && <WaitingStep />}
      </ScrollView>
    </View>
  );
}

// ── Step 1: Profile ───────────────────────────────────────────────

function ProfileStep() {
  const [companyName, setCompanyName] = useState("");
  const [ico, setIco] = useState("");
  const [partnerType, setPartnerType] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!companyName || !ico || !partnerType || !phone) {
      return Alert.alert("Chyba", "Vyplňte všechna povinná pole");
    }

    setSubmitting(true);
    try {
      // Backend route for partner profile to be implemented
      Alert.alert("Hotovo", "Profil uložen. Pokračujte nahráním dokumentů.");
    } catch {
      Alert.alert("Chyba", "Nepodařilo se uložit profil");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View>
      <Text style={styles.stepTitle}>1. Profil partnera</Text>
      <Text style={styles.stepDesc}>Zadejte základní informace o vaší firmě.</Text>

      <Text style={styles.label}>Název firmy *</Text>
      <TextInput style={styles.input} value={companyName} onChangeText={setCompanyName} placeholder="Autoservis ABC s.r.o." />

      <Text style={styles.label}>IČO *</Text>
      <TextInput style={styles.input} value={ico} onChangeText={setIco} placeholder="12345678" keyboardType="numeric" />

      <Text style={styles.label}>Typ partnera *</Text>
      <View style={styles.chipRow}>
        {PARTNER_TYPES.map((pt) => (
          <TouchableOpacity
            key={pt.key}
            style={[styles.chip, partnerType === pt.key && styles.chipActive]}
            onPress={() => setPartnerType(pt.key)}
          >
            <Text style={[styles.chipText, partnerType === pt.key && styles.chipTextActive]}>{pt.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Adresa</Text>
      <TextInput style={styles.input} value={address} onChangeText={setAddress} placeholder="Ulice 123, Město" />

      <Text style={styles.label}>Telefon *</Text>
      <TextInput style={styles.input} value={phone} onChangeText={setPhone} placeholder="+420 xxx xxx xxx" keyboardType="phone-pad" />

      <Text style={styles.label}>Web</Text>
      <TextInput style={styles.input} value={website} onChangeText={setWebsite} placeholder="https://www.example.cz" keyboardType="url" />

      <Text style={styles.label}>Popis spolupráce</Text>
      <TextInput
        style={[styles.input, { height: 80, textAlignVertical: "top" }]}
        value={description}
        onChangeText={setDescription}
        multiline
        placeholder="Jakou spolupráci nabízíte..."
      />

      <TouchableOpacity
        style={[styles.submitBtn, submitting && { opacity: 0.5 }]}
        onPress={handleSubmit}
        disabled={submitting}
      >
        <Text style={styles.submitBtnText}>
          {submitting ? "Ukládám..." : "Uložit a pokračovat"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

// ── Step 2: Documents ─────────────────────────────────────────────

function DocumentsStep() {
  const [tradeLicense, setTradeLicense] = useState<{ uri: string } | null>(null);
  const [idDocument, setIdDocument] = useState<{ uri: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const pickDocument = async (setter: typeof setTradeLicense) => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.9,
    });
    if (!result.canceled && result.assets[0]) {
      setter({ uri: result.assets[0].uri });
    }
  };

  const handleSubmit = async () => {
    if (!tradeLicense || !idDocument) {
      return Alert.alert("Chyba", "Nahrajte oba dokumenty");
    }

    setSubmitting(true);
    try {
      // Backend route for partner documents to be implemented
      Alert.alert("Hotovo", "Dokumenty nahrány. Čekejte na schválení.");
    } catch {
      Alert.alert("Chyba", "Nepodařilo se nahrát dokumenty");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View>
      <Text style={styles.stepTitle}>2. Dokumenty</Text>
      <Text style={styles.stepDesc}>Nahrajte dokumenty pro ověření firmy.</Text>

      <View style={styles.docRow}>
        <Text style={styles.docLabel}>Výpis z obchodního rejstříku / ŽL *</Text>
        <TouchableOpacity style={styles.docBtn} onPress={() => pickDocument(setTradeLicense)}>
          <Text style={styles.docBtnText}>{tradeLicense ? "Vybráno \u2713" : "Vybrat soubor"}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.docRow}>
        <Text style={styles.docLabel}>Občanský průkaz jednatele *</Text>
        <TouchableOpacity style={styles.docBtn} onPress={() => pickDocument(setIdDocument)}>
          <Text style={styles.docBtnText}>{idDocument ? "Vybráno \u2713" : "Vybrat soubor"}</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[styles.submitBtn, submitting && { opacity: 0.5 }]}
        onPress={handleSubmit}
        disabled={submitting}
      >
        <Text style={styles.submitBtnText}>
          {submitting ? "Nahrávám..." : "Nahrát a dokončit"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

// ── Step 3: Waiting ───────────────────────────────────────────────

function WaitingStep() {
  return (
    <View style={styles.waitingContainer}>
      <Text style={styles.waitingIcon}>{"\u2705"}</Text>
      <Text style={styles.waitingTitle}>Žádost odeslána!</Text>
      <Text style={styles.waitingText}>
        Vaši žádost o partnerství ověříme a ozveme se vám.
        Děkujeme za zájem o spolupráci.
      </Text>
      <TouchableOpacity style={styles.waitingBtn} onPress={() => router.replace("/(auth)/login")}>
        <Text style={styles.waitingBtnText}>Zpět na přihlášení</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  progressHeader: { paddingTop: 56, paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  headerTitle: { fontSize: 20, fontWeight: "700", color: colors.text, textAlign: "center", marginBottom: 16 },
  progressBar: { flexDirection: "row", justifyContent: "space-between" },
  progressStep: { alignItems: "center", flex: 1 },
  progressDot: {
    width: 28, height: 28, borderRadius: 14, backgroundColor: colors.surface,
    borderWidth: 2, borderColor: colors.border, alignItems: "center", justifyContent: "center",
  },
  progressDotActive: { borderColor: colors.primary },
  progressDotCompleted: { backgroundColor: colors.primary, borderColor: colors.primary },
  progressDotText: { fontSize: 12, fontWeight: "700", color: colors.textMuted },
  progressDotTextActive: { color: colors.primary },
  progressLabel: { fontSize: 10, color: colors.textMuted, marginTop: 4 },
  progressLabelActive: { color: colors.primary, fontWeight: "600" },
  content: { flex: 1, padding: 20 },
  stepTitle: { fontSize: 20, fontWeight: "700", color: colors.text, marginBottom: 8 },
  stepDesc: { fontSize: 14, color: colors.textSecondary, marginBottom: 20, lineHeight: 20 },
  label: { fontSize: 14, fontWeight: "600", color: colors.text, marginTop: 14, marginBottom: 6 },
  input: {
    borderWidth: 1, borderColor: colors.border, borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 15,
    color: colors.text, backgroundColor: colors.surface,
  },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 13, fontWeight: "600", color: colors.textSecondary },
  chipTextActive: { color: "#fff" },
  submitBtn: { backgroundColor: colors.primary, paddingVertical: 16, borderRadius: 12, alignItems: "center", marginTop: 24, marginBottom: 40 },
  submitBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  docRow: { marginTop: 14 },
  docLabel: { fontSize: 14, fontWeight: "600", color: colors.text, marginBottom: 6 },
  docBtn: {
    paddingVertical: 14, borderRadius: 10, borderWidth: 1, borderStyle: "dashed",
    borderColor: colors.border, alignItems: "center", backgroundColor: colors.surface,
  },
  docBtnText: { color: colors.textSecondary, fontWeight: "600", fontSize: 14 },
  waitingContainer: { alignItems: "center", paddingTop: 60 },
  waitingIcon: { fontSize: 48, marginBottom: 16 },
  waitingTitle: { fontSize: 22, fontWeight: "700", color: colors.text, marginBottom: 8 },
  waitingText: { fontSize: 14, color: colors.textSecondary, textAlign: "center", lineHeight: 20, paddingHorizontal: 20 },
  waitingBtn: { marginTop: 24, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 10, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  waitingBtnText: { fontSize: 15, fontWeight: "600", color: colors.text },
});

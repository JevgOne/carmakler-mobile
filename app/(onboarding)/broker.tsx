import {
  View, Text, ScrollView, TextInput, TouchableOpacity, Alert,
  ActivityIndicator, StyleSheet,
} from "react-native";
import { router } from "expo-router";
import { useState } from "react";
import * as ImagePicker from "expo-image-picker";
import { useAuthStore } from "@/src/stores/auth";
import {
  useUpdateProfile, useUploadDocuments, useSubmitQuiz,
  useContract, useSignContract,
} from "@/src/hooks/useOnboarding";
import { QUIZ_QUESTIONS } from "@/src/api/onboarding";
import { colors } from "@/src/theme/colors";

const STEPS = ["Profil", "Dokumenty", "Kvíz", "Smlouva", "Schválení"];

const CITY_OPTIONS = [
  "Praha", "Brno", "Ostrava", "Plzeň", "Liberec",
  "Olomouc", "České Budějovice", "Hradec Králové", "Ústí nad Labem", "Pardubice",
];

export default function BrokerOnboarding() {
  const user = useAuthStore((s) => s.user);
  const currentStep = user?.onboardingStep ?? 1;

  return (
    <View style={styles.container}>
      {/* Progress */}
      <View style={styles.progressHeader}>
        <Text style={styles.headerTitle}>Onboarding makléře</Text>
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
        {currentStep === 3 && <QuizStep />}
        {currentStep === 4 && <ContractStep />}
        {currentStep >= 5 && <WaitingStep />}
      </ScrollView>
    </View>
  );
}

// ── Step 1: Profile ───────────────────────────────────────────────

function ProfileStep() {
  const updateProfile = useUpdateProfile();
  const [bio, setBio] = useState("");
  const [specializations, setSpecializations] = useState("");
  const [selectedCities, setSelectedCities] = useState<string[]>([]);
  const [iban, setIban] = useState("");
  const [photo, setPhoto] = useState<{ uri: string; name: string; type: string } | null>(null);

  const toggleCity = (city: string) => {
    setSelectedCities((prev) =>
      prev.includes(city) ? prev.filter((c) => c !== city) : [...prev, city]
    );
  };

  const pickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      setPhoto({
        uri: asset.uri,
        name: asset.fileName ?? "photo.jpg",
        type: asset.mimeType ?? "image/jpeg",
      });
    }
  };

  const handleSubmit = () => {
    if (selectedCities.length === 0) return Alert.alert("Chyba", "Vyberte alespoň jedno město");
    if (!iban.trim()) return Alert.alert("Chyba", "Zadejte bankovní účet");

    updateProfile.mutate(
      { bio, specializations, cities: selectedCities, iban, photo: photo ?? undefined },
      {
        onSuccess: () => Alert.alert("Hotovo", "Profil uložen. Pokračujte nahráním dokumentů."),
        onError: (err: unknown) => Alert.alert("Chyba", (err as { error?: string })?.error ?? "Nepodařilo se uložit profil"),
      }
    );
  };

  return (
    <View>
      <Text style={styles.stepTitle}>1. Profil makléře</Text>

      <TouchableOpacity style={styles.photoBtn} onPress={pickPhoto}>
        <Text style={styles.photoBtnText}>{photo ? "Fotka vybrána \u2713" : "Vybrat profilovou fotku"}</Text>
      </TouchableOpacity>

      <Text style={styles.label}>Bio</Text>
      <TextInput style={styles.input} value={bio} onChangeText={setBio} placeholder="Krátce o vás..." multiline />

      <Text style={styles.label}>Specializace</Text>
      <TextInput style={styles.input} value={specializations} onChangeText={setSpecializations} placeholder="např. Osobní auta, SUV" />

      <Text style={styles.label}>Města působnosti *</Text>
      <View style={styles.chipRow}>
        {CITY_OPTIONS.map((city) => (
          <TouchableOpacity
            key={city}
            style={[styles.chip, selectedCities.includes(city) && styles.chipActive]}
            onPress={() => toggleCity(city)}
          >
            <Text style={[styles.chipText, selectedCities.includes(city) && styles.chipTextActive]}>{city}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Bankovní účet *</Text>
      <TextInput style={styles.input} value={iban} onChangeText={setIban} placeholder="1234567890/0800" />

      <TouchableOpacity
        style={[styles.submitBtn, updateProfile.isPending && { opacity: 0.5 }]}
        onPress={handleSubmit}
        disabled={updateProfile.isPending}
      >
        <Text style={styles.submitBtnText}>
          {updateProfile.isPending ? "Ukládám..." : "Uložit a pokračovat"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

// ── Step 2: Documents ─────────────────────────────────────────────

function DocumentsStep() {
  const uploadDocs = useUploadDocuments();
  const [tradeLicense, setTradeLicense] = useState<{ uri: string; name: string; type: string } | null>(null);
  const [idFront, setIdFront] = useState<{ uri: string; name: string; type: string } | null>(null);
  const [idBack, setIdBack] = useState<{ uri: string; name: string; type: string } | null>(null);

  const pickDocument = async (setter: typeof setTradeLicense) => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.9,
    });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      setter({
        uri: asset.uri,
        name: asset.fileName ?? "document.jpg",
        type: asset.mimeType ?? "image/jpeg",
      });
    }
  };

  const handleSubmit = () => {
    if (!tradeLicense || !idFront || !idBack) {
      return Alert.alert("Chyba", "Nahrajte všechny 3 dokumenty");
    }

    uploadDocs.mutate(
      { tradeLicense, idFront, idBack },
      {
        onSuccess: () => Alert.alert("Hotovo", "Dokumenty nahrány. Pokračujte kvízem."),
        onError: (err: unknown) => Alert.alert("Chyba", (err as { error?: string })?.error ?? "Nepodařilo se nahrát dokumenty"),
      }
    );
  };

  return (
    <View>
      <Text style={styles.stepTitle}>2. Dokumenty</Text>
      <Text style={styles.stepDesc}>Nahrajte potřebné dokumenty pro ověření vaší identity.</Text>

      <DocUploadRow label="Živnostenský list *" file={tradeLicense} onPick={() => pickDocument(setTradeLicense)} />
      <DocUploadRow label="Občanský průkaz — přední strana *" file={idFront} onPick={() => pickDocument(setIdFront)} />
      <DocUploadRow label="Občanský průkaz — zadní strana *" file={idBack} onPick={() => pickDocument(setIdBack)} />

      <TouchableOpacity
        style={[styles.submitBtn, uploadDocs.isPending && { opacity: 0.5 }]}
        onPress={handleSubmit}
        disabled={uploadDocs.isPending}
      >
        <Text style={styles.submitBtnText}>
          {uploadDocs.isPending ? "Nahrávám..." : "Nahrát a pokračovat"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

function DocUploadRow({ label, file, onPick }: {
  label: string; file: { uri: string } | null; onPick: () => void;
}) {
  return (
    <View style={styles.docRow}>
      <Text style={styles.docLabel}>{label}</Text>
      <TouchableOpacity style={styles.docBtn} onPress={onPick}>
        <Text style={styles.docBtnText}>{file ? "Vybráno \u2713" : "Vybrat soubor"}</Text>
      </TouchableOpacity>
    </View>
  );
}

// ── Step 3: Quiz ──────────────────────────────────────────────────

function QuizStep() {
  const submitQuiz = useSubmitQuiz();
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<{ score: number; passed: boolean } | null>(null);

  const selectAnswer = (qi: number, ai: number) => {
    if (result) return;
    setAnswers((prev) => ({ ...prev, [qi]: ai }));
  };

  const handleSubmit = () => {
    if (Object.keys(answers).length < QUIZ_QUESTIONS.length) {
      return Alert.alert("Chyba", "Odpovězte na všechny otázky");
    }

    const answerArray = Object.entries(answers).map(([q, a]) => ({
      questionIndex: parseInt(q),
      answerIndex: a,
    }));

    submitQuiz.mutate(answerArray, {
      onSuccess: (data) => {
        setResult({ score: data.score, passed: data.passed });
        if (data.passed) {
          Alert.alert("Gratulujeme!", `Dosáhli jste ${data.score}%. Pokračujte k smlouvě.`);
        } else {
          Alert.alert("Bohužel", `Dosáhli jste ${data.score}%. Potřebujete alespoň 80%. Zkuste to znovu.`);
          setAnswers({});
          setResult(null);
        }
      },
      onError: () => Alert.alert("Chyba", "Nepodařilo se odeslat kvíz"),
    });
  };

  return (
    <View>
      <Text style={styles.stepTitle}>3. Školící kvíz</Text>
      <Text style={styles.stepDesc}>
        Odpovězte na 10 otázek. K úspěchu potřebujete alespoň 80%.
      </Text>

      {QUIZ_QUESTIONS.map((q, qi) => (
        <View key={qi} style={styles.questionCard}>
          <Text style={styles.questionText}>{qi + 1}. {q.question}</Text>
          {q.options.map((opt, oi) => (
            <TouchableOpacity
              key={oi}
              style={[styles.optionBtn, answers[qi] === oi && styles.optionBtnActive]}
              onPress={() => selectAnswer(qi, oi)}
            >
              <Text style={[styles.optionText, answers[qi] === oi && styles.optionTextActive]}>
                {opt}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      ))}

      <TouchableOpacity
        style={[styles.submitBtn, submitQuiz.isPending && { opacity: 0.5 }]}
        onPress={handleSubmit}
        disabled={submitQuiz.isPending}
      >
        <Text style={styles.submitBtnText}>
          {submitQuiz.isPending ? "Odesílám..." : "Odeslat odpovědi"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

// ── Step 4: Contract ──────────────────────────────────────────────

function ContractStep() {
  const { data: contractData, isLoading } = useContract();
  const signContract = useSignContract();
  const [agreed, setAgreed] = useState(false);

  const handleSign = () => {
    if (!agreed) return Alert.alert("Chyba", "Musíte souhlasit s podmínkami smlouvy");

    const user = useAuthStore.getState().user;
    const signature = `${user?.firstName} ${user?.lastName}`;

    signContract.mutate(signature, {
      onSuccess: () => Alert.alert("Hotovo", "Smlouva podepsána. Čekejte na aktivaci účtu."),
      onError: () => Alert.alert("Chyba", "Nepodařilo se podepsat smlouvu"),
    });
  };

  if (isLoading) {
    return <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />;
  }

  return (
    <View>
      <Text style={styles.stepTitle}>4. Makléřská smlouva</Text>
      <Text style={styles.stepDesc}>Přečtěte si smlouvu a potvrďte souhlas.</Text>

      {contractData?.contract && (
        <View style={styles.contractCard}>
          <Text style={styles.contractTitle}>{contractData.contract.title}</Text>
          <Text style={styles.contractDate}>{contractData.contract.date}</Text>
          {contractData.contract.sections.map((s, i) => (
            <View key={i} style={{ marginTop: 12 }}>
              <Text style={styles.contractHeading}>{s.heading}</Text>
              <Text style={styles.contractContent}>{s.content}</Text>
            </View>
          ))}
        </View>
      )}

      <TouchableOpacity style={styles.checkboxRow} onPress={() => setAgreed(!agreed)}>
        <View style={[styles.checkbox, agreed && styles.checkboxChecked]}>
          {agreed && <Text style={styles.checkboxMark}>{"\u2713"}</Text>}
        </View>
        <Text style={styles.checkboxLabel}>
          Souhlasím s podmínkami makléřské smlouvy
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.submitBtn, (signContract.isPending || !agreed) && { opacity: 0.5 }]}
        onPress={handleSign}
        disabled={signContract.isPending || !agreed}
      >
        <Text style={styles.submitBtnText}>
          {signContract.isPending ? "Podepisuji..." : "Podepsat smlouvu"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

// ── Step 5: Waiting ───────────────────────────────────────────────

function WaitingStep() {
  return (
    <View style={styles.waitingContainer}>
      <Text style={styles.waitingIcon}>{"\u2705"}</Text>
      <Text style={styles.waitingTitle}>Onboarding dokončen!</Text>
      <Text style={styles.waitingText}>
        Vaše žádost čeká na schválení. Jakmile bude váš účet aktivován,
        budeme vás informovat.
      </Text>
      <TouchableOpacity style={styles.waitingBtn} onPress={() => router.replace("/(auth)/login")}>
        <Text style={styles.waitingBtnText}>Zpět na přihlášení</Text>
      </TouchableOpacity>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────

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
  progressLabel: { fontSize: 9, color: colors.textMuted, marginTop: 4 },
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
  photoBtn: {
    paddingVertical: 14, borderRadius: 10, borderWidth: 1, borderStyle: "dashed",
    borderColor: colors.primary, alignItems: "center", marginBottom: 8,
  },
  photoBtnText: { color: colors.primary, fontWeight: "600", fontSize: 14 },
  submitBtn: { backgroundColor: colors.primary, paddingVertical: 16, borderRadius: 12, alignItems: "center", marginTop: 24, marginBottom: 40 },
  submitBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  // Documents
  docRow: { marginTop: 14 },
  docLabel: { fontSize: 14, fontWeight: "600", color: colors.text, marginBottom: 6 },
  docBtn: {
    paddingVertical: 14, borderRadius: 10, borderWidth: 1, borderStyle: "dashed",
    borderColor: colors.border, alignItems: "center", backgroundColor: colors.surface,
  },
  docBtnText: { color: colors.textSecondary, fontWeight: "600", fontSize: 14 },
  // Quiz
  questionCard: {
    marginBottom: 16, padding: 14, backgroundColor: colors.surface,
    borderRadius: 12, borderWidth: 1, borderColor: colors.border,
  },
  questionText: { fontSize: 14, fontWeight: "600", color: colors.text, marginBottom: 10, lineHeight: 20 },
  optionBtn: {
    paddingVertical: 10, paddingHorizontal: 14, borderRadius: 8,
    borderWidth: 1, borderColor: colors.border, marginBottom: 6,
  },
  optionBtnActive: { borderColor: colors.primary, backgroundColor: "#FFF7ED" },
  optionText: { fontSize: 14, color: colors.textSecondary },
  optionTextActive: { color: colors.primary, fontWeight: "600" },
  // Contract
  contractCard: {
    padding: 16, backgroundColor: colors.surface, borderRadius: 12,
    borderWidth: 1, borderColor: colors.border, marginBottom: 16,
  },
  contractTitle: { fontSize: 16, fontWeight: "700", color: colors.text, textAlign: "center" },
  contractDate: { fontSize: 12, color: colors.textMuted, textAlign: "center", marginTop: 4 },
  contractHeading: { fontSize: 14, fontWeight: "700", color: colors.text },
  contractContent: { fontSize: 13, color: colors.textSecondary, lineHeight: 18, marginTop: 4 },
  checkboxRow: { flexDirection: "row", alignItems: "center", marginTop: 16, gap: 10 },
  checkbox: {
    width: 24, height: 24, borderRadius: 6, borderWidth: 2,
    borderColor: colors.border, alignItems: "center", justifyContent: "center",
  },
  checkboxChecked: { backgroundColor: colors.primary, borderColor: colors.primary },
  checkboxMark: { color: "#fff", fontSize: 14, fontWeight: "700" },
  checkboxLabel: { flex: 1, fontSize: 14, color: colors.text },
  // Waiting
  waitingContainer: { alignItems: "center", paddingTop: 60 },
  waitingIcon: { fontSize: 48, marginBottom: 16 },
  waitingTitle: { fontSize: 22, fontWeight: "700", color: colors.text, marginBottom: 8 },
  waitingText: { fontSize: 14, color: colors.textSecondary, textAlign: "center", lineHeight: 20, paddingHorizontal: 20 },
  waitingBtn: { marginTop: 24, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 10, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  waitingBtnText: { fontSize: 15, fontWeight: "600", color: colors.text },
});

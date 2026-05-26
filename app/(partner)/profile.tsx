import { View, Text, ScrollView, TextInput, TouchableOpacity, Alert, StyleSheet } from "react-native";
import { router } from "expo-router";
import { useState, useEffect } from "react";
import { useAuthStore } from "@/src/stores/auth";
import { useBiometric } from "@/src/hooks/useBiometric";
import { usePartnerProfile, useUpdatePartnerProfile } from "@/src/hooks/usePartner";
import { LegalLinks } from "@/src/components/LegalLinks";
import { colors } from "@/src/theme/colors";

const DAYS = [
  { key: "monday", label: "Pondělí" },
  { key: "tuesday", label: "Úterý" },
  { key: "wednesday", label: "Středa" },
  { key: "thursday", label: "Čtvrtek" },
  { key: "friday", label: "Pátek" },
  { key: "saturday", label: "Sobota" },
  { key: "sunday", label: "Neděle" },
];

export default function PartnerProfile() {
  const { user, logout } = useAuthStore();
  const { isAvailable, biometricType, biometricEnabled, setBiometricEnabled } = useBiometric();
  const { data: profile, isLoading } = usePartnerProfile();
  const updateMutation = useUpdatePartnerProfile();

  const isBazar = user?.role === "PARTNER_BAZAR";

  const [description, setDescription] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [web, setWeb] = useState("");
  const [address, setAddress] = useState("");
  const [openingHours, setOpeningHours] = useState<Record<string, { open: string; close: string }>>({});
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (profile) {
      setDescription(profile.description ?? "");
      setPhone(profile.phone ?? "");
      setEmail(profile.email ?? "");
      setWeb(profile.web ?? "");
      setAddress(profile.address ?? "");
      if (profile.openingHours) {
        setOpeningHours(profile.openingHours as Record<string, { open: string; close: string }>);
      }
    }
  }, [profile]);

  const handleSave = () => {
    updateMutation.mutate(
      {
        description: description || undefined,
        phone: phone || undefined,
        email: email || undefined,
        web: web || undefined,
        address: address || undefined,
        ...(isBazar ? { openingHours } : {}),
      },
      {
        onSuccess: () => {
          setDirty(false);
          Alert.alert("Uloženo", "Profil byl aktualizován.");
        },
        onError: () => Alert.alert("Chyba", "Nepodařilo se uložit profil."),
      },
    );
  };

  const updateHours = (day: string, field: "open" | "close", value: string) => {
    setOpeningHours((prev) => ({
      ...prev,
      [day]: { ...prev[day], [field]: value },
    }));
    setDirty(true);
  };

  const handleLogout = async () => {
    await logout();
    router.replace("/(auth)/login");
  };

  const initials = user
    ? `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase()
    : "?";

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      {/* Profile Header */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.name}>{profile?.name || `${user?.firstName} ${user?.lastName}`}</Text>
        <View style={[styles.typeBadge, { backgroundColor: isBazar ? "#DBEAFE" : "#FEF3C7" }]}>
          <Text style={[styles.typeText, { color: isBazar ? "#2563EB" : "#D97706" }]}>
            {isBazar ? "Autobazar" : "Vrakoviště"}
          </Text>
        </View>
      </View>

      {/* Company Info Form */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Informace o firmě</Text>

        <Text style={styles.label}>Popis</Text>
        <TextInput
          style={[styles.input, { height: 80, textAlignVertical: "top" }]}
          value={description}
          onChangeText={(v) => { setDescription(v); setDirty(true); }}
          multiline
          placeholder="Popis vaší firmy..."
        />

        <Text style={styles.label}>Telefon</Text>
        <TextInput
          style={styles.input}
          value={phone}
          onChangeText={(v) => { setPhone(v); setDirty(true); }}
          keyboardType="phone-pad"
        />

        <Text style={styles.label}>E-mail</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={(v) => { setEmail(v); setDirty(true); }}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Text style={styles.label}>Web</Text>
        <TextInput
          style={styles.input}
          value={web}
          onChangeText={(v) => { setWeb(v); setDirty(true); }}
          autoCapitalize="none"
          placeholder="https://..."
        />

        <Text style={styles.label}>Adresa</Text>
        <TextInput
          style={styles.input}
          value={address}
          onChangeText={(v) => { setAddress(v); setDirty(true); }}
        />
      </View>

      {/* Opening Hours (BAZAR only) */}
      {isBazar && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Otevírací doba</Text>
          {DAYS.map((day) => (
            <View key={day.key} style={styles.dayRow}>
              <Text style={styles.dayLabel}>{day.label}</Text>
              <TextInput
                style={styles.timeInput}
                value={openingHours[day.key]?.open ?? ""}
                onChangeText={(v) => updateHours(day.key, "open", v)}
                placeholder="08:00"
                maxLength={5}
              />
              <Text style={styles.timeSeparator}>–</Text>
              <TextInput
                style={styles.timeInput}
                value={openingHours[day.key]?.close ?? ""}
                onChangeText={(v) => updateHours(day.key, "close", v)}
                placeholder="17:00"
                maxLength={5}
              />
            </View>
          ))}
        </View>
      )}

      {/* Save Button */}
      {dirty && (
        <View style={styles.section}>
          <TouchableOpacity
            style={[styles.saveButton, updateMutation.isPending && { opacity: 0.5 }]}
            onPress={handleSave}
            disabled={updateMutation.isPending}
          >
            <Text style={styles.saveText}>
              {updateMutation.isPending ? "Ukládám..." : "Uložit změny"}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Aplikace</Text>
        <View style={styles.settingsCard}>
          {isAvailable && (
            <TouchableOpacity style={styles.settingsRow} onPress={() => setBiometricEnabled(!biometricEnabled)}>
              <Text style={styles.settingsLabel}>{biometricType || "Biometrické"} přihlášení</Text>
              <Text style={[styles.settingsValue, { color: biometricEnabled ? colors.success : colors.textMuted }]}>
                {biometricEnabled ? "Zapnuto" : "Vypnuto"}
              </Text>
            </TouchableOpacity>
          )}
          <View style={styles.settingsRow}>
            <Text style={styles.settingsLabel}>Verze aplikace</Text>
            <Text style={styles.settingsValue}>1.0.0</Text>
          </View>
        </View>
      </View>

      <View style={{ paddingHorizontal: 24 }}>
        <LegalLinks />
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Odhlásit se</Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { paddingTop: 60, alignItems: "center", paddingBottom: 24 },
  avatar: {
    width: 72, height: 72, borderRadius: 36, backgroundColor: colors.primary,
    alignItems: "center", justifyContent: "center", marginBottom: 12,
  },
  avatarText: { fontSize: 28, fontWeight: "700", color: "#fff" },
  name: { fontSize: 22, fontWeight: "700", color: colors.text },
  typeBadge: { marginTop: 6, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  typeText: { fontSize: 12, fontWeight: "700" },
  section: { paddingHorizontal: 24, marginTop: 20 },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: colors.text, marginBottom: 12 },
  label: { fontSize: 14, fontWeight: "600", color: colors.text, marginTop: 12, marginBottom: 6 },
  input: {
    borderWidth: 1, borderColor: colors.border, borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 15,
    color: colors.text, backgroundColor: colors.surface,
  },
  dayRow: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  dayLabel: { width: 80, fontSize: 14, color: colors.text },
  timeInput: {
    width: 70, borderWidth: 1, borderColor: colors.border, borderRadius: 8,
    paddingHorizontal: 8, paddingVertical: 8, textAlign: "center", fontSize: 14,
    backgroundColor: colors.surface,
  },
  timeSeparator: { marginHorizontal: 8, fontSize: 16, color: colors.textSecondary },
  saveButton: { backgroundColor: colors.primary, paddingVertical: 16, borderRadius: 12, alignItems: "center" },
  saveText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  settingsCard: {
    backgroundColor: colors.surface, borderRadius: 12,
    borderWidth: 1, borderColor: colors.border, overflow: "hidden",
  },
  settingsRow: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingHorizontal: 16, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  settingsLabel: { fontSize: 14, color: colors.text },
  settingsValue: { fontSize: 14, color: colors.textSecondary, fontWeight: "600" },
  logoutButton: {
    marginHorizontal: 24, marginTop: 24, paddingVertical: 16,
    borderRadius: 12, backgroundColor: "#FEE2E2", alignItems: "center",
  },
  logoutText: { color: "#EF4444", fontSize: 16, fontWeight: "600" },
});

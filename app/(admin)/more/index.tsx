import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { router } from "expo-router";
import { useAuthStore } from "@/src/stores/auth";
import { colors } from "@/src/theme/colors";

const MENU_ITEMS = [
  { label: "Leady", route: "/(admin)/more/leads", icon: "📋" },
  { label: "Notifikace", route: "/(admin)/more/notifications", icon: "🔔" },
  { label: "Profil & Nastavení", route: "/(admin)/more/profile", icon: "⚙️" },
];

export default function AdminMore() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const handleLogout = async () => {
    await logout();
    router.replace("/(auth)/login");
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Více</Text>
        <Text style={styles.subtitle}>{user?.firstName} {user?.lastName} • {user?.role}</Text>
      </View>

      <View style={styles.menu}>
        {MENU_ITEMS.map((item) => (
          <TouchableOpacity key={item.label} style={styles.menuItem} onPress={() => router.push(item.route as never)}>
            <Text style={styles.menuIcon}>{item.icon}</Text>
            <Text style={styles.menuLabel}>{item.label}</Text>
            <Text style={styles.menuArrow}>→</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Odhlásit se</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", paddingHorizontal: 24 },
  header: { paddingTop: 60 },
  title: { fontSize: 24, fontWeight: "700" },
  subtitle: { fontSize: 14, color: "#6b7280", marginTop: 4 },
  menu: { marginTop: 32 },
  menuItem: { flexDirection: "row", alignItems: "center", paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: "#F3F4F6" },
  menuIcon: { fontSize: 20, width: 36 },
  menuLabel: { flex: 1, fontSize: 16, fontWeight: "500" },
  menuArrow: { fontSize: 16, color: "#9ca3af" },
  logoutButton: { marginTop: 40, paddingVertical: 16, borderRadius: 12, backgroundColor: "#FEF2F2", alignItems: "center" },
  logoutText: { color: "#EF4444", fontSize: 16, fontWeight: "600" },
});

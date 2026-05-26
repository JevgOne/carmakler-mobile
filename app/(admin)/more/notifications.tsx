import { View, Text, TouchableOpacity, FlatList, StyleSheet } from "react-native";
import { useAdminNotifications, useMarkNotificationsRead } from "@/src/hooks/useAdmin";
import { colors } from "@/src/theme/colors";

const TYPE_ICONS: Record<string, string> = {
  SYSTEM: "🔧", COMMISSION: "💰", VEHICLE: "🚗", MESSAGE: "💬",
};

export default function AdminNotifications() {
  const { data, isLoading, refetch } = useAdminNotifications();
  const markRead = useMarkNotificationsRead();

  const handleMarkAllRead = () => {
    const unreadIds = data?.notifications.filter(n => !n.read).map(n => n.id) || [];
    if (unreadIds.length > 0) markRead.mutate(unreadIds);
  };

  const renderNotification = ({ item }: { item: { id: string; title: string; body: string; type: string; read: boolean; createdAt: string } }) => (
    <TouchableOpacity
      style={[styles.notifItem, !item.read && styles.notifUnread]}
      onPress={() => { if (!item.read) markRead.mutate([item.id]); }}
    >
      <Text style={styles.notifIcon}>{TYPE_ICONS[item.type] || "📌"}</Text>
      <View style={styles.notifContent}>
        <Text style={[styles.notifTitle, !item.read && { fontWeight: "700" }]}>{item.title}</Text>
        <Text style={styles.notifBody} numberOfLines={2}>{item.body}</Text>
        <Text style={styles.notifDate}>{new Date(item.createdAt).toLocaleString("cs-CZ")}</Text>
      </View>
      {!item.read && <View style={styles.unreadDot} />}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Notifikace</Text>
        {(data?.unreadCount ?? 0) > 0 && (
          <TouchableOpacity onPress={handleMarkAllRead}>
            <Text style={styles.markAllText}>Označit vše</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={data?.notifications || []}
        keyExtractor={(item) => item.id}
        renderItem={renderNotification}
        refreshing={isLoading}
        onRefresh={refetch}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>{isLoading ? "Načítám..." : "Žádné notifikace"}</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 24, paddingTop: 60 },
  title: { fontSize: 24, fontWeight: "700" },
  markAllText: { fontSize: 13, color: colors.primary, fontWeight: "500" },
  list: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 40 },
  notifItem: { flexDirection: "row", paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#F3F4F6" },
  notifUnread: { backgroundColor: "#FFFBEB", marginHorizontal: -12, paddingHorizontal: 12, borderRadius: 8, marginBottom: 4 },
  notifIcon: { fontSize: 20, marginRight: 12, marginTop: 2 },
  notifContent: { flex: 1 },
  notifTitle: { fontSize: 14, fontWeight: "500" },
  notifBody: { fontSize: 13, color: "#6b7280", marginTop: 4 },
  notifDate: { fontSize: 11, color: "#9ca3af", marginTop: 4 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary, marginTop: 6 },
  empty: { textAlign: "center", color: "#9ca3af", marginTop: 60, fontSize: 14 },
});

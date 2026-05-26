import { View, Text, TouchableOpacity, FlatList, StyleSheet } from "react-native";
import { router } from "expo-router";
import { useNotificationsInfinite, useMarkAsRead, useMarkAllAsRead } from "@/src/hooks/useNotifications";
import { colors } from "@/src/theme/colors";
import { Notification } from "@/src/api/notifications";

export default function NotificationsScreen() {
  const { data, fetchNextPage, hasNextPage, isLoading, isFetchingNextPage, refetch } = useNotificationsInfinite();
  const markAsRead = useMarkAsRead();
  const markAllAsRead = useMarkAllAsRead();

  const notifications = data?.pages.flatMap((p) => p.notifications) || [];
  const unreadCount = data?.pages[0]?.unreadCount ?? 0;

  const handlePress = (item: Notification) => {
    if (!item.read) {
      markAsRead.mutate(item.id);
    }
    if (item.data?.vehicleId) {
      router.push(`/(broker)/vehicles/${item.data.vehicleId}`);
    } else if (item.data?.leadId) {
      router.push(`/(broker)/leads/${item.data.leadId}`);
    }
  };

  const renderNotification = ({ item }: { item: Notification }) => (
    <TouchableOpacity
      style={[styles.notifCard, !item.read && styles.notifUnread]}
      onPress={() => handlePress(item)}
    >
      <View style={[styles.dot, !item.read && styles.dotActive]} />
      <View style={styles.notifContent}>
        <Text style={styles.notifTitle}>{item.title}</Text>
        <Text style={styles.notifBody} numberOfLines={2}>{item.body}</Text>
        <Text style={styles.notifDate}>
          {new Date(item.createdAt).toLocaleString("cs-CZ", {
            day: "numeric",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>← Zpět</Text>
        </TouchableOpacity>
        <View style={styles.headerRow}>
          <Text style={styles.title}>Notifikace</Text>
          {unreadCount > 0 && (
            <TouchableOpacity onPress={() => markAllAsRead.mutate()}>
              <Text style={styles.markAllRead}>Přečíst vše ({unreadCount})</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        renderItem={renderNotification}
        refreshing={isLoading}
        onRefresh={refetch}
        onEndReached={() => hasNextPage && fetchNextPage()}
        onEndReachedThreshold={0.3}
        contentContainerStyle={styles.list}
        ListFooterComponent={
          isFetchingNextPage ? <Text style={styles.loadingMore}>Načítám další...</Text> : null
        }
        ListEmptyComponent={
          <Text style={styles.empty}>{isLoading ? "Načítám..." : "Žádné notifikace"}</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { paddingHorizontal: 24, paddingTop: 60 },
  backText: { fontSize: 16, color: colors.primary, fontWeight: "500" },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8 },
  title: { fontSize: 24, fontWeight: "700" },
  markAllRead: { fontSize: 13, color: colors.primary, fontWeight: "500" },
  list: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 40 },
  notifCard: { flexDirection: "row", paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#f3f4f6" },
  notifUnread: { backgroundColor: "#FFFBF5" },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#e5e7eb", marginTop: 6, marginRight: 12 },
  dotActive: { backgroundColor: colors.primary },
  notifContent: { flex: 1 },
  notifTitle: { fontSize: 15, fontWeight: "600" },
  notifBody: { fontSize: 13, color: "#6b7280", marginTop: 2, lineHeight: 18 },
  notifDate: { fontSize: 11, color: "#9ca3af", marginTop: 4 },
  loadingMore: { textAlign: "center", color: "#9ca3af", paddingVertical: 16 },
  empty: { textAlign: "center", color: "#9ca3af", marginTop: 60, fontSize: 14 },
});

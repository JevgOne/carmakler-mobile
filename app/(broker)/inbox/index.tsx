import { View, Text, TouchableOpacity, FlatList, Image, StyleSheet } from "react-native";
import { router } from "expo-router";
import { useInboxThreads } from "@/src/hooks/useInbox";
import { colors } from "@/src/theme/colors";
import { InboxThread } from "@/src/api/inbox";

export default function InboxScreen() {
  const { data, isLoading, refetch } = useInboxThreads();

  const renderThread = ({ item }: { item: InboxThread }) => (
    <TouchableOpacity
      style={styles.threadCard}
      onPress={() => router.push(`/(broker)/inbox/${item.vehicleId}`)}
    >
      <View style={styles.threadImage}>
        {item.vehicleImage ? (
          <Image source={{ uri: item.vehicleImage }} style={styles.image} />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.imagePlaceholderText}>🚗</Text>
          </View>
        )}
      </View>
      <View style={styles.threadContent}>
        <Text style={styles.vehicleName} numberOfLines={1}>{item.vehicleName}</Text>
        <Text style={styles.lastMessage} numberOfLines={1}>{item.lastMessage}</Text>
        <Text style={styles.meta}>{item.inquiryCount} dotazů</Text>
      </View>
      <View style={styles.threadRight}>
        <Text style={styles.time}>
          {new Date(item.lastMessageAt).toLocaleDateString("cs-CZ", { day: "numeric", month: "short" })}
        </Text>
        {item.unreadCount > 0 && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadText}>{item.unreadCount}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Zprávy</Text>
      </View>

      <FlatList
        data={data?.threads || []}
        keyExtractor={(item) => item.vehicleId}
        renderItem={renderThread}
        refreshing={isLoading}
        onRefresh={refetch}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>{isLoading ? "Načítám..." : "Žádné zprávy"}</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { paddingHorizontal: 24, paddingTop: 60, paddingBottom: 12 },
  title: { fontSize: 24, fontWeight: "700" },
  list: { paddingHorizontal: 24 },
  threadCard: { flexDirection: "row", paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#f3f4f6" },
  threadImage: { width: 52, height: 52, borderRadius: 8, overflow: "hidden" },
  image: { width: "100%", height: "100%" },
  imagePlaceholder: { width: "100%", height: "100%", backgroundColor: "#f3f4f6", justifyContent: "center", alignItems: "center" },
  imagePlaceholderText: { fontSize: 20 },
  threadContent: { flex: 1, marginLeft: 12, justifyContent: "center" },
  vehicleName: { fontSize: 15, fontWeight: "600" },
  lastMessage: { fontSize: 13, color: "#6b7280", marginTop: 2 },
  meta: { fontSize: 11, color: "#9ca3af", marginTop: 2 },
  threadRight: { alignItems: "flex-end", justifyContent: "center" },
  time: { fontSize: 11, color: "#9ca3af" },
  unreadBadge: { marginTop: 4, backgroundColor: colors.primary, borderRadius: 10, paddingHorizontal: 6, paddingVertical: 2 },
  unreadText: { color: "#fff", fontSize: 11, fontWeight: "600" },
  empty: { textAlign: "center", color: "#9ca3af", marginTop: 60, fontSize: 14 },
});

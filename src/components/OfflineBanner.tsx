import { useEffect, useRef } from "react";
import { Text, Animated, Platform, StyleSheet } from "react-native";
import { useNetworkStatus } from "../hooks/useNetworkStatus";

const TOP_INSET = Platform.OS === "ios" ? 50 : 30;

export function OfflineBanner() {
  const { isConnected } = useNetworkStatus();
  const translateY = useRef(new Animated.Value(-80)).current;

  const isOffline = isConnected === false;

  useEffect(() => {
    Animated.timing(translateY, {
      toValue: isOffline ? 0 : -80,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [isOffline, translateY]);

  return (
    <Animated.View
      style={[styles.banner, { transform: [{ translateY }] }]}
      pointerEvents="none"
    >
      <Text style={styles.text}>Jste offline — některé funkce nemusí fungovat</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: "absolute", top: 0, left: 0, right: 0, zIndex: 9999,
    backgroundColor: "#EF4444", paddingTop: TOP_INSET, paddingBottom: 8,
    paddingHorizontal: 16, alignItems: "center",
  },
  text: { color: "#fff", fontSize: 13, fontWeight: "600" },
});

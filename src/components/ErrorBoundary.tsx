import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { router } from "expo-router";
import { colors } from "../theme/colors";

interface Props {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  resetError = () => {
    this.setState({ hasError: false, error: null });
  };

  goHome = () => {
    this.setState({ hasError: false, error: null });
    router.replace("/");
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <View style={styles.container}>
          <Text style={styles.icon}>!</Text>
          <Text style={styles.title}>Něco se pokazilo</Text>
          <Text style={styles.subtitle}>Omlouváme se za potíže</Text>
          {__DEV__ && this.state.error && (
            <Text style={styles.errorMessage}>{this.state.error.message}</Text>
          )}
          <TouchableOpacity style={styles.retryBtn} onPress={this.resetError}>
            <Text style={styles.retryBtnText}>Zkusit znovu</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.homeBtn} onPress={this.goHome}>
            <Text style={styles.homeBtnText}>Zpět na hlavní</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1, backgroundColor: "#fff", justifyContent: "center",
    alignItems: "center", paddingHorizontal: 32,
  },
  icon: {
    width: 56, height: 56, borderRadius: 28, backgroundColor: colors.primary,
    textAlign: "center", lineHeight: 56, fontSize: 28, fontWeight: "700", color: "#fff",
    marginBottom: 16, overflow: "hidden",
  },
  title: { fontSize: 22, fontWeight: "700", color: colors.text, marginBottom: 4 },
  subtitle: { fontSize: 14, color: colors.textSecondary, marginBottom: 20 },
  errorMessage: {
    fontSize: 12, color: colors.error, backgroundColor: "#FEF2F2",
    padding: 12, borderRadius: 8, marginBottom: 20, maxWidth: "100%",
  },
  retryBtn: {
    backgroundColor: colors.primary, paddingHorizontal: 32,
    paddingVertical: 14, borderRadius: 12, marginBottom: 10, width: "100%", alignItems: "center",
  },
  retryBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  homeBtn: {
    paddingHorizontal: 32, paddingVertical: 14, borderRadius: 12,
    borderWidth: 1, borderColor: colors.border, width: "100%", alignItems: "center",
  },
  homeBtnText: { color: colors.text, fontSize: 16, fontWeight: "600" },
});

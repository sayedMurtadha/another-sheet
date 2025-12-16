import { StyleSheet } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";

export default function SettingsScreen() {
  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.content}>
        <ThemedText type="title">TODO: not implemented</ThemedText>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 32,
  },
  content: {
    gap: 16,
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  logBtn: {
    height: 120,
    textAlign: "center",
    justifyContent: "center",
    borderRadius: 100,
  },
  elapsedTime: {
    fontSize: 40,
    margin: 10,
    textAlign: "center",
    fontWeight: 700,
  },
});

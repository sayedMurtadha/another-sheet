import type { PropsWithChildren } from "react";
import { ScrollView, StyleSheet, View } from "react-native";

type Props = PropsWithChildren;

export default function ThemedScrollView({ children }: Props) {
  return (
    <View style={styles.container}>
      <ScrollView scrollEventThrottle={16} style={styles.content}>
        {children}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    padding: 32,
    gap: 16,
    overflow: "hidden",
  },
  container: {
    flex: 1,
  },
});

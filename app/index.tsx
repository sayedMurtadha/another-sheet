import { Button } from "@react-navigation/elements";
import { router } from "expo-router";
import { View } from "react-native";

export default function Index() {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Button onPress={() => router.navigate("/screens/TimesheetExample")}>
        Open example
      </Button>
    </View>
  );
}

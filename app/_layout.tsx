import { Stack } from "expo-router";
import { View, StatusBar } from "react-native";


export default function RootLayout() {
  return (
    // This View is the ultimate root. Making it black here
    // ensures no white "leakage" happens during transitions.
    <View style={{ flex: 1, backgroundColor: "black" }}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <Stack
        screenOptions={{
          headerShown: false,
          // This property is crucial—it styles the container of every screen
          contentStyle: { backgroundColor: "black" },
        }}
      />
    </View>
  );
}
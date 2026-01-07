import { Stack, usePathname } from "expo-router";
import { View } from "react-native";
import BottomNav from "../../components/bottomnav";

export default function TabsLayout() {
  const pathname = usePathname();

  const activeTab = pathname.includes("history") ? "history" 
    : pathname.includes("explore") ? "explore"
    : pathname.includes("plans") ? "plans"
    : pathname.includes("profile") ? "profile"
    : "home";

  return (
    <View style={{ flex: 1, backgroundColor: 'black' }}>
      {/* The Stack renders the actual screens like home.tsx */}
      <Stack screenOptions={{ headerShown: false }} />
      
      {/* This BottomNav stays fixed at the bottom of every screen */}
      <BottomNav active={activeTab} />
    </View>
  );
}
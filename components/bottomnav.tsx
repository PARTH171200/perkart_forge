import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function BottomNav({ active }: { active: string }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const navItems = [
    { id: "home", label: "Home", path: "/(tabs)/home", icon: "home" },
    { id: "history", label: "History", path: "/(tabs)/history", icon: "time" },
    { id: "explore", label: "Explore", path: "/(tabs)/explore", icon: "compass" },
    { id: "plans", label: "Plans", path: "/(tabs)/plans", icon: "ribbon" },
    { id: "profile", label: "Profile", path: "/(tabs)/profile", icon: "person" },
  ] as const;

  return (
    <View
      style={[
        styles.container,
        { paddingBottom: insets.bottom > 0 ? insets.bottom : 10 }
      ]}
    >
      <View style={styles.navRow}>
        {navItems.map((item) => {
          const isActive = active === item.id;
          const iconName: any = isActive ? item.icon : `${item.icon}-outline`;
          
          return (
            <Pressable
              key={item.id}
              onPress={() => router.push(item.path)}
              style={styles.navItem}
            >
              <Ionicons
                name={iconName}
                size={22}
                color={isActive ? "#eab308" : "#71717a"}
              />
              <Text 
                style={[
                  styles.label, 
                  { color: isActive ? "#eab308" : "#71717a" }
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    width: '100%',
    backgroundColor: '#000000',
    borderTopWidth: 0.5,
    borderTopColor: '#1a1a1a',
  },
  navRow: {
    flexDirection: 'row', // This fixes the vertical stacking
    height: 60,
    alignItems: 'center',
    justifyContent: 'space-around', // This was the cause of your TypeScript error
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 10,
    marginTop: 4,
  },
});
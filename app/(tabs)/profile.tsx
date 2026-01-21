import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
  BadgeCheck,
  Bell,
  ChevronRight,
  CreditCard,
  Crown,
  FileText,
  HelpCircle,
  LogOut,
  Settings,
  ShieldCheck,
  User,
  Zap
} from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Defs, Path, Pattern, Rect } from "react-native-svg";
import AsyncStorage from "@react-native-async-storage/async-storage";

const BASE_URL = "http://10.125.46.234:8000"; // backend

// --- BACKGROUND ---

const GridBackground = () => (
  <View style={StyleSheet.absoluteFill}>
    <LinearGradient colors={['#000000', '#0a0a0a', '#101015']} style={StyleSheet.absoluteFill} />
    <Svg height="100%" width="100%" style={{ opacity: 0.1 }}>
      <Defs>
        <Pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <Path d="M 20 0 L 0 0 0 20" fill="none" stroke="#333" strokeWidth="0.5" />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#grid)" />
    </Svg>
    <LinearGradient colors={['#000', 'transparent', '#000']} style={StyleSheet.absoluteFill} />
  </View>
);

// --- MENU DATA ---

const STATS = [
  { label: "Scans", value: "—", icon: Zap, color: "#eab308" },
  { label: "Reports", value: "—", icon: FileText, color: "#3b82f6" },
  { label: "Rating", value: "—", icon: ShieldCheck, color: "#22c55e" },
];

const MENU_GROUPS = [
  {
    title: "Account",
    items: [
      { icon: User, label: "Personal Info", path: "/personal" },
      { icon: CreditCard, label: "Subscription", path: "/plans", badge: "PRO" },
    ]
  },
  {
    title: "Settings",
    items: [
      { icon: Bell, label: "Notifications", path: "/notifications" },
      { icon: Settings, label: "App Settings", path: "/settings" },
    ]
  },
  {
    title: "Support",
    items: [
      { icon: HelpCircle, label: "Help Center", path: "/help" },
    ]
  }
];

// --- MENU ITEM ---

const MenuItem = ({ item, isLast, onPress }: any) => (
  <View>
    <Pressable
      onPress={() => {
        Haptics.selectionAsync();
        onPress();
      }}
      style={({ pressed }) => [
        styles.menuItem,
        pressed && { backgroundColor: 'rgba(255,255,255,0.05)' }
      ]}
    >
      <View style={styles.menuLeft}>
        <View style={styles.menuIconBox}>
          <item.icon size={16} color="#d4d4d8" />
        </View>
        <Text style={styles.menuLabel}>{item.label}</Text>
      </View>

      <View style={styles.menuRight}>
        {item.badge && (
          <View style={styles.badgeBox}>
            <Text style={styles.badgeText}>{item.badge}</Text>
          </View>
        )}
        <ChevronRight size={14} color="#52525b" />
      </View>
    </Pressable>
    {!isLast && <View style={styles.divider} />}
  </View>
);

// --- MAIN SCREEN ---

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [user, setUser] = useState<{
    name: string;
    email: string;
    role: string;
    id: string;
    avatar: string;
  } | null>(null);

  useEffect(() => {
    const loadUser = async () => {
      const token = await AsyncStorage.getItem("token");
      if (!token) {
        router.replace("/auth/login");
        return;
      }

      const res = await fetch(`${BASE_URL}/me/details`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      setUser({
        name: data.name,
        email: data.email,
        role: "Active Member",
        id: String(data.id),
        avatar: "https://github.com/shadcn.png",
      });
    };

    loadUser();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <GridBackground />

      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        <Animated.View entering={FadeInDown.duration(600)} style={[styles.header, { paddingTop: insets.top + 20 }]}>
          <View style={styles.titleRow}>
            <Text style={styles.screenTitle}>My Profile</Text>
            <Pressable onPress={() => router.push("/settings")} style={styles.settingsBtn}>
              <Settings size={20} color="#a1a1aa" />
            </Pressable>
          </View>

          <View style={styles.idCard}>
            <View style={styles.idContent}>
              <Image source={{ uri: user?.avatar }} style={styles.avatar} />
              <View style={styles.infoContainer}>
                <Text style={styles.name}>{user?.name ?? "Loading..."}</Text>
                <Text style={styles.role}>{user?.role}</Text>
                <Text style={styles.idText}>ID: {user?.id}</Text>
              </View>
            </View>
          </View>
        </Animated.View>

        <View style={styles.statsContainer}>
          <Text style={styles.sectionTitle}>YOUR STATS</Text>
          <View style={styles.statsRow}>
            {STATS.map((s, i) => (
              <View key={i} style={styles.statCard}>
                <s.icon size={16} color={s.color} />
                <Text style={styles.statValue}>{s.value}</Text>
                <Text style={styles.statLabel}>{s.label}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.menuContainer}>
          {MENU_GROUPS.map((group, gi) => (
            <View key={gi} style={styles.menuGroup}>
              <Text style={styles.sectionTitle}>{group.title}</Text>
              <View style={styles.menuList}>
                {group.items.map((item, ii) => (
                  <MenuItem
                    key={ii}
                    item={item}
                    isLast={ii === group.items.length - 1}
                    onPress={() => router.push(item.path as any)}
                  />
                ))}
              </View>
            </View>
          ))}
        </View>

        <View style={styles.footer}>
          <Pressable
            onPress={async () => {
              await AsyncStorage.removeItem("token");
              router.replace("/auth/login");
            }}
            style={styles.logoutBtn}
          >
            <LogOut size={16} color="#ef4444" />
            <Text style={styles.logoutText}>Log Out</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

// --- STYLES ---

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  header: { paddingHorizontal: 24 },
  titleRow: { flexDirection: "row", justifyContent: "space-between" },
  screenTitle: { color: "#fff", fontSize: 32, fontWeight: "800" },
  settingsBtn: { padding: 8 },
  idCard: { backgroundColor: "#09090b", borderRadius: 20, padding: 20 },
  idContent: { flexDirection: "row", alignItems: "center" },
  avatar: { width: 72, height: 72, borderRadius: 16 },
  infoContainer: { marginLeft: 16 },
  name: { color: "#fff", fontSize: 20, fontWeight: "800" },
  role: { color: "#a1a1aa" },
  idText: { color: "#71717a" },

  statsContainer: { padding: 24 },
  sectionTitle: { color: "#71717a", fontSize: 11, fontWeight: "700", marginBottom: 16 },
  statsRow: { flexDirection: "row", gap: 12 },
  statCard: { flex: 1, alignItems: "center" },
  statValue: { color: "#fff", fontSize: 18, fontWeight: "800" },
  statLabel: { color: "#71717a", fontSize: 10 },

  menuContainer: { paddingHorizontal: 24 },
  menuGroup: { marginBottom: 32 },
  menuList: { backgroundColor: "#111", borderRadius: 16 },
  menuItem: { flexDirection: "row", justifyContent: "space-between", padding: 16 },
  menuLeft: { flexDirection: "row", gap: 12 },
  menuIconBox: { padding: 8, borderRadius: 12, backgroundColor: "#222" },
  menuLabel: { color: "#fff" },
  menuRight: { flexDirection: "row", gap: 8 },
  badgeBox: { paddingHorizontal: 6 },
  badgeText: { color: "#eab308" },
  divider: { height: 1, backgroundColor: "#222", marginLeft: 56 },

  footer: { padding: 24 },
  logoutBtn: { flexDirection: "row", justifyContent: "center", gap: 8 },
  logoutText: { color: "#ef4444", fontWeight: "700" },
});

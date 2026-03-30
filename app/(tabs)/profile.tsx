import AsyncStorage from "@react-native-async-storage/async-storage";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import {
  Bell,
  ChevronRight,
  CreditCard,
  FileText,
  HelpCircle,
  Info,
  Lock,
  LogOut,
  Receipt,
  Settings,
  ShieldCheck,
  Star,
  User,
} from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Image,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import BurgerNav from "../../components/bottomnav";
import { getUserProfile, logout } from "../services/api";

const { width } = Dimensions.get("window");

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://api.perkart.in/api";

interface UserProfile {
  company?: string;
  designation?: string;
  profile_image?: string;
  id?: string | number;
}

interface UserStats {
  searches: number;
  insights: number;
  ideas: number;
  risk_checks: number;
  subscription_tier: string;
  daily_searches_used: number;
  daily_searches_remaining: number | null;
}

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [showTutorial, setShowTutorial] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const load = async () => {
      const data = await getUserProfile();
      setProfile(data);

      const visited = await AsyncStorage.getItem("profile_first");
      if (!visited) setShowTutorial(true);

      await loadStats(data);
    };
    load();
  }, []);

  const loadStats = async (profileData: UserProfile | null) => {
    try {
      setStatsLoading(true);

      const token = await AsyncStorage.getItem("token");
      const userId =
        (await AsyncStorage.getItem("user_id")) ??
        (await AsyncStorage.getItem("userId")) ??
        profileData?.id;

      if (!userId || !token) {
        setStats(null);
        return;
      }

      const res = await fetch(`${API_URL}/users/${userId}/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const data = await res.json();
        setStats({
          searches: data.searches ?? 0,
          insights: data.insights ?? 0,
          ideas: data.ideas ?? 0,
          risk_checks: data.risk_checks ?? 0,           // ← correct field name
          subscription_tier: data.subscription_tier ?? "free",
          daily_searches_used: data.daily_searches_used ?? 0,
          daily_searches_remaining: data.daily_searches_remaining ?? null,
        });
      } else {
        setStats(null);
      }
    } catch (err) {
      console.log("Stats load error:", err);
      setStats(null);
    } finally {
      setStatsLoading(false);
    }
  };

  const tutorial = [
    {
      title: "Your Identity Hub",
      text: "Manage your profile, organization, and innovation activity.",
    },
    {
      title: "Track Your Impact",
      text: "See trust score, records, and safety intelligence history.",
    },
    {
      title: "Control Your Account",
      text: "Manage plans, notifications, and security settings.",
    },
  ];

  const nextStep = async () => {
    Haptics.selectionAsync();
    if (step < tutorial.length - 1) setStep(step + 1);
    else {
      setShowTutorial(false);
      await AsyncStorage.setItem("profile_first", "true");
    }
  };

  const formatStat = (val: number): string => {
    if (val >= 1000000) return `${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000) return `${(val / 1000).toFixed(1)}k`;
    return String(val);
  };

  const statsData = [
    { label: "Searches", val: stats ? formatStat(stats.searches) : "—" },
    { label: "Insights", val: stats ? formatStat(stats.insights) : "—" },
    { label: "Ideas", val: stats ? formatStat(stats.ideas) : "—" },
    { label: "Risk Checks", val: stats ? formatStat(stats.risk_checks) : "—" },
  ];

  // Show daily searches remaining for free tier
  const showDailyLimit =
    stats?.subscription_tier === "free" &&
    stats?.daily_searches_remaining !== null;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.ambientGlow} />

      <View style={[styles.headerRow, { paddingTop: insets.top + 10 }]}>
        <BurgerNav active="profile" />
        <Pressable
          onPress={() => { setStep(0); setShowTutorial(true); }}
          style={styles.infoCircle}
        >
          <Info size={18} color="#555" />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── HERO ── */}
        <Animated.View entering={FadeInDown.duration(800)} style={styles.heroSection}>
          <View style={styles.avatarWrapper}>
            <Image
              source={{ uri: profile?.profile_image || "https://github.com/shadcn.png" }}
              style={styles.avatar}
            />
            <View style={styles.verifiedBadge}>
              <ShieldCheck size={12} color="#FFF" />
            </View>
          </View>
          <Text style={styles.nameText}>{profile?.company || "Your Company"}</Text>
          <Text style={styles.roleText}>{profile?.designation || "Member"}</Text>

          {/* Subscription tier badge */}
          {stats?.subscription_tier && stats.subscription_tier !== "free" && (
            <View style={styles.tierBadge}>
              <Text style={styles.tierText}>
                {stats.subscription_tier.toUpperCase()}
              </Text>
            </View>
          )}
        </Animated.View>

        {/* ── YOUR IMPACT ── */}
        <View style={styles.section}>
          <View style={styles.sectionTitleRow}>
            <Text style={styles.sectionLabel}>YOUR IMPACT</Text>
            {statsLoading && (
              <ActivityIndicator size="small" color="#333" />
            )}
          </View>

          {statsLoading ? (
            <View style={styles.statsLoadingWrap}>
              <ActivityIndicator size="small" color="#444" />
            </View>
          ) : (
            <>
              <View style={styles.statsGrid}>
                {statsData.map((item, i) => (
                  <View key={i} style={styles.statCard}>
                    <Text style={styles.statValue}>{item.val}</Text>
                    <Text style={styles.statLabel}>{item.label}</Text>
                  </View>
                ))}
              </View>

              {/* Daily search limit bar for free users */}
              {showDailyLimit && (
                <Animated.View
                  entering={FadeInDown.delay(200).duration(400)}
                  style={styles.dailyLimitCard}
                >
                  <View style={styles.dailyLimitHeader}>
                    <Text style={styles.dailyLimitLabel}>Daily Searches</Text>
                    <Text style={styles.dailyLimitCount}>
                      {stats.daily_searches_used} / 10
                    </Text>
                  </View>
                  <View style={styles.progressTrack}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${Math.min((stats.daily_searches_used / 10) * 100, 100)}%`,
                          backgroundColor:
                            stats.daily_searches_used >= 10
                              ? "#EF4444"
                              : stats.daily_searches_used >= 7
                              ? "#FBBF24"
                              : "#34D399",
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.dailyLimitSub}>
                    {stats.daily_searches_remaining === 0
                      ? "Daily limit reached — upgrade for unlimited searches"
                      : `${stats.daily_searches_remaining} searches remaining today`}
                  </Text>
                </Animated.View>
              )}
            </>
          )}
        </View>

        {/* ── ACCOUNT ── */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionLabel}>ACCOUNT</Text>
        </View>
        <View style={styles.menuContainer}>
          <MenuItem icon={User} label="Personal Details" path="/personal" />

          {/* Subscription Plans */}
          <Pressable
            onPress={() => {
              Haptics.selectionAsync();
              router.push("/(tabs)/plans" as any);
            }}
            style={styles.menuItem}
          >
            <View style={styles.menuLeft}>
              <View style={styles.menuIconBox}>
                <CreditCard size={18} color="#FFF" />
              </View>
              <Text style={styles.menuText}>Subscription Plans</Text>
            </View>
            <ChevronRight size={16} color="#333" />
          </Pressable>

          {/* Purchase History */}
          <Pressable
            onPress={() => {
              Haptics.selectionAsync();
              router.push("/(tabs)/purchasehistory" as any);
            }}
            style={styles.menuItem}
          >
            <View style={styles.menuLeft}>
              <View style={styles.menuIconBox}>
                <Receipt size={18} color="#FFF" />
              </View>
              <Text style={styles.menuText}>Purchase History</Text>
            </View>
            <ChevronRight size={16} color="#333" />
          </Pressable>

          <MenuItem icon={Bell} label="Notifications" path="/notifications" />
          <MenuItem icon={Settings} label="Settings" path="/settings" isLast />
        </View>

        {/* ── LEGAL ── */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionLabel}>LEGAL</Text>
        </View>
        <View style={styles.menuContainer}>
          <MenuItem icon={Lock} label="Privacy Policy" path="/privacy-policy" />
          <MenuItem icon={FileText} label="Disclaimer" path="/disclaimer" />
          <MenuItem icon={FileText} label="Terms of Service" path="/terms" isLast />
        </View>

        {/* ── SUPPORT ── */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionLabel}>SUPPORT</Text>
        </View>
        <View style={styles.menuContainer}>
          <MenuItem icon={HelpCircle} label="Help & Support" path="/support" />
          <MenuItem
            icon={Star}
            label="Rate the App"
            path="/rate"
            onPress={() =>
              Linking.openURL(
                "itms-apps://itunes.apple.com/app/id6760103671?action=write-review"
              )
            }
            isLast
          />
        </View>

        {/* ── LOGOUT ── */}
        <Pressable
          style={styles.logoutBtn}
          onPress={async () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            await logout();
            router.replace("/auth/login");
          }}
        >
          <LogOut size={18} color="#EF4444" />
          <Text style={styles.logoutText}>Log Out</Text>
        </Pressable>

        <Text style={styles.versionText}>Version 1.0.0</Text>
      </ScrollView>

      {/* ── TUTORIAL MODAL ── */}
      <Modal visible={showTutorial} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <BlurView intensity={90} tint="dark" style={StyleSheet.absoluteFill} />
          <Animated.View entering={FadeInUp} style={styles.tutorialCard}>
            <Text style={styles.tutorialTitle}>{tutorial[step].title}</Text>
            <Text style={styles.tutorialText}>{tutorial[step].text}</Text>

            <View style={styles.tutorialFooter}>
              <View style={styles.dotContainer}>
                {tutorial.map((_, i) => (
                  <View key={i} style={[styles.dot, step === i && styles.activeDot]} />
                ))}
              </View>
              <Pressable style={styles.nextBtn} onPress={nextStep}>
                <Text style={styles.nextBtnText}>{step === 2 ? "Start" : "Next"}</Text>
              </Pressable>
            </View>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

function MenuItem({
  icon: Icon,
  label,
  path,
  isLast,
  onPress,
}: {
  icon: any;
  label: string;
  path: any;
  isLast?: boolean;
  onPress?: () => void;
}) {
  const router = useRouter();
  return (
    <Pressable
      onPress={() => {
        Haptics.selectionAsync();
        if (onPress) onPress();
        else router.push(path);
      }}
      style={[styles.menuItem, isLast && { borderBottomWidth: 0 }]}
    >
      <View style={styles.menuLeft}>
        <View style={styles.menuIconBox}>
          <Icon size={18} color="#FFF" />
        </View>
        <Text style={styles.menuText}>{label}</Text>
      </View>
      <ChevronRight size={16} color="#333" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },

  ambientGlow: {
    position: "absolute",
    top: -150,
    alignSelf: "center",
    width: width,
    height: 400,
    backgroundColor: "rgba(255,255,255,0.02)",
    borderRadius: 200,
  },

  headerRow: {
    paddingHorizontal: 24,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    height: 60,
  },

  infoCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "flex-end",
    justifyContent: "center",
  },

  heroSection: { marginTop: 40, alignItems: "center" },
  avatarWrapper: { position: "relative", marginBottom: 20 },
  avatar: { width: 100, height: 100, borderRadius: 32, backgroundColor: "#111" },

  verifiedBadge: {
    position: "absolute",
    bottom: -4,
    right: -4,
    backgroundColor: "#7000FF",
    padding: 6,
    borderRadius: 12,
    borderWidth: 3,
    borderColor: "#000",
  },

  nameText: {
    fontSize: 24,
    color: "#FFF",
    fontWeight: "800",
    letterSpacing: -0.5,
  },

  roleText: {
    color: "#555",
    fontSize: 14,
    fontWeight: "600",
    marginTop: 4,
  },

  tierBadge: {
    marginTop: 10,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.07)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
  tierText: {
    color: "#FFF",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2,
  },

  section: { paddingHorizontal: 24, marginTop: 40 },

  sectionTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },

  sectionHeaderRow: { paddingHorizontal: 24, marginTop: 30, marginBottom: 12 },

  sectionLabel: {
    color: "#333",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 2,
  },

  statsLoadingWrap: {
    height: 80,
    alignItems: "center",
    justifyContent: "center",
  },

  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 12,
  },

  statCard: {
    width: (width - 48 - 10) / 2,
    padding: 20,
    borderRadius: 24,
    backgroundColor: "#0A0A0A",
    borderWidth: 1,
    borderColor: "#151515",
    alignItems: "center",
  },

  statValue: {
    color: "#FFF",
    fontSize: 22,
    fontWeight: "800",
    textAlign: "center",
  },

  statLabel: {
    color: "#444",
    fontSize: 10,
    fontWeight: "700",
    textAlign: "center",
    marginTop: 4,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },

  // Daily limit
  dailyLimitCard: {
    marginTop: 12,
    padding: 18,
    borderRadius: 20,
    backgroundColor: "#0A0A0A",
    borderWidth: 1,
    borderColor: "#151515",
  },
  dailyLimitHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  dailyLimitLabel: {
    color: "#555",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  dailyLimitCount: {
    color: "#FFF",
    fontSize: 12,
    fontWeight: "800",
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: "#1A1A1A",
    overflow: "hidden",
    marginBottom: 10,
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
  },
  dailyLimitSub: {
    color: "#444",
    fontSize: 12,
    fontWeight: "500",
  },

  menuContainer: {
    marginHorizontal: 24,
    backgroundColor: "#0A0A0A",
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "#151515",
    overflow: "hidden",
  },

  menuItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#151515",
  },

  menuLeft: { flexDirection: "row", alignItems: "center", gap: 14 },

  menuIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#151515",
    alignItems: "center",
    justifyContent: "center",
  },

  menuText: { color: "#CCC", fontSize: 15, fontWeight: "600" },

  logoutBtn: {
    marginTop: 40,
    flexDirection: "row",
    gap: 10,
    justifyContent: "center",
    alignItems: "center",
  },

  logoutText: { color: "#EF4444", fontWeight: "700", fontSize: 14 },

  versionText: {
    textAlign: "center",
    color: "#222",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 16,
  },

  modalOverlay: { flex: 1, justifyContent: "center", alignItems: "center" },

  tutorialCard: {
    width: "85%",
    backgroundColor: "#0F0F0F",
    padding: 32,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: "#222",
  },

  tutorialTitle: {
    fontSize: 26,
    color: "#FFF",
    fontWeight: "800",
    letterSpacing: -1,
  },

  tutorialText: {
    color: "#888",
    fontSize: 16,
    lineHeight: 24,
    marginVertical: 20,
    fontWeight: "500",
  },

  tutorialFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },

  dotContainer: { flexDirection: "row", gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#333" },
  activeDot: { width: 18, backgroundColor: "#FFF" },

  nextBtn: {
    backgroundColor: "#FFF",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 14,
  },

  nextBtnText: { color: "#000", fontWeight: "800", fontSize: 14 },
});
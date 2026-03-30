import { BlurView } from "expo-blur";
import { useRouter } from "expo-router";
import { Sparkles, ShieldCheck, Info, Search, Check } from "lucide-react-native";
import React, { useEffect, useState } from "react";

import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  Modal,
  Dimensions,
  TextInput,
} from "react-native";
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  withSpring,
  useSharedValue,
  useAnimatedStyle,
  Easing,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";

import BurgerNav from "../../components/bottomnav";

const { width } = Dimensions.get("window");

// ─── Animated Pressable Card ───────────────────────────────────────────────
function PressableCard({ children, style, onPress }: any) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[animStyle, style]}>
      <Pressable
        onPressIn={() => {
          scale.value = withSpring(0.975, { damping: 20, stiffness: 300 });
        }}
        onPressOut={() => {
          scale.value = withSpring(1, { damping: 20, stiffness: 300 });
        }}
        onPress={onPress}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}

// ─── Dot indicator ────────────────────────────────────────────────────────
function StepDots({ total, current }: { total: number; current: number }) {
  return (
    <View style={{ flexDirection: "row", gap: 6, justifyContent: "center", marginBottom: 28 }}>
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={{
            width: i === current ? 18 : 6,
            height: 6,
            borderRadius: 3,
            backgroundColor: i === current ? "#FFF" : "rgba(255,255,255,0.2)",
          }}
        />
      ))}
    </View>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────
export default function Home() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [showTutorial, setShowTutorial] = useState(false);
  const [step, setStep] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [showConsent, setShowConsent] = useState(false);
  const [agreed, setAgreed] = useState(false);

  useEffect(() => {
  (async () => {
    const consented = await AsyncStorage.getItem("perk_consented");
    if (!consented) {
      setShowConsent(true);
      return;
    }
    const visited = await AsyncStorage.getItem("perk_first_visit");
    if (!visited) setShowTutorial(true);
  })();
}, []);

useFocusEffect(
  useCallback(() => {
    const check = async () => {
      const consented = await AsyncStorage.getItem("perk_consented");
      if (!consented) {
        setShowConsent(true);
      }
    };
    check();
  }, [])
);

  const closeTutorial = async () => {
    setShowTutorial(false);
    setStep(0);
    await AsyncStorage.setItem("perk_first_visit", "true");
  };

  const tutorialSteps = [
    {
      title: "Welcome to\nPerkart",
      text: "Perkart helps you innovate safely using two powerful, complementary systems.",
      icon: "✦",
    },
    {
      title: "Forge",
      text: "Analyze ideas, uncover patents, and discover directions worth building.",
      icon: "⚡",
    },
    {
      title: "Pulse",
      text: "Surface global failure data and safety intelligence before you commit.",
      icon: "🛡",
    },
  ];

  const nextStep = () => {
    if (step < tutorialSteps.length - 1) setStep(step + 1);
    else closeTutorial();
  };

  const handleUnifiedSearch = () => {
    if (!searchQuery.trim()) return;
    router.push({
      pathname: "/forge",
      params: { query: searchQuery, unified: "true" },
    });
  };

  const handleConsent = async () => {
    if (!agreed) return;
    await AsyncStorage.setItem("perk_consented", "true");
    setShowConsent(false);
    const visited = await AsyncStorage.getItem("perk_first_visit");
    if (!visited) setShowTutorial(true);
  };

  // Hide modal before navigating so no blur overlay on legal pages
  const openLegal = (path: string) => {
  setShowConsent(false);
  router.push(path as any);
};

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.ambientGlow} pointerEvents="none" />

      {/* ── HEADER ── */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <BurgerNav active="home" />
        <Pressable
          onPress={() => { setStep(0); setShowTutorial(true); }}
          style={styles.infoBtn}
          hitSlop={12}
        >
          <Info size={17} color="rgba(255,255,255,0.4)" />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: 140 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── UNIFIED SEARCH ── */}
        <Animated.View entering={FadeInDown.delay(320).duration(600)} style={styles.section}>
          <View style={styles.searchDivider}>
            <View style={styles.searchDividerLine} />
            <Text style={styles.searchDividerText}>Unified Search</Text>
            <View style={styles.searchDividerLine} />
          </View>

          <Text style={styles.searchHint}>
            Combine Forge & Pulse for a unified innovation workflow.
          </Text>

          <View style={styles.searchBar}>
            <Search size={16} color="rgba(255,255,255,0.3)" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search across Forge and Pulse..."
              placeholderTextColor="rgba(255,255,255,0.25)"
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleUnifiedSearch}
              returnKeyType="search"
            />
            {searchQuery.length > 0 && (
              <Pressable onPress={handleUnifiedSearch} style={styles.searchBtn}>
                <Text style={styles.searchBtnText}>→</Text>
              </Pressable>
            )}
          </View>
        </Animated.View>

        {/* ── HERO ── */}
        <Animated.View
          entering={FadeInDown.duration(600).easing(Easing.out(Easing.cubic))}
          style={styles.hero}
        >
          <View style={styles.eyebrow}>
            <View style={styles.eyebrowDot} />
            <Text style={styles.eyebrowText}>Innovation Platform</Text>
          </View>

          <Text style={styles.title}>Build Smarter{"\n"}Innovate Responsibly.</Text>

          <Text style={styles.subtitle}>
            Two systems. One goal.{"\n"}Ideas that are original, safe, and worth building.
          </Text>
        </Animated.View>

        {/* ── FORGE CARD ── */}
        <Animated.View entering={FadeInDown.delay(120).duration(600)} style={styles.section}>
          <PressableCard onPress={() => router.push("/forge")}>
            <BlurView intensity={24} tint="dark" style={styles.card}>
              <View style={styles.cardAccentForge} />
              <View style={styles.cardHeader}>
                <View style={[styles.iconWrap, styles.iconForge]}>
                  <Sparkles size={18} color="#FFF" strokeWidth={1.8} />
                </View>
                <View style={styles.cardBadge}>
                  <Text style={styles.cardBadgeText}>Forge</Text>
                </View>
              </View>
              <Text style={styles.cardTitle}>Perkart Forge</Text>
              <Text style={styles.cardSub}>
                Upload ideas, analyze patents, and discover new innovation directions worth pursuing.
              </Text>
              <View style={styles.cardFooter}>
                <View style={styles.primaryBtn}>
                  <Text style={styles.primaryBtnText}>Open Forge →</Text>
                </View>
              </View>
            </BlurView>
          </PressableCard>
        </Animated.View>

        {/* ── PULSE CARD ── */}
        <Animated.View entering={FadeInDown.delay(220).duration(600)} style={styles.section}>
          <PressableCard onPress={() => router.push("/pulse")}>
            <BlurView intensity={24} tint="dark" style={styles.card}>
              <View style={styles.cardAccentPulse} />
              <View style={styles.cardHeader}>
                <View style={[styles.iconWrap, styles.iconPulse]}>
                  <ShieldCheck size={18} color="#FFF" strokeWidth={1.8} />
                </View>
                <View style={styles.cardBadge}>
                  <Text style={styles.cardBadgeText}>Pulse</Text>
                </View>
              </View>
              <Text style={styles.cardTitle}>Perkart Pulse</Text>
              <Text style={styles.cardSub}>
                Access global failure data and safety intelligence before moving forward.
              </Text>
              <View style={styles.cardFooter}>
                <View style={styles.ghostBtn}>
                  <Text style={styles.ghostBtnText}>Open Pulse →</Text>
                </View>
              </View>
            </BlurView>
          </PressableCard>
        </Animated.View>

        {/* ── TAGLINE ── */}
        <Animated.View
          entering={FadeIn.delay(400).duration(800)}
          style={styles.taglineWrap}
        >
          <Text style={styles.taglineDivider}>— ✦ —</Text>
          <Text style={styles.tagline}>One platform. Infinite safe innovation.</Text>
        </Animated.View>
      </ScrollView>

      {/* ── CONSENT MODAL ── */}
      <Modal visible={showConsent} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <BlurView intensity={80} tint="dark" style={StyleSheet.absoluteFill} />
          <Animated.View
            entering={FadeInUp.duration(400).springify()}
            style={styles.tutorialCard}
          >
            <View style={styles.tutorialIconWrap}>
              <Text style={styles.tutorialIcon}>📋</Text>
            </View>

            <Text style={styles.tutorialStep}>BEFORE YOU BEGIN</Text>
            <Text style={styles.tutorialTitle}>Terms & Privacy</Text>
            <Text style={styles.tutorialText}>
              Please review our legal documents before continuing.
            </Text>

            {/* Legal link buttons */}
            <View style={styles.legalLinks}>
              <Pressable
                style={styles.legalLinkBtn}
                onPress={() => openLegal("/terms")}
              >
                <Text style={styles.legalLinkText}>Terms & Conditions →</Text>
              </Pressable>
              <Pressable
                style={styles.legalLinkBtn}
                onPress={() => openLegal("/privacy-policy")}
              >
                <Text style={styles.legalLinkText}>Privacy Policy →</Text>
              </Pressable>
              <Pressable
                style={styles.legalLinkBtn}
                onPress={() => openLegal("/disclaimer")}
              >
                <Text style={styles.legalLinkText}>Disclaimer →</Text>
              </Pressable>
            </View>

            {/* Checkbox */}
            <Pressable
              style={styles.checkboxRow}
              onPress={() => setAgreed(!agreed)}
            >
              <View style={[styles.checkbox, agreed && styles.checkboxChecked]}>
                {agreed && <Check size={12} color="#000" strokeWidth={3} />}
              </View>
              <Text style={styles.checkboxLabel}>
                I have read and agree to the{" "}
                <Text style={{ color: "rgba(255,255,255,0.7)" }}>Terms & Conditions</Text>
                {", "}
                <Text style={{ color: "rgba(255,255,255,0.7)" }}>Privacy Policy</Text>
                {" and "}
                <Text style={{ color: "rgba(255,255,255,0.7)" }}>Disclaimer</Text>.
              </Text>
            </Pressable>

            {/* CTA */}
            <Pressable
              style={[styles.startBtn, !agreed && styles.startBtnDisabled]}
              onPress={handleConsent}
              disabled={!agreed}
            >
              <Text style={[styles.startText, !agreed && { color: "rgba(0,0,0,0.35)" }]}>
                I Agree & Continue
              </Text>
            </Pressable>

            <Text style={[styles.skipText, { marginTop: 14, fontSize: 11, lineHeight: 16, textAlign: "center" }]}>
              Perkart is intended for users aged 18+.{"\n"}
              Platform outputs are for informational purposes only.
            </Text>
          </Animated.View>
        </View>
      </Modal>

      {/* ── TUTORIAL MODAL ── */}
      <Modal visible={showTutorial} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <BlurView intensity={80} tint="dark" style={StyleSheet.absoluteFill} />
          <Animated.View
            entering={FadeInUp.duration(400).springify()}
            style={styles.tutorialCard}
          >
            <View style={styles.tutorialIconWrap}>
              <Text style={styles.tutorialIcon}>{tutorialSteps[step].icon}</Text>
            </View>

            <Text style={styles.tutorialStep}>
              {step + 1} of {tutorialSteps.length}
            </Text>

            <Text style={styles.tutorialTitle}>{tutorialSteps[step].title}</Text>
            <Text style={styles.tutorialText}>{tutorialSteps[step].text}</Text>

            <StepDots total={tutorialSteps.length} current={step} />

            <Pressable style={styles.startBtn} onPress={nextStep}>
              <Text style={styles.startText}>
                {step === tutorialSteps.length - 1 ? "Get Started" : "Continue"}
              </Text>
            </Pressable>

            {step < tutorialSteps.length - 1 && (
              <Pressable onPress={closeTutorial} style={{ marginTop: 16 }} hitSlop={12}>
                <Text style={styles.skipText}>Skip</Text>
              </Pressable>
            )}
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#080808" },

  ambientGlow: {
    position: "absolute",
    top: -80,
    left: width / 2 - 160,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: "rgba(255,255,255,0.028)",
  },

  header: {
    paddingHorizontal: 24,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  infoBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  hero: {
    paddingHorizontal: 26,
    marginTop: 52,
    marginBottom: 44,
  },

  eyebrow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 18,
  },

  eyebrowDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.5)",
  },

  eyebrowText: {
    fontSize: 12,
    fontWeight: "500",
    color: "rgba(255,255,255,0.4)",
    letterSpacing: 1.4,
    textTransform: "uppercase",
  },

  title: {
    fontSize: 40,
    fontWeight: "700",
    color: "#FFFFFF",
    lineHeight: 48,
    letterSpacing: -0.8,
  },

  subtitle: {
    marginTop: 14,
    fontSize: 15,
    color: "rgba(255,255,255,0.38)",
    lineHeight: 23,
    letterSpacing: 0.1,
    maxWidth: "88%",
  },

  section: {
    paddingHorizontal: 20,
    marginBottom: 14,
  },

  card: {
    borderRadius: 22,
    padding: 24,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    overflow: "hidden",
    backgroundColor: "rgba(255,255,255,0.025)",
  },

  cardAccentForge: {
    position: "absolute",
    top: 0,
    left: 24,
    right: 24,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.18)",
    borderRadius: 1,
  },

  cardAccentPulse: {
    position: "absolute",
    top: 0,
    left: 24,
    right: 24,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 1,
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18,
  },

  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },

  iconForge: {
    backgroundColor: "rgba(255,255,255,0.12)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },

  iconPulse: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
  },

  cardBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    backgroundColor: "rgba(255,255,255,0.05)",
  },

  cardBadgeText: {
    fontSize: 11,
    fontWeight: "600",
    color: "rgba(255,255,255,0.4)",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },

  cardTitle: {
    fontSize: 21,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: -0.3,
    marginBottom: 7,
  },

  cardSub: {
    fontSize: 14,
    color: "rgba(255,255,255,0.4)",
    lineHeight: 21,
    letterSpacing: 0.1,
  },

  cardFooter: { marginTop: 24 },

  primaryBtn: {
    height: 48,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  primaryBtnText: {
    fontWeight: "700",
    fontSize: 14,
    color: "#080808",
    letterSpacing: 0.2,
  },

  ghostBtn: {
    height: 48,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  ghostBtnText: {
    fontWeight: "600",
    fontSize: 14,
    color: "rgba(255,255,255,0.7)",
    letterSpacing: 0.2,
  },

  searchDivider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
    marginTop: 8,
  },

  searchDividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.06)",
  },

  searchDividerText: {
    fontSize: 11,
    fontWeight: "600",
    color: "rgba(255,255,255,0.25)",
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },

  searchHint: {
    fontSize: 13,
    color: "rgba(255,255,255,0.3)",
    marginBottom: 12,
    lineHeight: 19,
  },

  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    height: 52,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    paddingHorizontal: 16,
    gap: 10,
  },

  searchInput: {
    flex: 1,
    color: "#FFF",
    fontSize: 15,
    fontWeight: "400",
  },

  searchBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: "#FFF",
    alignItems: "center",
    justifyContent: "center",
  },

  searchBtnText: {
    color: "#000",
    fontSize: 16,
    fontWeight: "700",
  },

  taglineWrap: {
    paddingHorizontal: 24,
    marginTop: 20,
    alignItems: "center",
    gap: 10,
  },

  taglineDivider: {
    fontSize: 12,
    color: "rgba(255,255,255,0.15)",
    letterSpacing: 4,
  },

  tagline: {
    fontSize: 14,
    color: "rgba(255,255,255,0.22)",
    textAlign: "center",
    letterSpacing: 0.3,
    lineHeight: 22,
  },

  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    paddingBottom: 40,
    paddingHorizontal: 16,
  },

  tutorialCard: {
    backgroundColor: "#111111",
    padding: 28,
    paddingBottom: 24,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.09)",
    alignItems: "center",
  },

  tutorialIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },

  tutorialIcon: { fontSize: 22 },

  tutorialStep: {
    fontSize: 11,
    fontWeight: "600",
    color: "rgba(255,255,255,0.25)",
    letterSpacing: 1.4,
    textTransform: "uppercase",
    marginBottom: 10,
  },

  tutorialTitle: {
    fontSize: 26,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: -0.5,
    textAlign: "center",
    marginBottom: 12,
    lineHeight: 32,
  },

  tutorialText: {
    fontSize: 15,
    color: "rgba(255,255,255,0.45)",
    textAlign: "center",
    lineHeight: 23,
    marginBottom: 16,
    maxWidth: "88%",
  },

  legalLinks: {
    width: "100%",
    gap: 8,
    marginBottom: 20,
  },

  legalLinkBtn: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },

  legalLinkText: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
  },

  checkboxRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    width: "100%",
    marginBottom: 20,
  },

  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.2)",
    backgroundColor: "rgba(255,255,255,0.03)",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    marginTop: 1,
  },

  checkboxChecked: {
    backgroundColor: "#FFFFFF",
    borderColor: "#FFFFFF",
  },

  checkboxLabel: {
    flex: 1,
    color: "rgba(255,255,255,0.4)",
    fontSize: 13,
    lineHeight: 19,
    fontWeight: "500",
  },

  startBtn: {
    width: "100%",
    height: 52,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },

  startBtnDisabled: {
    backgroundColor: "rgba(255,255,255,0.12)",
  },

  startText: {
    fontWeight: "700",
    fontSize: 15,
    color: "#080808",
    letterSpacing: 0.1,
  },

  skipText: {
    fontSize: 14,
    color: "rgba(255,255,255,0.25)",
    fontWeight: "500",
    letterSpacing: 0.2,
  },
});
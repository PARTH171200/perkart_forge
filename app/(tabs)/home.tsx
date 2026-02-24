import { BlurView } from "expo-blur";
import { useRouter } from "expo-router";
import { Sparkles, ShieldCheck, Info } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  Modal,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";

import BurgerNav from "../../components/bottomnav";

export default function Home() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [showTutorial, setShowTutorial] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    (async () => {
      const visited = await AsyncStorage.getItem("perk_first_visit");
      if (!visited) setShowTutorial(true);
    })();
  }, []);

  const closeTutorial = async () => {
    setShowTutorial(false);
    await AsyncStorage.setItem("perk_first_visit", "true");
  };

  const tutorialSteps = [
    {
      title: "Welcome to Perkart",
      text: "Perkart helps you innovate safely using two powerful systems.",
    },
    {
      title: "Forge",
      text: "Analyze ideas, discover patents, and find improvement opportunities.",
    },
    {
      title: "Pulse",
      text: "Check past failures, detect risks, and prevent dangerous repetition.",
    },
  ];

  const nextStep = () => {
    if (step < tutorialSteps.length - 1) setStep(step + 1);
    else closeTutorial();
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* HEADER */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <BurgerNav active="home" />

        <Pressable onPress={() => setShowTutorial(true)}>
          <Info size={20} color="#888" />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 140 }}>
        {/* HERO */}
        <Animated.View entering={FadeInDown} style={styles.hero}>
          <Text style={styles.title}>Welcome to Perkart</Text>
          <Text style={styles.subtitle}>
            Build smarter ideas. Avoid costly mistakes. Innovate safely.
          </Text>
        </Animated.View>

        {/* FORGE */}
        <View style={styles.section}>
          <BlurView intensity={40} tint="dark" style={styles.glassCard}>
            <View style={styles.row}>
              <View style={styles.iconWrap}>
                <Sparkles size={22} color="#FFF" />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>Perkart Forge</Text>
                <Text style={styles.cardSub}>
                  Upload ideas, analyze patents, and discover new innovation
                  directions.
                </Text>
              </View>
            </View>

            <Pressable
              style={styles.primaryBtn}
              onPress={() => router.push("/forge")}
            >
              <Text style={styles.btnText}>Open Forge</Text>
            </Pressable>
          </BlurView>
        </View>

        {/* PULSE */}
        <View style={styles.section}>
          <BlurView intensity={40} tint="dark" style={styles.glassCard}>
            <View style={styles.row}>
              <View style={styles.iconWrap}>
                <ShieldCheck size={22} color="#FFF" />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>Perkart Pulse</Text>
                <Text style={styles.cardSub}>
                  Access global failure data and safety intelligence before
                  moving forward.
                </Text>
              </View>
            </View>

            <Pressable
              style={styles.secondaryBtn}
              onPress={() => router.push("/pulse")}
            >
              <Text style={styles.btnTextLight}>Open Pulse</Text>
            </Pressable>
          </BlurView>
        </View>

        {/* VALUE SECTION */}
        <View style={styles.section}>
          <Text style={styles.tagline}>
            One platform. Two systems. Infinite safe innovation.
          </Text>
        </View>
      </ScrollView>

      {/* TUTORIAL MODAL */}
      <Modal visible={showTutorial} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <BlurView intensity={60} tint="dark" style={StyleSheet.absoluteFill} />

          <View style={styles.tutorialCard}>
            <Text style={styles.tutorialTitle}>
              {tutorialSteps[step].title}
            </Text>

            <Text style={styles.tutorialText}>
              {tutorialSteps[step].text}
            </Text>

            <Pressable style={styles.startBtn} onPress={nextStep}>
              <Text style={styles.startText}>
                {step === tutorialSteps.length - 1 ? "Get Started" : "Next"}
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },

  header: {
    paddingHorizontal: 24,
    flexDirection: "row",
    justifyContent: "space-between",
  },

  hero: {
    paddingHorizontal: 24,
    marginTop: 60,
    marginBottom: 50,
  },

  title: {
    fontSize: 36,
    fontWeight: "700",
    color: "#FFF",
  },

  subtitle: {
    marginTop: 10,
    fontSize: 16,
    color: "#8E8E93",
    lineHeight: 22,
  },

  section: {
    paddingHorizontal: 24,
    marginBottom: 40,
  },

  glassCard: {
    borderRadius: 28,
    padding: 26,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
  },

  row: {
    flexDirection: "row",
    gap: 18,
    alignItems: "center",
    marginBottom: 24,
  },

  iconWrap: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },

  cardTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFF",
  },

  cardSub: {
    fontSize: 14,
    color: "#8E8E93",
    marginTop: 4,
    lineHeight: 20,
  },

  primaryBtn: {
    height: 50,
    borderRadius: 16,
    backgroundColor: "#FFF",
    alignItems: "center",
    justifyContent: "center",
  },

  secondaryBtn: {
    height: 50,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },

  btnText: {
    fontWeight: "700",
    fontSize: 15,
  },

  btnTextLight: {
    fontWeight: "700",
    fontSize: 15,
    color: "#FFF",
  },

  tagline: {
    fontSize: 16,
    color: "#8E8E93",
    textAlign: "center",
    lineHeight: 24,
  },

  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  tutorialCard: {
    width: "85%",
    backgroundColor: "#111",
    padding: 28,
    borderRadius: 20,
  },

  tutorialTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#FFF",
  },

  tutorialText: {
    fontSize: 15,
    color: "#AAA",
    marginVertical: 20,
    lineHeight: 22,
  },

  startBtn: {
    backgroundColor: "#FFF",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  startText: {
    fontWeight: "700",
    color: "#000",
  },
});
import { BlurView } from "expo-blur";
import { useRouter } from "expo-router";
import React, { useState, useEffect } from "react";
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  Pressable,
  Dimensions,
  Modal,
} from "react-native";
import Animated, { FadeInDown, FadeInRight } from "react-native-reanimated";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { 
  ShieldCheck, 
  AlertTriangle, 
  Activity, 
  Info, 
  Dna, 
  Car, 
  HardHat, 
  Sprout, 
  Plane, 
  Factory 
} from "lucide-react-native";
import BurgerNav from "../../components/bottomnav";

const { width } = Dimensions.get("window");

const DOMAINS = [
  { name: "Bioscience", icon: Dna, color: "#10B981" },
  { name: "Automotive", icon: Car, color: "#3B82F6" },
  { name: "Engineering", icon: HardHat, color: "#F59E0B" },
  { name: "Agriculture", icon: Sprout, color: "#22C55E" },
  { name: "Aviation", icon: Plane, color: "#06B6D4" },
  { name: "Manufacturing", icon: Factory, color: "#8B5CF6" },
];

export default function Pulse() {
  const insets = useSafeAreaInsets();
  const [showTutorial, setShowTutorial] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    (async () => {
      const visited = await AsyncStorage.getItem("pulse_first");
      if (!visited) setShowTutorial(true);
    })();
  }, []);

  const tutorialSteps = [
    { title: "Pulse Safety", text: "We track failures globally to protect your new ideas." },
    { title: "Risk Intelligence", text: "Learn from past mistakes in 6 major industries." },
    { title: "Real-time Alerts", text: "Get warned before you start a risky experiment." },
  ];

  const nextStep = async () => {
    if (step < tutorialSteps.length - 1) setStep(step + 1);
    else {
      setShowTutorial(false);
      await AsyncStorage.setItem("pulse_first", "true");
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Visual Background */}
      <View style={styles.topGlow} />

      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <BurgerNav active="pulse" />
          <Text style={styles.headerTitle}>PULSE</Text>
          <Pressable onPress={() => { setStep(0); setShowTutorial(true); }}>
            <Info size={20} color="#444" />
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
          
          {/* Hero Section */}
          <Animated.View entering={FadeInDown} style={styles.hero}>
            <Text style={styles.title}>Safety{"\n"}Intelligence</Text>
            <Text style={styles.subtitle}>
              Global data to stop repeated failures.
            </Text>
          </Animated.View>

          {/* Status Bar */}
          <View style={styles.section}>
            <BlurView intensity={20} tint="dark" style={styles.statusCard}>
              <View style={styles.statusIcon}>
                <ShieldCheck size={24} color="#22C55E" />
              </View>
              <View>
                <Text style={styles.statusTitle}>All Systems Safe</Text>
                <Text style={styles.statusSub}>Monitoring 1.2M failure reports</Text>
              </View>
            </BlurView>
          </View>

          {/* Domain Grid */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>ACTIVE DOMAINS</Text>
            <View style={styles.domainGrid}>
              {DOMAINS.map((domain, i) => (
                <Animated.View 
                  key={i} 
                  entering={FadeInDown.delay(i * 100)} 
                  style={styles.domainCard}
                >
                  <domain.icon size={20} color={domain.color} />
                  <Text style={styles.domainName}>{domain.name}</Text>
                </Animated.View>
              ))}
            </View>
          </View>

          {/* Alerts */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>RECENT INSIGHTS</Text>
            {[1, 2].map((_, i) => (
              <View key={i} style={styles.alertItem}>
                <View style={[styles.alertIndicator, { backgroundColor: i === 0 ? "#F59E0B" : "#3B82F6" }]} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.alertTitle}>
                    {i === 0 ? "Design Weakness" : "Chemical Reaction Alert"}
                  </Text>
                  <Text style={styles.alertText}>
                    {i === 0 
                      ? "Similar bridge joints failed in 2024 trials." 
                      : "New safety protocol for lab temperature added."}
                  </Text>
                </View>
              </View>
            ))}
          </View>

        </ScrollView>
      </SafeAreaView>

      {/* Tutorial */}
      <Modal visible={showTutorial} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <BlurView intensity={80} tint="dark" style={StyleSheet.absoluteFill} />
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{tutorialSteps[step].title}</Text>
            <Text style={styles.modalDesc}>{tutorialSteps[step].text}</Text>
            <Pressable style={styles.modalBtn} onPress={nextStep}>
              <Text style={styles.modalBtnText}>
                {step === 2 ? "Get Started" : "Next"}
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
  topGlow: { position: "absolute", top: -100, alignSelf: "center", width: width, height: 400, backgroundColor: "rgba(34, 197, 94, 0.03)", borderRadius: 200 },
  
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 24, paddingVertical: 10 },
  headerTitle: { color: "#FFF", fontSize: 12, fontWeight: "800", letterSpacing: 4, opacity: 0.4 },

  hero: { paddingHorizontal: 24, marginTop: 40, marginBottom: 30 },
  title: { fontSize: 48, color: "#FFF", fontWeight: "800", letterSpacing: -2, lineHeight: 48 },
  subtitle: { fontSize: 18, color: "#666", marginTop: 12, fontWeight: "500" },

  section: { paddingHorizontal: 24, marginBottom: 35 },
  sectionLabel: { color: "#444", fontSize: 11, fontWeight: "700", letterSpacing: 1.5, marginBottom: 15 },

  statusCard: { 
    flexDirection: "row", 
    alignItems: "center", 
    padding: 20, 
    borderRadius: 24, 
    backgroundColor: "rgba(255,255,255,0.03)", 
    borderWidth: 1, 
    borderColor: "rgba(255,255,255,0.08)" 
  },
  statusIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: "rgba(34, 197, 94, 0.1)", alignItems: "center", justifyContent: "center", marginRight: 15 },
  statusTitle: { color: "#FFF", fontSize: 17, fontWeight: "700" },
  statusSub: { color: "#666", fontSize: 13, marginTop: 2 },

  domainGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  domainCard: { 
    width: (width - 58) / 2, 
    backgroundColor: "#080808", 
    padding: 20, 
    borderRadius: 20, 
    borderWidth: 1, 
    borderColor: "#111",
    alignItems: "center",
    flexDirection: "row",
    gap: 12
  },
  domainName: { color: "#AAA", fontSize: 13, fontWeight: "600" },

  alertItem: { 
    flexDirection: "row", 
    backgroundColor: "#0A0A0A", 
    padding: 20, 
    borderRadius: 20, 
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#151515"
  },
  alertIndicator: { width: 4, height: '100%', borderRadius: 2, marginRight: 15 },
  alertTitle: { color: "#FFF", fontSize: 15, fontWeight: "700" },
  alertText: { color: "#666", fontSize: 13, marginTop: 5, lineHeight: 18 },

  modalOverlay: { flex: 1, justifyContent: "center", alignItems: "center", padding: 30 },
  modalCard: { width: "100%", backgroundColor: "#0A0A0A", padding: 30, borderRadius: 32, borderWidth: 1, borderColor: "#222" },
  modalTitle: { fontSize: 24, fontWeight: "800", color: "#FFF", marginBottom: 12 },
  modalDesc: { fontSize: 16, color: "#666", lineHeight: 24, marginBottom: 30 },
  modalBtn: { backgroundColor: "#FFF", height: 56, borderRadius: 18, justifyContent: "center", alignItems: "center" },
  modalBtnText: { color: "#000", fontSize: 16, fontWeight: "700" },
});
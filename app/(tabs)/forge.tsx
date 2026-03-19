import React, { useState, useEffect, useCallback } from "react";
import {
  Dimensions,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
  KeyboardAvoidingView,
  Platform,
  Image,
  ActivityIndicator,
  Modal,
  RefreshControl,
  ScrollView,
  Alert,
} from "react-native";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { useRouter, useLocalSearchParams } from "expo-router";
import {
  ArrowUp,
  Sparkles,
  X,
  Info,
  Plus,
  History,
  ChevronRight,
  FlaskConical,
  Lightbulb,
  ShieldCheck,
  Zap,
} from "lucide-react-native";
import Animated, {
  FadeInDown,
  FadeIn,
  SlideInDown,
  FadeOut,
  FadeInUp,
} from "react-native-reanimated";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";

import BurgerNav from "../../components/bottomnav";
import { generateAnalyze, getUserConversations } from "../services/api";

const { width } = Dimensions.get("window");
const UPLOAD_PRESET = "app_perkart";
const CLOUDINARY_URL = `https://api.cloudinary.com/v1_1/djhxoeytk/image/upload`;

// ─── Prompt chips ─────────────────────────────────────────────────────────────
const CHIPS = [
  { label: "Improve a Patent",  icon: FlaskConical },
  { label: "Safety Risk Check", icon: ShieldCheck },
  { label: "Find Prior Art",    icon: Lightbulb },
  { label: "Competitive Edge",  icon: Zap },
];

// ─── Step dots ────────────────────────────────────────────────────────────────
function StepDots({ total, current }: { total: number; current: number }) {
  return (
    <View style={{ flexDirection: "row", gap: 6, justifyContent: "center", marginBottom: 26 }}>
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={{
            width: i === current ? 18 : 6,
            height: 6,
            borderRadius: 3,
            backgroundColor: i === current ? "#FFF" : "rgba(255,255,255,0.15)",
          }}
        />
      ))}
    </View>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function Forge() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ query?: string; unified?: string }>();

  const [prompt, setPrompt]               = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating]   = useState(false);
  const [conversations, setConversations] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [showTutorial, setShowTutorial]   = useState(false);
  const [step, setStep]                   = useState(0);
  const [unifiedBanner, setUnifiedBanner] = useState(false);

  const tutorialSteps = [
    {
      icon: "✦",
      title: "Describe\nYour Idea",
      text: "Type a concept or attach an image. Forge understands both text and visuals.",
    },
    {
      icon: "⚡",
      title: "Patent\nAnalysis",
      text: "We scan global patents and inventions to uncover improvements and white space.",
    },
    {
      icon: "🛡",
      title: "Safety\nIntelligence",
      text: "Pulse checks your idea against past failures automatically — before you build.",
    },
  ];

  useEffect(() => {
    (async () => {
      const visited = await AsyncStorage.getItem("forge_first");
      if (!visited) setShowTutorial(true);
    })();
  }, []);

  // ── Handle unified search params from home screen ──────────────────────────
  useEffect(() => {
    if (params.query && params.query.trim().length > 0) {
      setPrompt(params.query);
      if (params.unified === "true") {
        setUnifiedBanner(true);
        // Auto-trigger forge after a short delay so UI is ready
        const timer = setTimeout(() => {
          handleForgeWithPrompt(params.query!);
        }, 500);
        return () => clearTimeout(timer);
      }
    }
  }, [params.query, params.unified]);

  const nextStep = async () => {
    Haptics.selectionAsync();
    if (step < tutorialSteps.length - 1) setStep(step + 1);
    else {
      setShowTutorial(false);
      await AsyncStorage.setItem("forge_first", "true");
    }
  };

  const closeTutorial = async () => {
    setShowTutorial(false);
    await AsyncStorage.setItem("forge_first", "true");
  };

  const loadConversations = async () => {
    try {
      setLoadingHistory(true);
      const res = await getUserConversations();
      setConversations(res.conversations || res);
    } catch {
      /* silent */
    } finally {
      setLoadingHistory(false);
    }
  };

  useFocusEffect(useCallback(() => { loadConversations(); }, []));

  const pickImage = async () => {
    if (isGenerating) return;
    const res = await ImagePicker.launchImageLibraryAsync({
      quality: 0.8,
      allowsEditing: true,
    });
    if (!res.canceled) {
      setSelectedImage(res.assets[0].uri);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const uploadToCloudinary = async (imageUri: string) => {
    const data = new FormData();
    data.append("file", { uri: imageUri, type: "image/jpeg", name: "upload.jpg" } as any);
    data.append("upload_preset", UPLOAD_PRESET);
    const res = await fetch(CLOUDINARY_URL, { method: "POST", body: data });
    const result = await res.json();
    if (!res.ok) throw new Error("Upload failed");
    return result.secure_url;
  };

  // Handles forge with a given prompt string (for auto-trigger from unified search)
  const handleForgeWithPrompt = async (queryPrompt: string) => {
    if (!queryPrompt.trim()) return;
    setIsGenerating(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      const payload: any = { prompt: queryPrompt.trim() };
      const response = await generateAnalyze(payload);
      const conversationId = response?.conversation_id;
      if (conversationId) {
        await AsyncStorage.setItem("conversation_id", String(conversationId));
        setPrompt("");
        setUnifiedBanner(false);
        router.push({
          pathname: "/build-process",
          params: {
            conversation_id: String(conversationId),
            unified: params.unified === "true" ? "true" : undefined,
          },
        });
      }
    } catch {
      alert("Forge engine unavailable. Please check your connection.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleForge = async () => {
    if (!prompt.trim() && !selectedImage) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      return;
    }
    setIsGenerating(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      let uploadedImageUrl = null;
      if (selectedImage) uploadedImageUrl = await uploadToCloudinary(selectedImage);
      const payload: any = { prompt: prompt.trim() || "Analyze this innovation concept" };
      if (uploadedImageUrl) payload.image_url = uploadedImageUrl;
      const response = await generateAnalyze(payload);
      const conversationId = response?.conversation_id;
      if (conversationId) {
        await AsyncStorage.setItem("conversation_id", String(conversationId));
        setPrompt("");
        setSelectedImage(null);
        setUnifiedBanner(false);
        router.push({
          pathname: "/build-process",
          params: { conversation_id: String(conversationId) },
        });
      }
    } catch (err: any) {
      if (err?.response?.status === 429 || err?.status === 429) {
        Alert.alert(
          "Daily Limit Reached",
          "You've used all 10 free searches today. Upgrade to Premium for unlimited access.",
          [
            { text: "Upgrade", onPress: () => router.push("/plans") },
            { text: "OK" }
          ]
        );
      } else {
        Alert.alert("Error", "Forge engine unavailable. Please check your connection.");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const canSend = (prompt.trim().length > 0 || !!selectedImage) && !isGenerating;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.ambientGlow} pointerEvents="none" />

      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>

        {/* ── HEADER ── */}
        <View style={styles.header}>
          <BurgerNav active="forge" />
          <Pressable
            onPress={() => { setStep(0); setShowTutorial(true); }}
            style={styles.infoBtn}
            hitSlop={12}
          >
            <Info size={16} color="rgba(255,255,255,0.35)" />
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 200 }}
          refreshControl={
            <RefreshControl
              refreshing={loadingHistory}
              onRefresh={loadConversations}
              tintColor="rgba(255,255,255,0.3)"
            />
          }
          keyboardShouldPersistTaps="handled"
        >

          {/* ── UNIFIED SEARCH BANNER ── */}
          {unifiedBanner && (
            <Animated.View entering={FadeIn.duration(400)} style={styles.unifiedBanner}>
              <View style={styles.unifiedBannerDot} />
              <Text style={styles.unifiedBannerText}>
                Unified Search — running across Forge & Pulse
              </Text>
              <Pressable onPress={() => setUnifiedBanner(false)} hitSlop={12}>
                <X size={14} color="rgba(255,255,255,0.3)" />
              </Pressable>
            </Animated.View>
          )}

          {/* ── HERO ── */}
          <Animated.View entering={FadeInDown.duration(600)} style={styles.hero}>
            <View style={styles.eyebrow}>
              <View style={styles.eyebrowDot} />
              <Text style={styles.eyebrowText}>Idea Analysis Engine</Text>
            </View>

            <Text style={styles.heroLine1}>What's your</Text>
            <Text style={styles.heroLine2}>next big idea?</Text>

            <Text style={styles.heroSub}>
              Describe a concept. Forge scans patents, detects risks, and maps every direction worth pursuing.
            </Text>
          </Animated.View>

          {/* ── PROMPT CHIPS ── */}
          <Animated.View entering={FadeInDown.delay(100).duration(500)} style={styles.section}>
            <View style={styles.sectionRow}>
              <Sparkles size={11} color="rgba(251,191,36,0.7)" strokeWidth={2} />
              <Text style={styles.sectionLabel}>QUICK START</Text>
            </View>

            <View style={styles.chipsGrid}>
              {CHIPS.map((chip, i) => {
                const ChipIcon = chip.icon;
                return (
                  <Animated.View
                    key={chip.label}
                    entering={FadeInDown.delay(i * 50 + 140).duration(400)}
                  >
                    <Pressable
                      style={({ pressed }) => [
                        styles.chip,
                        pressed && styles.chipPressed,
                      ]}
                      onPress={() => {
                        setPrompt(chip.label);
                        Haptics.selectionAsync();
                      }}
                    >
                      <View style={styles.chipIconWrap}>
                        <ChipIcon size={13} color="rgba(255,255,255,0.5)" strokeWidth={2} />
                      </View>
                      <Text style={styles.chipText}>{chip.label}</Text>
                      <ArrowUp
                        size={11}
                        color="rgba(255,255,255,0.2)"
                        style={{ transform: [{ rotate: "45deg" }] }}
                      />
                    </Pressable>
                  </Animated.View>
                );
              })}
            </View>
          </Animated.View>

          {/* ── RECENT ANALYSES ── */}
          <Animated.View entering={FadeInDown.delay(260).duration(500)} style={styles.section}>
            <View style={styles.sectionRow}>
              <History size={11} color="rgba(255,255,255,0.25)" strokeWidth={2} />
              <Text style={styles.sectionLabel}>RECENT ANALYSES</Text>
              {conversations.length > 0 && (
                <View style={styles.sectionCount}>
                  <Text style={styles.sectionCountText}>{conversations.length}</Text>
                </View>
              )}
            </View>

            {conversations.length === 0 && !loadingHistory ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyTitle}>No sessions yet</Text>
                <Text style={styles.emptyText}>Your Forge analyses will appear here.</Text>
              </View>
            ) : (
              <View style={styles.historyList}>
                {conversations.slice(0, 8).map((item, index) => (
                  <Animated.View
                    key={index}
                    entering={FadeInDown.delay(index * 55 + 280).duration(400)}
                  >
                    <Pressable
                      style={({ pressed }) => [
                        styles.historyRow,
                        pressed && styles.historyRowPressed,
                      ]}
                      onPress={() =>
                        router.push({
                          pathname: "/build-process",
                          params: { conversation_id: String(item.conversation_id) },
                        })
                      }
                    >
                      <View style={styles.historyIndex}>
                        <Text style={styles.historyIndexText}>
                          {String(index + 1).padStart(2, "0")}
                        </Text>
                      </View>

                      <View style={styles.historyInfo}>
                        <Text numberOfLines={1} style={styles.historyTitle}>
                          {item.title || "Untitled Session"}
                        </Text>
                        <Text style={styles.historyMeta}>
                          #{item.conversation_id.toString().slice(-4)}
                        </Text>
                      </View>

                      <ChevronRight size={15} color="rgba(255,255,255,0.15)" />
                    </Pressable>
                  </Animated.View>
                ))}
              </View>
            )}
          </Animated.View>

        </ScrollView>

        {/* ── FLOATING INPUT ── */}
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
          style={[styles.inputWrapper, { paddingBottom: insets.bottom + 16 }]}
        >
          {selectedImage && (
            <Animated.View
              entering={SlideInDown.duration(300)}
              exiting={FadeOut.duration(200)}
              style={styles.imagePreviewRow}
            >
              <View style={styles.imagePreviewCard}>
                <Image source={{ uri: selectedImage }} style={styles.previewImage} />
                <Pressable
                  style={styles.removeImageBtn}
                  onPress={() => {
                    setSelectedImage(null);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                >
                  <X size={10} color="#FFF" />
                </Pressable>
              </View>
              <Text style={styles.imagePreviewLabel}>Image attached</Text>
            </Animated.View>
          )}

          <BlurView
            intensity={50}
            tint="dark"
            style={[styles.inputBar, isGenerating && { opacity: 0.6 }]}
          >
            <Pressable
              style={styles.attachBtn}
              onPress={pickImage}
              disabled={isGenerating}
            >
              <Plus
                size={20}
                color={selectedImage ? "rgba(251,191,36,0.8)" : "rgba(255,255,255,0.5)"}
                strokeWidth={2.2}
              />
            </Pressable>

            <TextInput
              style={styles.textInput}
              placeholder="Describe your idea…"
              placeholderTextColor="rgba(255,255,255,0.2)"
              value={prompt}
              onChangeText={setPrompt}
              multiline
              editable={!isGenerating}
              returnKeyType="default"
            />

            <Pressable
              onPress={handleForge}
              disabled={!canSend}
              style={[styles.sendBtn, canSend && styles.sendBtnActive]}
            >
              {isGenerating ? (
                <ActivityIndicator size="small" color="#080808" />
              ) : (
                <ArrowUp size={18} color={canSend ? "#080808" : "rgba(255,255,255,0.2)"} strokeWidth={2.5} />
              )}
            </Pressable>
          </BlurView>
        </KeyboardAvoidingView>

      </SafeAreaView>

      {/* ── TUTORIAL MODAL ── */}
      <Modal visible={showTutorial} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <BlurView intensity={80} tint="dark" style={StyleSheet.absoluteFill} />

          <Animated.View
            entering={FadeInUp.duration(400).springify()}
            style={styles.modalCard}
          >
            <View style={styles.modalIconWrap}>
              <Text style={styles.modalIconText}>{tutorialSteps[step].icon}</Text>
            </View>

            <Text style={styles.modalStep}>
              {step + 1} of {tutorialSteps.length}
            </Text>

            <Text style={styles.modalTitle}>{tutorialSteps[step].title}</Text>
            <Text style={styles.modalDesc}>{tutorialSteps[step].text}</Text>

            <StepDots total={tutorialSteps.length} current={step} />

            <Pressable style={styles.modalBtn} onPress={nextStep}>
              <Text style={styles.modalBtnText}>
                {step === tutorialSteps.length - 1 ? "Get Started" : "Continue"}
              </Text>
            </Pressable>

            {step < tutorialSteps.length - 1 && (
              <Pressable onPress={closeTutorial} hitSlop={12} style={{ marginTop: 16 }}>
                <Text style={styles.skipText}>Skip</Text>
              </Pressable>
            )}
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#080808",
  },

  ambientGlow: {
    position: "absolute",
    top: -100,
    alignSelf: "center",
    width: width * 1.4,
    height: width * 1.0,
    borderRadius: width * 0.5,
    backgroundColor: "rgba(251,191,36,0.018)",
  },

  // ── Unified Banner
  unifiedBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: 20,
    marginTop: 12,
    marginBottom: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },

  unifiedBannerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#FBBF24",
  },

  unifiedBannerText: {
    flex: 1,
    color: "rgba(255,255,255,0.4)",
    fontSize: 12,
    fontWeight: "500",
  },

  // ── Header
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    height: 56,
  },

  infoBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    backgroundColor: "rgba(255,255,255,0.04)",
    alignItems: "center",
    justifyContent: "center",
  },

  // ── Hero
  hero: {
    paddingHorizontal: 26,
    marginTop: 32,
    marginBottom: 40,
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
    backgroundColor: "rgba(251,191,36,0.6)",
  },

  eyebrowText: {
    fontSize: 12,
    fontWeight: "600",
    color: "rgba(255,255,255,0.3)",
    letterSpacing: 1.4,
    textTransform: "uppercase",
  },

  heroLine1: {
    fontSize: 46,
    fontWeight: "700",
    color: "rgba(255,255,255,0.45)",
    letterSpacing: -1.2,
    lineHeight: 52,
  },

  heroLine2: {
    fontSize: 46,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: -1.2,
    lineHeight: 52,
    marginBottom: 16,
  },

  heroSub: {
    fontSize: 15,
    color: "rgba(255,255,255,0.35)",
    lineHeight: 23,
    letterSpacing: 0.1,
    maxWidth: "88%",
  },

  // ── Sections
  section: {
    paddingHorizontal: 20,
    marginBottom: 36,
  },

  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 14,
  },

  sectionLabel: {
    color: "rgba(255,255,255,0.22)",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.8,
    flex: 1,
  },

  sectionCount: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },

  sectionCountText: {
    color: "rgba(255,255,255,0.3)",
    fontSize: 10,
    fontWeight: "700",
  },

  // ── Chips
  chipsGrid: { gap: 8 },

  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: "rgba(255,255,255,0.03)",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
  },

  chipPressed: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderColor: "rgba(255,255,255,0.12)",
  },

  chipIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.05)",
    alignItems: "center",
    justifyContent: "center",
  },

  chipText: {
    flex: 1,
    color: "rgba(255,255,255,0.65)",
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: -0.1,
  },

  // ── History
  historyList: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    overflow: "hidden",
    backgroundColor: "rgba(255,255,255,0.02)",
  },

  historyRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.04)",
    gap: 14,
  },

  historyRowPressed: {
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  historyIndex: {
    width: 30,
    alignItems: "center",
  },

  historyIndexText: {
    fontSize: 11,
    fontWeight: "700",
    color: "rgba(255,255,255,0.15)",
    letterSpacing: 0.5,
  },

  historyInfo: { flex: 1 },

  historyTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: -0.1,
    marginBottom: 3,
  },

  historyMeta: {
    color: "rgba(255,255,255,0.2)",
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },

  emptyState: {
    paddingVertical: 36,
    alignItems: "center",
    gap: 6,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
    backgroundColor: "rgba(255,255,255,0.02)",
  },

  emptyTitle: {
    color: "rgba(255,255,255,0.3)",
    fontSize: 14,
    fontWeight: "600",
  },

  emptyText: {
    color: "rgba(255,255,255,0.15)",
    fontSize: 13,
  },

  // ── Floating Input
  inputWrapper: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    gap: 10,
  },

  imagePreviewRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingLeft: 6,
  },

  imagePreviewCard: {
    width: 52,
    height: 52,
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },

  previewImage: {
    width: "100%",
    height: "100%",
  },

  removeImageBtn: {
    position: "absolute",
    top: 3,
    right: 3,
    backgroundColor: "rgba(0,0,0,0.75)",
    borderRadius: 8,
    padding: 4,
  },

  imagePreviewLabel: {
    fontSize: 12,
    color: "rgba(255,255,255,0.3)",
    fontWeight: "500",
  },

  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 26,
    paddingVertical: 6,
    paddingHorizontal: 6,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.09)",
    overflow: "hidden",
    gap: 4,
  },

  attachBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 20,
  },

  textInput: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "500",
    paddingHorizontal: 8,
    maxHeight: 100,
    letterSpacing: 0.1,
  },

  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.07)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },

  sendBtnActive: {
    backgroundColor: "#FFFFFF",
    borderColor: "transparent",
  },

  // ── Tutorial Modal
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    paddingBottom: 40,
    paddingHorizontal: 16,
  },

  modalCard: {
    backgroundColor: "#111",
    padding: 28,
    paddingBottom: 24,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.09)",
    alignItems: "center",
  },

  modalIconWrap: {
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

  modalIconText: { fontSize: 22 },

  modalStep: {
    fontSize: 11,
    fontWeight: "600",
    color: "rgba(255,255,255,0.25)",
    letterSpacing: 1.4,
    textTransform: "uppercase",
    marginBottom: 10,
  },

  modalTitle: {
    fontSize: 26,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: -0.5,
    textAlign: "center",
    lineHeight: 32,
    marginBottom: 12,
  },

  modalDesc: {
    fontSize: 15,
    color: "rgba(255,255,255,0.42)",
    textAlign: "center",
    lineHeight: 23,
    marginBottom: 28,
    maxWidth: "90%",
  },

  modalBtn: {
    width: "100%",
    height: 52,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },

  modalBtnText: {
    fontWeight: "700",
    fontSize: 15,
    color: "#080808",
    letterSpacing: 0.1,
  },

  skipText: {
    fontSize: 14,
    color: "rgba(255,255,255,0.22)",
    fontWeight: "500",
  },
});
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
} from "react-native";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { ArrowUp, Sparkles, X, Info, Plus, History, ChevronRight } from "lucide-react-native";
import Animated, { FadeInDown, FadeIn, SlideInDown, FadeOut } from "react-native-reanimated";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";

import BurgerNav from "../../components/bottomnav";
import { generateAnalyze, getUserConversations } from "../services/api";

const { width } = Dimensions.get("window");
const UPLOAD_PRESET = "app_perkart";
const CLOUDINARY_URL = `https://api.cloudinary.com/v1_1/djhxoeytk/image/upload`;

export default function Forge() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [prompt, setPrompt] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [conversations, setConversations] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const [step, setStep] = useState(0);

  const tutorialSteps = [
    { title: "Upload Your Idea", text: "Add text or an image describing your innovation." },
    { title: "Forge Analysis", text: "We scan patents & inventions to find improvements." },
    { title: "Pulse Safety Check", text: "Safety intelligence checks past failures automatically." },
  ];

  useEffect(() => {
    (async () => {
      const visited = await AsyncStorage.getItem("forge_first");
      if (!visited) setShowTutorial(true);
    })();
  }, []);

  const nextStep = async () => {
    Haptics.selectionAsync();
    if (step < tutorialSteps.length - 1) setStep(step + 1);
    else {
      setShowTutorial(false);
      await AsyncStorage.setItem("forge_first", "true");
    }
  };

  const loadConversations = async () => {
    try {
      setLoadingHistory(true);
      const res = await getUserConversations();
      setConversations(res.conversations || res);
    } catch (err) {
      console.log("History load failed");
    } finally {
      setLoadingHistory(false);
    }
  };

  useFocusEffect(useCallback(() => { loadConversations(); }, []));

  const pickImage = async () => {
    if (isGenerating) return;
    const res = await ImagePicker.launchImageLibraryAsync({ 
      quality: 0.8,
      allowsEditing: true 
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

  const handleForge = async () => {
    // Corrected condition: allows prompt-only or image-only
    if (!prompt.trim() && !selectedImage) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      return;
    }

    setIsGenerating(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      let uploadedImageUrl = null;
      if (selectedImage) uploadedImageUrl = await uploadToCloudinary(selectedImage);

      // Clean payload: if field is null/undefined, don't send it or send as undefined
      const payload: any = {
        prompt: prompt.trim() || "Analyze this innovation concept"
      };
      if (uploadedImageUrl) payload.image_url = uploadedImageUrl;

      const response = await generateAnalyze(payload);

      const conversationId = response?.conversation_id;
      if (conversationId) {
        await AsyncStorage.setItem("conversation_id", String(conversationId));
        setPrompt("");
        setSelectedImage(null);
        router.push({
          pathname: "/build-process",
          params: { conversation_id: String(conversationId) },
        });
      }
    } catch (error) {
      alert("Forge engine unavailable. Please check your connection.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <View style={StyleSheet.absoluteFill}>
        <LinearGradient colors={["#0A0A0A", "#000"]} style={StyleSheet.absoluteFill} />
        <View style={styles.topHalo} />
      </View>

      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <BurgerNav active="forge" />
          <Text style={styles.brandTitle}>FORGE</Text>
          <Pressable onPress={() => { setStep(0); setShowTutorial(true); }}>
            <Info size={18} color="#444" />
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 160 }}
          refreshControl={<RefreshControl refreshing={loadingHistory} onRefresh={loadConversations} tintColor="#FFF" />}
        >
          {/* Hero */}
          <Animated.View entering={FadeInDown.duration(800)} style={styles.hero}>
            <Text style={styles.heroTitle}>What's the{"\n"}next big idea?</Text>
          </Animated.View>

          {/* Suggestions Grid */}
          <View style={styles.gridContainer}>
             <View style={styles.sectionHeader}>
              <Sparkles size={12} color="#EAB308" />
              <Text style={styles.sectionLabel}>QUICK START</Text>
            </View>
            <View style={styles.grid}>
                {["Improve a Patent", "Safety Risk Check"].map((text, i) => (
                <Pressable key={i} style={styles.gridCard} onPress={() => { setPrompt(text); Haptics.selectionAsync(); }}>
                    <Text style={styles.gridCardText}>{text}</Text>
                    <ArrowUp size={14} color="#333" style={{ transform: [{ rotate: "45deg" }] }} />
                </Pressable>
                ))}
            </View>
          </View>

          {/* Recent Analysis */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <History size={12} color="#555" />
              <Text style={styles.sectionLabel}>RECENT ANALYSES</Text>
            </View>
            
            <View style={styles.verticalHistory}>
              {conversations.slice(0, 8).map((item, index) => (
                <Animated.View key={index} entering={FadeInDown.delay(index * 100)}>
                    <Pressable
                        style={styles.historyRow}
                        onPress={() => router.push({ pathname: "/build-process", params: { conversation_id: String(item.conversation_id) } })}
                    >
                        <View style={styles.historyInfo}>
                            <Text numberOfLines={1} style={styles.historyTitle}>{item.title || "Untitled Session"}</Text>
                            <Text style={styles.historyDate}>System Log #{item.conversation_id.toString().slice(-4)}</Text>
                        </View>
                        <ChevronRight size={16} color="#222" />
                    </Pressable>
                </Animated.View>
              ))}
              
              {conversations.length === 0 && !loadingHistory && (
                  <View style={styles.emptyState}>
                      <Text style={styles.emptyText}>No recent sessions found.</Text>
                  </View>
              )}
            </View>
          </View>
        </ScrollView>

        {/* Input Positioning with Floating Image Preview */}
        <KeyboardAvoidingView 
          behavior={Platform.OS === "ios" ? "padding" : "height"} 
          keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20} 
          style={styles.inputPosition}
        >
          {/* ChatGPT-style Floating Preview inside the input stack */}
          {selectedImage && (
            <Animated.View 
                entering={SlideInDown} 
                exiting={FadeOut}
                style={styles.floatingPreviewContainer}
            >
              <View style={styles.previewImageWrapper}>
                <Image source={{ uri: selectedImage }} style={styles.attachedImage} />
                <Pressable 
                    style={styles.removeImageBtn} 
                    onPress={() => {
                        setSelectedImage(null);
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }}
                >
                    <X size={12} color="#FFF" />
                </Pressable>
              </View>
            </Animated.View>
          )}

          <BlurView intensity={40} tint="dark" style={[styles.inputBar, isGenerating && { opacity: 0.7 }]}>
            <Pressable style={styles.addBtn} onPress={pickImage} disabled={isGenerating}>
              <Plus size={22} color={selectedImage ? "#EAB308" : "#FFF"} />
            </Pressable>
            
            <TextInput
              style={styles.textInput}
              placeholder="Describe your idea..."
              placeholderTextColor="#666"
              value={prompt}
              onChangeText={setPrompt}
              multiline
              editable={!isGenerating}
            />

            <Pressable 
              onPress={handleForge} 
              disabled={isGenerating || (!prompt.trim() && !selectedImage)}
            >
              <LinearGradient 
                colors={isGenerating || (!prompt.trim() && !selectedImage) ? ["#222", "#111"] : ["#FFF", "#CCC"]} 
                style={styles.sendCircle}
              >
                {isGenerating ? <ActivityIndicator size="small" color="#000" /> : <ArrowUp size={20} color="#000" />}
              </LinearGradient>
            </Pressable>
          </BlurView>
        </KeyboardAvoidingView>
      </SafeAreaView>

      {/* Tutorial */}
      <Modal visible={showTutorial} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <BlurView intensity={90} tint="dark" style={StyleSheet.absoluteFill} />
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{tutorialSteps[step].title}</Text>
            <Text style={styles.modalDesc}>{tutorialSteps[step].text}</Text>
            <Pressable style={styles.modalBtn} onPress={nextStep}>
              <Text style={styles.modalBtnText}>{step === 2 ? "Get Started" : "Continue"}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  topHalo: { position: "absolute", top: -150, alignSelf: "center", width: width, height: 400, backgroundColor: "rgba(255,255,255,0.02)", borderRadius: 200 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, height: 60 },
  brandTitle: { color: "#FFF", fontSize: 11, fontWeight: "900", letterSpacing: 4, opacity: 0.4 },
  hero: { paddingHorizontal: 30, marginTop: 20, marginBottom: 30 },
  heroTitle: { color: "#FFF", fontSize: 48, fontWeight: "800", letterSpacing: -2, lineHeight: 48 },
  section: { marginTop: 30 },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 30, marginBottom: 15 },
  sectionLabel: { color: "#333", fontSize: 10, fontWeight: "800", letterSpacing: 2 },
  gridContainer: { marginTop: 10 },
  grid: { flexDirection: "row", gap: 12, paddingHorizontal: 30 },
  gridCard: { flex: 1, backgroundColor: "#0A0A0A", padding: 18, borderRadius: 20, borderWidth: 1, borderColor: "#151515", flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  gridCardText: { color: "#FFF", fontSize: 13, fontWeight: "700" },
  verticalHistory: { paddingHorizontal: 25 },
  historyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 20, paddingHorizontal: 5, borderBottomWidth: 1, borderBottomColor: '#0F0F0F' },
  historyInfo: { flex: 1, marginRight: 15 },
  historyTitle: { color: '#FFF', fontSize: 16, fontWeight: '700', marginBottom: 4 },
  historyDate: { color: '#333', fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
  emptyState: { paddingVertical: 40, alignItems: 'center' },
  emptyText: { color: "#222", fontSize: 13, fontWeight: '600' },
  
  // Floating Preview Styles
  inputPosition: { position: "absolute", bottom: 40, left: 0, right: 0, paddingHorizontal: 20 },
  floatingPreviewContainer: { paddingLeft: 10, marginBottom: 12 },
  previewImageWrapper: { width: 64, height: 64, borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: '#333', backgroundColor: '#111' },
  attachedImage: { width: '100%', height: '100%' },
  removeImageBtn: { position: 'absolute', top: 2, right: 2, backgroundColor: 'rgba(0,0,0,0.7)', borderRadius: 10, padding: 4 },

  inputBar: { flexDirection: "row", alignItems: "center", backgroundColor: "rgba(255,255,255,0.06)", borderRadius: 28, padding: 6, borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", overflow: "hidden" },
  addBtn: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  textInput: { flex: 1, color: "#FFF", fontSize: 16, paddingHorizontal: 12, fontWeight: '500', maxHeight: 100 },
  sendCircle: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  
  modalBackdrop: { flex: 1, justifyContent: "center", alignItems: "center", padding: 30 },
  modalCard: { width: "100%", backgroundColor: "#0F0F0F", padding: 35, borderRadius: 32, borderWidth: 1, borderColor: "#222" },
  modalTitle: { fontSize: 26, fontWeight: "800", color: "#FFF", marginBottom: 12, letterSpacing: -0.5 },
  modalDesc: { fontSize: 16, color: "#888", lineHeight: 24, marginBottom: 35, fontWeight: '500' },
  modalBtn: { backgroundColor: "#FFF", height: 60, borderRadius: 18, justifyContent: "center", alignItems: "center" },
  modalBtnText: { color: "#000", fontSize: 15, fontWeight: "800" },
});
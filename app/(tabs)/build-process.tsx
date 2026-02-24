import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ArrowLeft, Send, Square } from "lucide-react-native";
import React, { useRef, useState, useEffect } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
  Image,
  ActivityIndicator,
  Dimensions,
} from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

const { width } = Dimensions.get("window");
// BASE_URL kept exactly as provided
const BASE_URL = "http://35.154.231.42:8000/api/ai";

export default function BuildProcess() {
  const router = useRouter();
  const { conversation_id, aiData } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef<ScrollView>(null);
  
  // Ref to handle stopping the AI mid-sentence
  const isAborted = useRef(false);

  const [messages, setMessages] = useState<any[]>([]);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [loading, setLoading] = useState(true);

  /* ================= SANITIZER ================= */

  const sanitizeText = (text: string) => {
    if (!text) return "";
    return text
      .replace(/<[^>]*>?/gm, "") // Remove HTML tags
      .replace(/[\u0000-\u001F\u007F]/g, "") // Remove control characters
      .replace(/\n{3,}/g, "\n\n") // Normalize whitespace
      .trim();
  };

  /* ================= LOAD INITIAL & HISTORY ================= */

  useEffect(() => {
    const id = Number(conversation_id);
    if (id) setConversationId(id);

    const loadMessages = async () => {
      try {
        if (!id || isNaN(id)) {
          setLoading(false);
          return;
        }
        const token = await AsyncStorage.getItem("token");
        const res = await axios.get(`${BASE_URL}/messages/${id}`, {
          headers: { Authorization: token ? `Bearer ${token}` : "" },
        });

        const fetched = res.data?.data?.messages || [];
        const formatted = fetched.map((msg: any, index: number) => ({
          id: Date.now() + index,
          role: msg.role === "assistant" ? "ai" : "user",
          content: sanitizeText(msg.content),
        }));

        setMessages(formatted);
      } catch (err) {
        console.log("Load error");
      } finally {
        setLoading(false);
      }
    };

    loadMessages();
  }, [conversation_id]);

  /* ================= TYPEWRITER WITH STOP ================= */

  const typeWriterEffect = async (fullText: string) => {
    const cleaned = sanitizeText(fullText);
    const messageId = Date.now();
    isAborted.current = false;

    setMessages((prev) => [...prev, { id: messageId, role: "ai", content: "" }]);

    let current = "";
    const words = cleaned.split(" ");

    for (let i = 0; i < words.length; i++) {
      if (isAborted.current) break; // Exit loop if user stops

      current += (i === 0 ? "" : " ") + words[i];
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, content: current } : m))
      );
      
      // Speed adjustment for premium feel
      await new Promise((resolve) => setTimeout(resolve, 40));
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }
    setIsTyping(false);
  };

  const handleStop = () => {
    isAborted.current = true;
    setIsTyping(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  /* ================= SEND MESSAGE ================= */

  const handleSend = async () => {
    if (!input.trim() || conversationId === null || isTyping) return;

    const cleaned = sanitizeText(input);
    const userMessage = { id: Date.now(), role: "user", content: cleaned };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);
    Haptics.selectionAsync();

    try {
      const token = await AsyncStorage.getItem("token");
      const res = await axios.post(`${BASE_URL}/chat`, 
        { conversation_id: conversationId, message: cleaned },
        { headers: { Authorization: token ? `Bearer ${token}` : "" } }
      );

      const reply = res.data.reply || res.data?.data?.reply || "";
      if (reply) await typeWriterEffect(reply);
    } catch (err) {
      setIsTyping(false);
    }
  };

  /* ================= UI ================= */

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* HEADER */}
      <BlurView intensity={20} tint="dark" style={[styles.header, { paddingTop: insets.top }]}>
        <Pressable onPress={() => router.back()} style={styles.navAction}>
          <ArrowLeft size={22} color="#FFF" />
        </Pressable>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.titleText}>FORGE</Text>
          <View style={styles.statusRow}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>ENCRYPTED SESSION</Text>
          </View>
        </View>
        <View style={{ width: 44 }} />
      </BlurView>

      {loading ? (
        <View style={styles.loader}>
          <ActivityIndicator color="#FFF" />
        </View>
      ) : (
        <ScrollView
          ref={scrollViewRef}
          onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 160 }}
          showsVerticalScrollIndicator={false}
        >
          {messages.map((msg) => (
            <Animated.View
              key={msg.id}
              entering={FadeInUp.duration(400)}
              style={[msg.role === "user" ? styles.userWrapper : styles.aiWrapper]}
            >
              <View style={[styles.bubble, msg.role === "user" ? styles.userBubble : styles.aiBubble]}>
                {msg.image && <Image source={{ uri: msg.image }} style={styles.chatImage} />}
                <Text style={[styles.messageText, msg.role === "user" && styles.userText]}>
                  {msg.content}
                </Text>
              </View>
            </Animated.View>
          ))}
        </ScrollView>
      )}

      {/* FOOTER INPUT */}
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardContainer}
      >
        <BlurView intensity={60} tint="dark" style={[styles.inputContainer, { paddingBottom: insets.bottom + 15 }]}>
          <View style={styles.inputBar}>
            <TextInput
              style={styles.input}
              placeholder="Refine the build..."
              placeholderTextColor="#444"
              value={input}
              onChangeText={setInput}
              multiline
            />

            {isTyping ? (
              <Pressable onPress={handleStop} style={styles.stopAction}>
                <Square size={16} color="#FFF" fill="#FFF" />
              </Pressable>
            ) : (
              <Pressable onPress={handleSend} disabled={!input.trim()}>
                <LinearGradient colors={["#FFF", "#CCC"]} style={styles.sendButton}>
                  <Send size={18} color="#000" />
                </LinearGradient>
              </Pressable>
            )}
          </View>
        </BlurView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    height: 100,
    borderBottomWidth: 1,
    borderColor: "#111",
  },
  navAction: { width: 44, height: 44, justifyContent: "center", alignItems: "center" },
  headerTitleContainer: { alignItems: "center" },
  titleText: { color: "#FFF", fontWeight: "900", letterSpacing: 4, fontSize: 12 },
  statusRow: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 4 },
  statusDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: "#22C55E" },
  statusText: { color: "#22C55E", fontSize: 8, fontWeight: "800", letterSpacing: 1 },
  
  loader: { flex: 1, justifyContent: "center", alignItems: "center" },
  
  userWrapper: { alignSelf: "flex-end", marginBottom: 24, maxWidth: "85%" },
  aiWrapper: { alignSelf: "flex-start", marginBottom: 24, maxWidth: "92%" },
  bubble: { padding: 18, borderRadius: 26 },
  userBubble: { backgroundColor: "#FFF" },
  aiBubble: { backgroundColor: "#0A0A0A", borderWidth: 1, borderColor: "#151515" },
  
  messageText: { color: "#CCC", fontSize: 16, lineHeight: 24, fontWeight: "500" },
  userText: { color: "#000", fontWeight: "600" },
  chatImage: { width: width * 0.7, height: 250, borderRadius: 20, marginBottom: 12 },
  
  keyboardContainer: { position: "absolute", bottom: 0, width: "100%" },
  inputContainer: { paddingHorizontal: 20, paddingTop: 20 },
  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 30,
    padding: 6,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  input: { flex: 1, color: "#FFF", fontSize: 16, paddingHorizontal: 15, maxHeight: 120 },
  sendButton: { width: 48, height: 48, borderRadius: 24, justifyContent: "center", alignItems: "center" },
  stopAction: { width: 48, height: 48, borderRadius: 24, backgroundColor: "#EF4444", justifyContent: "center", alignItems: "center" },
});
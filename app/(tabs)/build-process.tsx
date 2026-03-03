import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ArrowLeft, Square, ArrowUp, Sparkles } from "lucide-react-native";
import React, { useRef, useState, useEffect } from "react";
import {
  KeyboardAvoidingView, Platform, Pressable, ScrollView,
  StatusBar, StyleSheet, Text, TextInput, View,
  Image, ActivityIndicator, Dimensions,
} from "react-native";
import Animated, {
  FadeInUp, FadeIn,
  useSharedValue, useAnimatedStyle,
  withRepeat, withTiming, withSequence,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

const { width } = Dimensions.get("window");
const BASE_URL = "http://api.perkart.in/api/ai";

// ─── Animated typing dots ─────────────────────────────────────────────────────
function TypingDots() {
  const dot1 = useSharedValue(0.3);
  const dot2 = useSharedValue(0.3);
  const dot3 = useSharedValue(0.3);

  useEffect(() => {
    const pulse = (sv: typeof dot1, delay: number) => {
      setTimeout(() => {
        sv.value = withRepeat(
          withSequence(withTiming(1, { duration: 380 }), withTiming(0.3, { duration: 380 })),
          -1, false
        );
      }, delay);
    };
    pulse(dot1, 0); pulse(dot2, 150); pulse(dot3, 300);
  }, []);

  const s1 = useAnimatedStyle(() => ({ opacity: dot1.value }));
  const s2 = useAnimatedStyle(() => ({ opacity: dot2.value }));
  const s3 = useAnimatedStyle(() => ({ opacity: dot3.value }));
  const dotStyle = { width: 6, height: 6, borderRadius: 3, backgroundColor: "rgba(255,255,255,0.55)" as const };

  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 18, paddingVertical: 18 }}>
      <Animated.View style={[dotStyle, s1]} />
      <Animated.View style={[dotStyle, s2]} />
      <Animated.View style={[dotStyle, s3]} />
    </View>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function BuildProcess() {
  const router = useRouter();
  const { conversation_id } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef<ScrollView>(null);
  const isAborted = useRef(false);

  const [messages, setMessages] = useState<any[]>([]);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [loading, setLoading] = useState(true);
  const [inputFocused, setInputFocused] = useState(false);

  const sanitizeText = (text: string) => {
    if (!text) return "";
    return text
      .replace(/<[^>]*>?/gm, "")
      .replace(/[\u0000-\u001F\u007F]/g, "")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  };

  useEffect(() => {
    const id = Number(conversation_id);
    if (id) setConversationId(id);
    const load = async () => {
      try {
        if (!id || isNaN(id)) { setLoading(false); return; }
        const token = await AsyncStorage.getItem("token");
        const res = await axios.get(`${BASE_URL}/messages/${id}`, {
          headers: { Authorization: token ? `Bearer ${token}` : "" },
        });
        const fetched = res.data?.data?.messages || [];
        setMessages(fetched.map((msg: any, i: number) => ({
          id: Date.now() + i,
          role: msg.role === "assistant" ? "ai" : "user",
          content: sanitizeText(msg.content),
        })));
      } catch { /* silent */ }
      finally { setLoading(false); }
    };
    load();
  }, [conversation_id]);

  const typeWriterEffect = async (fullText: string) => {
    const cleaned = sanitizeText(fullText);
    const messageId = Date.now();
    isAborted.current = false;
    setMessages(prev => [...prev, { id: messageId, role: "ai", content: "" }]);
    let current = "";
    const words = cleaned.split(" ");
    for (let i = 0; i < words.length; i++) {
      if (isAborted.current) break;
      current += (i === 0 ? "" : " ") + words[i];
      setMessages(prev => prev.map(m => m.id === messageId ? { ...m, content: current } : m));
      await new Promise(r => setTimeout(r, 36));
      scrollViewRef.current?.scrollToEnd({ animated: false });
    }
    setIsTyping(false);
  };

  const handleStop = () => {
    isAborted.current = true;
    setIsTyping(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const handleSend = async () => {
    if (!input.trim() || conversationId === null || isTyping) return;
    const cleaned = sanitizeText(input);
    setMessages(prev => [...prev, { id: Date.now(), role: "user", content: cleaned }]);
    setInput(""); setIsTyping(true);
    Haptics.selectionAsync();
    try {
      const token = await AsyncStorage.getItem("token");
      const res = await axios.post(`${BASE_URL}/chat`,
        { conversation_id: conversationId, message: cleaned },
        { headers: { Authorization: token ? `Bearer ${token}` : "" } }
      );
      const reply = res.data.reply || res.data?.data?.reply || "";
      if (reply) await typeWriterEffect(reply);
    } catch { setIsTyping(false); }
  };

  const canSend = input.trim().length > 0 && !isTyping;

  return (
    <View style={s.container}>
      <StatusBar barStyle="light-content" />
      <View style={s.ambientGlow} pointerEvents="none" />

      {/* HEADER */}
      <BlurView intensity={30} tint="dark" style={[s.header, { paddingTop: insets.top }]}>
        <Pressable onPress={() => router.back()} style={s.backBtn} hitSlop={10}>
          <ArrowLeft size={20} color="rgba(255,255,255,0.75)" strokeWidth={2} />
        </Pressable>
        <View style={s.headerCenter}>
          <View style={s.headerIconWrap}>
            <Sparkles size={13} color="#FFF" strokeWidth={1.8} />
          </View>
          <View>
            <Text style={s.headerTitle}>Forge</Text>
            <View style={s.statusRow}>
              <View style={s.statusDot} />
              <Text style={s.statusText}>Active Session</Text>
            </View>
          </View>
        </View>
        <View style={{ width: 40 }} />
      </BlurView>

      {/* MESSAGES */}
      {loading ? (
        <View style={s.loadingState}>
          <ActivityIndicator color="rgba(255,255,255,0.35)" size="small" />
          <Text style={s.loadingText}>Loading session…</Text>
        </View>
      ) : (
        <ScrollView
          ref={scrollViewRef}
          onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 24, paddingBottom: 180 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {messages.length === 0 && (
            <Animated.View entering={FadeIn.duration(600)} style={s.emptyState}>
              <View style={s.emptyIconWrap}>
                <Sparkles size={22} color="rgba(255,255,255,0.3)" strokeWidth={1.5} />
              </View>
              <Text style={s.emptyTitle}>Ready to forge</Text>
              <Text style={s.emptyText}>Ask about patents, risks, improvements, or directions.</Text>
            </Animated.View>
          )}

          {messages.map((msg, i) => (
            <Animated.View
              key={msg.id}
              entering={FadeInUp.delay(i < 6 ? i * 35 : 0).duration(350)}
              style={msg.role === "user" ? s.userRow : s.aiRow}
            >
              {msg.role === "ai" && (
                <View style={s.aiAvatar}><View style={s.aiAvatarDot} /></View>
              )}
              <View style={[s.bubble, msg.role === "user" ? s.userBubble : s.aiBubble]}>
                {msg.image && <Image source={{ uri: msg.image }} style={s.chatImage} />}
                <Text style={[s.messageText, msg.role === "user" ? s.userText : s.aiText]}>
                  {msg.content}
                </Text>
              </View>
            </Animated.View>
          ))}

          {isTyping && messages[messages.length - 1]?.role !== "ai" && (
            <Animated.View entering={FadeInUp.duration(300)} style={s.aiRow}>
              <View style={s.aiAvatar}><View style={s.aiAvatarDot} /></View>
              <View style={[s.bubble, s.aiBubble, { padding: 0 }]}><TypingDots /></View>
            </Animated.View>
          )}
        </ScrollView>
      )}

      {/* INPUT */}
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={s.inputWrapper}>
        <BlurView intensity={50} tint="dark"
          style={[s.inputContainer, { paddingBottom: insets.bottom + 16 }, inputFocused && s.inputContainerFocused]}>
          <View style={s.inputBar}>
            <TextInput
              style={s.textInput}
              placeholder="Refine your idea…"
              placeholderTextColor="rgba(255,255,255,0.2)"
              value={input}
              onChangeText={setInput}
              multiline
              onFocus={() => setInputFocused(true)}
              onBlur={() => setInputFocused(false)}
            />
            {isTyping ? (
              <Pressable onPress={handleStop} style={s.stopBtn}>
                <Square size={13} color="#FFF" fill="#FFF" strokeWidth={0} />
              </Pressable>
            ) : (
              <Pressable onPress={handleSend} disabled={!canSend}
                style={[s.sendBtn, canSend && s.sendBtnActive]}>
                <ArrowUp size={18} color={canSend ? "#080808" : "rgba(255,255,255,0.2)"} strokeWidth={2.5} />
              </Pressable>
            )}
          </View>
          <Text style={s.inputHint}>Perkart Forge · Encrypted session</Text>
        </BlurView>
      </KeyboardAvoidingView>
    </View>
  );
}

const s = StyleSheet.create({
  container:              { flex: 1, backgroundColor: "#080808" },
  ambientGlow:            { position: "absolute", top: -80, alignSelf: "center", width: width * 1.2, height: width * 0.9, borderRadius: width * 0.6, backgroundColor: "rgba(251,191,36,0.016)" },
  header:                 { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.06)" },
  backBtn:                { width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", backgroundColor: "rgba(255,255,255,0.04)", alignItems: "center", justifyContent: "center" },
  headerCenter:           { flexDirection: "row", alignItems: "center", gap: 10 },
  headerIconWrap:         { width: 32, height: 32, borderRadius: 10, backgroundColor: "rgba(255,255,255,0.08)", borderWidth: 1, borderColor: "rgba(255,255,255,0.1)", alignItems: "center", justifyContent: "center" },
  headerTitle:            { color: "#FFFFFF", fontSize: 15, fontWeight: "700", letterSpacing: -0.2 },
  statusRow:              { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 2 },
  statusDot:              { width: 5, height: 5, borderRadius: 2.5, backgroundColor: "#34D399" },
  statusText:             { color: "rgba(52,211,153,0.75)", fontSize: 10, fontWeight: "600", letterSpacing: 0.3 },
  loadingState:           { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  loadingText:            { color: "rgba(255,255,255,0.22)", fontSize: 13, fontWeight: "500" },
  emptyState:             { alignItems: "center", paddingTop: 70, paddingHorizontal: 40, gap: 10 },
  emptyIconWrap:          { width: 56, height: 56, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.04)", borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", alignItems: "center", justifyContent: "center", marginBottom: 6 },
  emptyTitle:             { color: "rgba(255,255,255,0.45)", fontSize: 17, fontWeight: "700", letterSpacing: -0.2 },
  emptyText:              { color: "rgba(255,255,255,0.22)", fontSize: 14, textAlign: "center", lineHeight: 21 },
  userRow:                { alignSelf: "flex-end", marginBottom: 18, maxWidth: "82%" },
  aiRow:                  { alignSelf: "flex-start", marginBottom: 18, maxWidth: "90%", flexDirection: "row", alignItems: "flex-end", gap: 9 },
  aiAvatar:               { width: 22, height: 22, borderRadius: 11, backgroundColor: "rgba(255,255,255,0.05)", borderWidth: 1, borderColor: "rgba(255,255,255,0.09)", alignItems: "center", justifyContent: "center", marginBottom: 2 },
  aiAvatarDot:            { width: 6, height: 6, borderRadius: 3, backgroundColor: "rgba(255,255,255,0.45)" },
  bubble:                 { borderRadius: 20, padding: 14, paddingHorizontal: 16 },
  userBubble:             { backgroundColor: "#FFFFFF", borderBottomRightRadius: 5 },
  aiBubble:               { backgroundColor: "rgba(255,255,255,0.05)", borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", borderBottomLeftRadius: 5 },
  messageText:            { fontSize: 15, lineHeight: 23, letterSpacing: 0.1 },
  userText:               { color: "#080808", fontWeight: "500" },
  aiText:                 { color: "rgba(255,255,255,0.82)", fontWeight: "400" },
  chatImage:              { width: width * 0.62, height: 210, borderRadius: 13, marginBottom: 10 },
  inputWrapper:           { position: "absolute", bottom: 0, width: "100%" },
  inputContainer:         { paddingHorizontal: 16, paddingTop: 14, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.06)", gap: 10 },
  inputContainerFocused:  { borderTopColor: "rgba(255,255,255,0.1)" },
  inputBar:               { flexDirection: "row", alignItems: "center", backgroundColor: "rgba(255,255,255,0.06)", borderRadius: 24, paddingVertical: 6, paddingHorizontal: 6, borderWidth: 1, borderColor: "rgba(255,255,255,0.09)", gap: 4 },
  textInput:              { flex: 1, color: "#FFFFFF", fontSize: 15, fontWeight: "400", paddingHorizontal: 12, maxHeight: 110, letterSpacing: 0.1, lineHeight: 22 },
  sendBtn:                { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.07)", borderWidth: 1, borderColor: "rgba(255,255,255,0.08)" },
  sendBtnActive:          { backgroundColor: "#FFFFFF", borderColor: "transparent" },
  stopBtn:                { width: 44, height: 44, borderRadius: 22, backgroundColor: "#EF4444", alignItems: "center", justifyContent: "center" },
  inputHint:              { fontSize: 11, color: "rgba(255,255,255,0.13)", textAlign: "center", letterSpacing: 0.3, paddingBottom: 2 },
});
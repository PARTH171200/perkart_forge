import { BlurView } from "expo-blur";
import React, { useState, useRef, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  StatusBar,
  Dimensions,
} from "react-native";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, Send, Bot, User, AlertTriangle } from "lucide-react-native";
import axios, { AxiosError } from "axios";

const { width } = Dimensions.get("window");

// ─── Config ────────────────────────────────────────────────────────────────────
const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://api.perkart.in/api/ai";

// ─── Types ─────────────────────────────────────────────────────────────────────
type MessageRole = "user" | "assistant";

interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
}

interface ChatResponse {
  success: boolean;
  reply: string;
  error?: string;
}

// ─── API helper ────────────────────────────────────────────────────────────────
const sendMessage = async (
  conversation_id: string,
  message: string
): Promise<ChatResponse> => {
  const token = await AsyncStorage.getItem("token");

  const response = await axios.post<ChatResponse>(
    `${BASE_URL}/chat`,
    { conversation_id: Number(conversation_id), message },
    {
      timeout: 60000,
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return response.data;
};

// ─── Bubble ────────────────────────────────────────────────────────────────────
interface BubbleProps {
  message: Message;
  accentColor: string;
}

const Bubble: React.FC<BubbleProps> = ({ message, accentColor }) => {
  const isUser = message.role === "user";
  return (
    <Animated.View
      entering={FadeInDown.duration(250)}
      style={[styles.bubbleRow, isUser ? styles.bubbleRowUser : styles.bubbleRowBot]}
    >
      {!isUser && (
        <View style={[styles.avatar, { backgroundColor: `${accentColor}22`, borderColor: `${accentColor}33` }]}>
          <Bot size={14} color={accentColor} />
        </View>
      )}
      <View
        style={[
          styles.bubble,
          isUser
            ? [styles.bubbleUser, { backgroundColor: accentColor }]
            : styles.bubbleBot,
        ]}
      >
        <Text style={[styles.bubbleText, isUser ? styles.bubbleTextUser : styles.bubbleTextBot]}>
          {message.content}
        </Text>
        <Text style={[styles.bubbleTime, isUser ? styles.bubbleTimeUser : styles.bubbleTimeBot]}>
          {message.timestamp.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
        </Text>
      </View>
      {isUser && (
        <View style={[styles.avatar, { backgroundColor: "#1A1A1A", borderColor: "#2A2A2A" }]}>
          <User size={14} color="#666" />
        </View>
      )}
    </Animated.View>
  );
};

// ─── Typing indicator ──────────────────────────────────────────────────────────
const TypingIndicator: React.FC<{ accentColor: string }> = ({ accentColor }) => (
  <Animated.View entering={FadeInDown} style={[styles.bubbleRow, styles.bubbleRowBot]}>
    <View style={[styles.avatar, { backgroundColor: `${accentColor}22`, borderColor: `${accentColor}33` }]}>
      <Bot size={14} color={accentColor} />
    </View>
    <View style={styles.typingBubble}>
      {[0, 1, 2].map(i => (
        <View key={i} style={[styles.typingDot, { backgroundColor: accentColor, opacity: 0.4 + i * 0.2 }]} />
      ))}
    </View>
  </Animated.View>
);

// ─── Main Screen ───────────────────────────────────────────────────────────────
export default function NewsChat(): React.ReactElement {
  const router = useRouter();
  const { conversation_id, title, summary, news_id, accent_color } = useLocalSearchParams<{
    conversation_id: string;
    title: string;
    summary?: string;
    news_id: string;
    accent_color: string;
  }>();

  const accentColor = accent_color ?? "#10B981";

  const welcomeContent = summary
    ? summary
    : `I've loaded this article for you. Ask me anything about it — key insights, risks, what went wrong, or how it applies to your work.`;

  const [messages, setMessages]   = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: welcomeContent,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput]         = useState<string>("");
  const [sending, setSending]     = useState<boolean>(false);
  const [error, setError]         = useState<string | null>(null);

  const listRef = useRef<FlatList<Message>>(null);

  const scrollToBottom = useCallback(() => {
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
  }, []);

  const handleSend = async (): Promise<void> => {
    const trimmed = input.trim();
    if (!trimmed || sending) return;

    const userMsg: Message = {
      id: `u_${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setSending(true);
    setError(null);
    scrollToBottom();

    try {
      const data = await sendMessage(conversation_id, trimmed);

      if (data.success) {
        const botMsg: Message = {
          id: `b_${Date.now()}`,
          role: "assistant",
          content: data.reply,
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, botMsg]);
      } else {
        setError(data.error ?? "No response received.");
      }
    } catch (err: unknown) {
      const axiosErr = err as AxiosError<{ error?: string }>;
      setError(axiosErr.response?.data?.error ?? axiosErr.message ?? "Failed to send.");
    } finally {
      setSending(false);
      scrollToBottom();
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <ArrowLeft size={20} color="#FFF" />
          </Pressable>

          <View style={styles.headerCenter}>
            <View style={[styles.headerDot, { backgroundColor: accentColor }]} />
            <Text style={styles.headerTitle} numberOfLines={1}>{title ?? "Article"}</Text>
          </View>

          <View style={[styles.headerBadge, { backgroundColor: `${accentColor}22` }]}>
            <Bot size={14} color={accentColor} />
            <Text style={[styles.headerBadgeText, { color: accentColor }]}>AI</Text>
          </View>
        </View>

        <View style={[styles.headerDivider, { backgroundColor: `${accentColor}22` }]} />

        {/* Messages */}
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          keyboardVerticalOffset={0}
        >
          <FlatList
            ref={listRef}
            data={messages}
            keyExtractor={m => m.id}
            renderItem={({ item }) => <Bubble message={item} accentColor={accentColor} />}
            contentContainerStyle={styles.messageList}
            onContentSizeChange={scrollToBottom}
            showsVerticalScrollIndicator={false}
            ListFooterComponent={
              <>
                {sending && <TypingIndicator accentColor={accentColor} />}
                {error !== null && (
                  <Animated.View entering={FadeInDown} style={styles.errorRow}>
                    <AlertTriangle size={14} color="#F59E0B" />
                    <Text style={styles.errorText}>{error}</Text>
                    <Pressable onPress={() => setError(null)}>
                      <Text style={styles.errorDismiss}>✕</Text>
                    </Pressable>
                  </Animated.View>
                )}
              </>
            }
          />

          {/* Input bar */}
          <BlurView intensity={30} tint="dark" style={styles.inputWrapper}>
            <View style={styles.inputBar}>
              <TextInput
                style={styles.input}
                value={input}
                onChangeText={setInput}
                placeholder="Ask about this article…"
                placeholderTextColor="#444"
                multiline
                maxLength={500}
                onSubmitEditing={handleSend}
                blurOnSubmit={false}
                returnKeyType="send"
              />
              <Pressable
                style={[
                  styles.sendBtn,
                  {
                    backgroundColor: input.trim().length > 0 ? accentColor : "#1A1A1A",
                  },
                ]}
                onPress={handleSend}
                disabled={sending || input.trim().length === 0}
              >
                {sending ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : (
                  <Send size={16} color={input.trim().length > 0 ? "#000" : "#444"} />
                )}
              </Pressable>
            </View>
          </BlurView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container:        { flex: 1, backgroundColor: "#000" },

  header:           { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12, gap: 12 },
  backBtn:          { width: 38, height: 38, borderRadius: 12, backgroundColor: "#0F0F0F", borderWidth: 1, borderColor: "#1A1A1A", alignItems: "center", justifyContent: "center" },
  headerCenter:     { flex: 1, flexDirection: "row", alignItems: "center", gap: 8 },
  headerDot:        { width: 8, height: 8, borderRadius: 4 },
  headerTitle:      { color: "#FFF", fontSize: 15, fontWeight: "700", flex: 1 },
  headerBadge:      { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20 },
  headerBadgeText:  { fontSize: 11, fontWeight: "800", letterSpacing: 0.5 },
  headerDivider:    { height: 1, marginHorizontal: 16, borderRadius: 1 },

  messageList:      { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 12 },

  bubbleRow:        { flexDirection: "row", alignItems: "flex-end", gap: 8, marginBottom: 14 },
  bubbleRowUser:    { justifyContent: "flex-end" },
  bubbleRowBot:     { justifyContent: "flex-start" },

  avatar:           { width: 30, height: 30, borderRadius: 10, alignItems: "center", justifyContent: "center", borderWidth: 1 },

  bubble:           { maxWidth: width * 0.72, borderRadius: 20, padding: 14 },
  bubbleUser:       { borderBottomRightRadius: 6 },
  bubbleBot:        { backgroundColor: "#0D0D0D", borderWidth: 1, borderColor: "#1A1A1A", borderBottomLeftRadius: 6 },

  bubbleText:       { fontSize: 14, lineHeight: 21 },
  bubbleTextUser:   { color: "#000", fontWeight: "600" },
  bubbleTextBot:    { color: "#DDD" },

  bubbleTime:       { fontSize: 10, marginTop: 6 },
  bubbleTimeUser:   { color: "rgba(0,0,0,0.45)", textAlign: "right" },
  bubbleTimeBot:    { color: "#333" },

  typingBubble:     { flexDirection: "row", gap: 5, backgroundColor: "#0D0D0D", borderWidth: 1, borderColor: "#1A1A1A", borderRadius: 20, borderBottomLeftRadius: 6, paddingHorizontal: 16, paddingVertical: 14, alignItems: "center" },
  typingDot:        { width: 7, height: 7, borderRadius: 4 },

  errorRow:         { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "#0F0A00", borderRadius: 12, padding: 12, marginTop: 4, borderWidth: 1, borderColor: "#2A1A00" },
  errorText:        { color: "#F59E0B", fontSize: 12, flex: 1 },
  errorDismiss:     { color: "#F59E0B", fontSize: 14, paddingHorizontal: 4 },

  inputWrapper:     { borderTopWidth: 1, borderTopColor: "#111", paddingBottom: Platform.OS === "ios" ? 24 : 12, paddingTop: 12, paddingHorizontal: 16 },
  inputBar:         { flexDirection: "row", alignItems: "flex-end", gap: 10, backgroundColor: "#0A0A0A", borderRadius: 22, borderWidth: 1, borderColor: "#1A1A1A", paddingHorizontal: 16, paddingVertical: 8 },
  input:            { flex: 1, color: "#FFF", fontSize: 15, maxHeight: 100, paddingTop: 6, paddingBottom: 6 },
  sendBtn:          { width: 38, height: 38, borderRadius: 14, alignItems: "center", justifyContent: "center" },
});
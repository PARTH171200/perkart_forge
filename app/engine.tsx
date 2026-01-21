import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Database,
  FileText,
  Sparkles,
  Terminal,
  Wifi,
  Zap
} from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import Animated, {
  Easing,
  FadeInDown,
  FadeInUp,
  ZoomIn,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Defs, Path, Pattern, Rect } from "react-native-svg";

const BACKEND_URL = "http://10.125.46.234:8000";
const { width } = Dimensions.get("window");

/* ---------------- BACKGROUND ---------------- */

const GridBackground = () => (
  <View style={StyleSheet.absoluteFill}>
    <LinearGradient colors={["#000", "#0a0a0a", "#101015"]} style={StyleSheet.absoluteFill} />
    <Svg height="100%" width="100%" style={{ opacity: 0.1 }}>
      <Defs>
        <Pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <Path d="M 20 0 L 0 0 0 20" stroke="#eab308" strokeWidth="0.5" />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#grid)" />
    </Svg>
  </View>
);

/* ---------------- MAIN ---------------- */

export default function EngineScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const { imageUrl, context } = useLocalSearchParams<{
    imageUrl: string;
    context?: string;
  }>();

  const [prompt, setPrompt] = useState(context || "");
  const [uploadComplete, setUploadComplete] = useState(true);
  const [loading, setLoading] = useState(false);

  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(100, { duration: 1500, easing: Easing.out(Easing.exp) });
  }, []);

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progress.value}%`
  }));

  /* ---------------- API CALL ---------------- */

  const handleAnalyze = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      setLoading(true);

      const formData = new FormData();
      formData.append("image_url", imageUrl as string);
      formData.append("context", prompt);

      const res = await fetch(`${BACKEND_URL}/ai/image-analysis`, {
        method: "POST",
        body: formData
      });

      const data = await res.json();

      router.push({
        pathname: "/chatanalysis",
        params: {
          result: JSON.stringify(data),
          imageUrl
        }
      });
    } catch (err) {
      console.error("AI ANALYSIS ERROR:", err);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <GridBackground />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <View style={[styles.content, { paddingTop: insets.top + 20 }]}>
          
          {/* HEADER */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Cpu size={16} color="#eab308" />
              <Text style={styles.headerTitle}>NEURAL ENGINE v2.4</Text>
            </View>

            <View style={[styles.statusBadge, { borderColor: "#22c55e" }]}>
              <Wifi size={12} color="#22c55e" />
              <Text style={[styles.statusText, { color: "#22c55e" }]}>READY</Text>
            </View>
          </View>

          {/* REACTOR */}
          <View style={styles.reactorContainer}>
            <Animated.View entering={ZoomIn.springify()} style={styles.coreWrapper}>
              <Image source={{ uri: imageUrl }} style={styles.coreImage} />

              {loading && (
                <View style={styles.loadingOverlay}>
                  <ActivityIndicator size="large" color="#eab308" />
                </View>
              )}

              {!loading && (
                <Animated.View entering={ZoomIn} style={styles.checkBadge}>
                  <CheckCircle2 size={16} color="#000" />
                </Animated.View>
              )}
            </Animated.View>
          </View>

          {/* LOGS */}
          <View style={styles.logContainer}>
            <Animated.View entering={FadeInDown.springify()}>
            <View style={styles.logRow}>
                <Terminal size={12} color="#52525b" />
                <Text style={styles.logText}>Image ready for inference</Text>
            </View>
            </Animated.View>
          </View>

          {/* PROGRESS */}
          <View style={styles.progressContainer}>
            <View style={styles.track}>
              <Animated.View style={[styles.fill, progressStyle]} />
            </View>
          </View>

          {/* CONTEXT */}
          <Animated.View entering={FadeInUp.delay(300)} style={styles.inputWrapper}>
            <BlurView intensity={20} tint="dark" style={styles.blurInput}>
              <View style={styles.inputHeader}>
                <Sparkles size={14} color="#eab308" />
                <Text style={styles.inputLabel}>ADD CONTEXT</Text>
              </View>

              <TextInput
                value={prompt}
                onChangeText={setPrompt}
                placeholder="Optional context for analysis"
                placeholderTextColor="#52525b"
                multiline
                style={styles.textInput}
              />
            </BlurView>
          </Animated.View>

          {/* ACTION */}
          <Animated.View entering={FadeInUp.delay(600)}>
            <Pressable
              onPress={handleAnalyze}
              disabled={loading}
              style={[
                styles.actionBtn,
                loading && styles.btnDisabled
              ]}
            >
              <Zap size={20} color={loading ? "#52525b" : "#000"} />
              <Text style={[styles.btnText, loading && { color: "#52525b" }]}>
                {loading ? "ANALYZING..." : "INITIALIZE ANALYSIS"}
              </Text>
              {!loading && <ArrowRight size={20} color="#000" />}
            </Pressable>
          </Animated.View>

        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

/* ---------------- STYLES (UNCHANGED) ---------------- */


// --- STYLES ---

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  content: { flex: 1, paddingHorizontal: 24, paddingBottom: 40 },
  
  // Header
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerTitle: { color: '#71717a', fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 100, borderWidth: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  statusText: { fontSize: 10, fontWeight: '800' },

  // Reactor
  reactorContainer: { alignItems: 'center', justifyContent: 'center', height: 320, position: 'relative' },
  ring: { position: 'absolute', borderRadius: 999, borderWidth: 1, borderStyle: 'dashed' },
  coreWrapper: { width: 140, height: 140, borderRadius: 30, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', position: 'relative' },
  coreImage: { width: '100%', height: '100%', opacity: 0.8 },
  loadingOverlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.4)' },
  checkBadge: { position: 'absolute', bottom: 8, right: 8, backgroundColor: '#22c55e', padding: 4, borderRadius: 20 },

  // Logs
  logContainer: { marginBottom: 20, paddingLeft: 10, borderLeftWidth: 2, borderLeftColor: 'rgba(255,255,255,0.1)' },
  logRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 },
  logText: { color: '#a1a1aa', fontSize: 12, fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' },

  // Progress
  progressContainer: { marginBottom: 30 },
  progressLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressLabel: { color: '#52525b', fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  progressValue: { color: '#eab308', fontSize: 10, fontWeight: '700', fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' },
  track: { height: 4, backgroundColor: '#27272a', borderRadius: 2, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: '#eab308' },

  // Input
  inputWrapper: { marginBottom: 20, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  blurInput: { padding: 16, backgroundColor: 'rgba(255,255,255,0.03)' },
  inputHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  inputLabel: { color: '#d4d4d8', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  textInput: { color: '#FFF', fontSize: 16, minHeight: 60, textAlignVertical: 'top' },
  inputFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)' },
  footerIcons: { flexDirection: 'row', gap: 12 },
  modelText: { color: '#52525b', fontSize: 10, fontWeight: '700' },

  // Button
  actionBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: '#eab308', paddingVertical: 16, borderRadius: 16, shadowColor: '#eab308', shadowOpacity: 0.2, shadowRadius: 10 },
  btnDisabled: { backgroundColor: '#27272a', shadowOpacity: 0 },
  btnPressed: { opacity: 0.9, transform: [{scale: 0.98}] },
  btnText: { color: '#000', fontSize: 14, fontWeight: '800', letterSpacing: 0.5 },
});
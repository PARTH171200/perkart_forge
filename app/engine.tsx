import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from 'expo-router';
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
import React, { useEffect, useState } from 'react';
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
} from 'react-native';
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

const { width } = Dimensions.get('window');

// --- 1. VISUAL ASSETS ---

const GridBackground = () => (
  <View style={StyleSheet.absoluteFill}>
    <LinearGradient colors={['#000000', '#0a0a0a', '#101015']} style={StyleSheet.absoluteFill} />
    <Svg height="100%" width="100%" style={{ opacity: 0.1 }}>
      <Defs>
        <Pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <Path d="M 20 0 L 0 0 0 20" fill="none" stroke="#eab308" strokeWidth="0.5" />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#grid)" />
    </Svg>
  </View>
);

// Rotating Reactor Rings
const ReactorRing = ({ size, duration, reverse, color }: any) => {
    const rotation = useSharedValue(0);
    
    useEffect(() => {
        rotation.value = withRepeat(
            withTiming(reverse ? -360 : 360, { duration: duration, easing: Easing.linear }),
            -1,
            false
        );
    }, []);

    const style = useAnimatedStyle(() => ({
        transform: [{ rotate: `${rotation.value}deg` }]
    }));

    return (
        <Animated.View style={[styles.ring, { width: size, height: size, borderColor: color }, style]} />
    );
};

// Log Item Component
const SystemLog = ({ text, delay }: { text: string, delay: number }) => (
    <Animated.View entering={FadeInDown.delay(delay).springify()} style={styles.logRow}>
        <Terminal size={12} color="#52525b" />
        <Text style={styles.logText}>{text}</Text>
    </Animated.View>
);

// --- 2. MAIN SCREEN ---

export default function EngineScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [prompt, setPrompt] = useState('');
  const [uploadComplete, setUploadComplete] = useState(false);
  
  // Progress Logic
  const progress = useSharedValue(0);

  useEffect(() => {
    // Simulate Data Upload
    progress.value = withTiming(100, { duration: 3000, easing: Easing.out(Easing.exp) });
    
    setTimeout(() => {
        setUploadComplete(true);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }, 3100);
  }, []);

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progress.value}%`
  }));

  const handleAnalyze = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    router.push('/chatanalysis');
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <GridBackground />

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <View style={[styles.content, { paddingTop: insets.top + 20 }]}>
            
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <Cpu size={16} color="#eab308" />
                    <Text style={styles.headerTitle}>NEURAL ENGINE v2.4</Text>
                </View>
                <View style={[styles.statusBadge, { borderColor: uploadComplete ? '#22c55e' : '#eab308' }]}>
                    <Wifi size={12} color={uploadComplete ? "#22c55e" : "#eab308"} />
                    <Text style={[styles.statusText, { color: uploadComplete ? "#22c55e" : "#eab308" }]}>
                        {uploadComplete ? "CONNECTED" : "UPLOINKING"}
                    </Text>
                </View>
            </View>

            {/* Central Reactor */}
            <View style={styles.reactorContainer}>
                {/* Rings */}
                <ReactorRing size={280} duration={10000} color="rgba(255,255,255,0.05)" />
                <ReactorRing size={220} duration={8000} reverse color="rgba(255,255,255,0.1)" />
                <ReactorRing size={180} duration={5000} color="rgba(234, 179, 8, 0.2)" />

                {/* Core Image */}
                <Animated.View entering={ZoomIn.springify()} style={styles.coreWrapper}>
                    <Image 
                        source={{ uri: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?q=80&w=400' }} 
                        style={styles.coreImage}
                    />
                    <LinearGradient colors={['transparent', 'rgba(0,0,0,0.5)']} style={StyleSheet.absoluteFill} />
                    
                    {!uploadComplete && (
                        <View style={styles.loadingOverlay}>
                            <ActivityIndicator size="large" color="#eab308" />
                        </View>
                    )}
                    {uploadComplete && (
                        <Animated.View entering={ZoomIn} style={styles.checkBadge}>
                            <CheckCircle2 size={16} color="#000" />
                        </Animated.View>
                    )}
                </Animated.View>
            </View>

            {/* Terminal Logs */}
            <View style={styles.logContainer}>
                <SystemLog text="Initializing secure handshake..." delay={200} />
                <SystemLog text="Compressing visual data packets..." delay={800} />
                <SystemLog text="Establishing link with AI Core..." delay={1500} />
                {uploadComplete && <SystemLog text="Ready for analysis query." delay={0} />}
            </View>

            {/* Progress Bar */}
            <View style={styles.progressContainer}>
                <View style={styles.progressLabelRow}>
                    <Text style={styles.progressLabel}>DATA TRANSFER</Text>
                    <Text style={styles.progressValue}>{uploadComplete ? '100%' : 'UPLOADING...'}</Text>
                </View>
                <View style={styles.track}>
                    <Animated.View style={[styles.fill, progressStyle]} />
                </View>
            </View>

            {/* Context Input */}
            <Animated.View entering={FadeInUp.delay(500).springify()} style={styles.inputWrapper}>
                <BlurView intensity={20} tint="dark" style={styles.blurInput}>
                    <View style={styles.inputHeader}>
                        <Sparkles size={14} color="#eab308" />
                        <Text style={styles.inputLabel}>ADD CONTEXT</Text>
                    </View>
                    <TextInput
                        value={prompt}
                        onChangeText={setPrompt}
                        placeholder="e.g. 'Is this wiring safe for heavy rain?'"
                        placeholderTextColor="#52525b"
                        multiline
                        style={styles.textInput}
                    />
                    <View style={styles.inputFooter}>
                        <View style={styles.footerIcons}>
                            <FileText size={16} color="#71717a" />
                            <Database size={16} color="#71717a" />
                        </View>
                        <Text style={styles.modelText}>MODEL: ENG-V4</Text>
                    </View>
                </BlurView>
            </Animated.View>

            {/* Action Button */}
            <Animated.View entering={FadeInUp.delay(700).springify()}>
                <Pressable 
                    onPress={handleAnalyze}
                    disabled={!uploadComplete}
                    style={({pressed}) => [
                        styles.actionBtn,
                        !uploadComplete && styles.btnDisabled,
                        pressed && styles.btnPressed
                    ]}
                >
                    <Zap size={20} color={uploadComplete ? "#000" : "#52525b"} fill={uploadComplete ? "#000" : "transparent"} />
                    <Text style={[styles.btnText, !uploadComplete && {color: '#52525b'}]}>
                        {uploadComplete ? "INITIALIZE ANALYSIS" : "PROCESSING..."}
                    </Text>
                    {uploadComplete && <ArrowRight size={20} color="#000" />}
                </Pressable>
            </Animated.View>

        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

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
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    Dimensions,
    Image,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import Animated, {
    FadeInUp,
    Layout,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withTiming,
} from "react-native-reanimated";
// FIX: Imported SafeAreaView from here
import {
    ArrowLeft,
    Copy,
    Cpu,
    MoreHorizontal,
    Paperclip,
    Send,
    Sparkles,
    ThumbsDown,
    ThumbsUp,
} from "lucide-react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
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

// Animated "Thinking" Core
const NeuralCore = ({ isThinking }: { isThinking: boolean }) => {
    const scale = useSharedValue(1);
    const opacity = useSharedValue(0.5);

    useEffect(() => {
        if (isThinking) {
            scale.value = withRepeat(
                withSequence(withTiming(1.2, { duration: 500 }), withTiming(1, { duration: 500 })),
                -1, true
            );
            opacity.value = withRepeat(
                withSequence(withTiming(1, { duration: 500 }), withTiming(0.5, { duration: 500 })),
                -1, true
            );
        } else {
            scale.value = withTiming(1);
            opacity.value = withTiming(0.5);
        }
    }, [isThinking]);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
        opacity: opacity.value
    }));

    return (
        <View style={styles.coreContainer}>
            <Animated.View style={[styles.coreGlow, animatedStyle]} />
            <Cpu size={20} color={isThinking ? "#eab308" : "#71717a"} />
        </View>
    );
};

// --- 2. COMPONENTS ---

const MOCK_RESPONSE = `Analysis Complete.

**Detected Object:** Power Distribution Unit.

**Issues Found:**
1. **Broken Parts:** The ceramic insulators are cracked.
2. **Blocked Path:** Tree branches are too close to the wires (Safety Hazard).

**Recommended Fixes:**
* **Immediate:** Trim the vegetation in Sector 4.
* **Upgrade:** Switch to Polymer insulators for better durability.

I found 3 similar cases from Germany. Should I load the cost analysis?`;

const ChatBubble = ({ message, isLast }: any) => {
    const isAi = message.isAi;
    
    return (
        <Animated.View 
            entering={FadeInUp.springify()} 
            layout={Layout.springify()}
            style={[
                styles.bubbleWrapper, 
                isAi ? styles.bubbleLeft : styles.bubbleRight
            ]}
        >
            {isAi && (
                <View style={styles.avatarAi}>
                    <Sparkles size={14} color="#000" />
                </View>
            )}

            <View style={[
                styles.bubbleContainer, 
                isAi ? styles.containerAi : styles.containerUser
            ]}>
                {/* Image Attachment */}
                {message.image && (
                    <View style={styles.imageWrapper}>
                        <Image source={{ uri: message.image }} style={styles.msgImage} />
                        <View style={styles.imageOverlay}>
                            <Text style={styles.imageLabel}>IMG_SCAN_001.JPG</Text>
                        </View>
                    </View>
                )}

                {/* Text Content */}
                <Text style={[styles.msgText, isAi ? styles.textAi : styles.textUser]}>
                    {/* Simple parser for bold text */}
                    {message.text.split('**').map((part: string, index: number) => (
                        index % 2 === 1 ? <Text key={index} style={styles.boldText}>{part}</Text> : part
                    ))}
                    {isAi && isLast && <Text style={styles.cursor}> ▍</Text>}
                </Text>

                {/* AI Footer Actions */}
                {isAi && (
                    <View style={styles.aiFooter}>
                        <Pressable style={styles.actionIcon}><Copy size={12} color="#71717a" /></Pressable>
                        <Pressable style={styles.actionIcon}><ThumbsUp size={12} color="#71717a" /></Pressable>
                        <Pressable style={styles.actionIcon}><ThumbsDown size={12} color="#71717a" /></Pressable>
                    </View>
                )}
            </View>
        </Animated.View>
    );
};

// --- 3. MAIN SCREEN ---

export default function ChatAnalysisScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null);
  
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(true); // Start true to show demo
  const [messages, setMessages] = useState<any[]>([
    { 
        id: 1, 
        isAi: false, 
        text: "Scan this image. Is it safe?", 
        image: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?q=80&w=400' 
    }
  ]);
  const [streamedText, setStreamedText] = useState('');

  // Streaming Effect Simulation
  useEffect(() => {
    if (!isTyping) return;

    let i = 0;
    const interval = setInterval(() => {
        setStreamedText(MOCK_RESPONSE.slice(0, i));
        i++;
        if (i > MOCK_RESPONSE.length) {
            clearInterval(interval);
            setIsTyping(false);
            setMessages(prev => [...prev, { id: Date.now(), isAi: true, text: MOCK_RESPONSE }]);
            setStreamedText(''); 
        }
        scrollRef.current?.scrollToEnd({ animated: true });
    }, 20); // Typing speed

    return () => clearInterval(interval);
  }, [isTyping]);

  const handleSend = () => {
    if (!inputText.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    const newMsg = { id: Date.now(), isAi: false, text: inputText };
    setMessages(prev => [...prev, newMsg]);
    setInputText('');
    
    // Trigger AI response
    setTimeout(() => {
        setIsTyping(true);
    }, 800);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <GridBackground />

      <SafeAreaView style={{ flex: 1 }}>
        
        {/* --- Header --- */}
        <View style={styles.header}>
            <Pressable onPress={() => router.back()} style={styles.backBtn}>
                <ArrowLeft size={20} color="#FFF" />
            </Pressable>
            
            <View style={styles.headerCenter}>
                <NeuralCore isThinking={isTyping} />
                <View>
                    <Text style={styles.headerTitle}>AI Architect</Text>
                    <View style={styles.statusRow}>
                        <View style={[styles.statusDot, { backgroundColor: isTyping ? '#eab308' : '#22c55e' }]} />
                        <Text style={styles.statusText}>{isTyping ? 'PROCESSING...' : 'ONLINE'}</Text>
                    </View>
                </View>
            </View>

            <Pressable style={styles.menuBtn}>
                <MoreHorizontal size={20} color="#FFF" />
            </Pressable>
        </View>

        {/* --- Chat Stream --- */}
        <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : undefined} 
            style={{ flex: 1 }}
        >
            <ScrollView 
                ref={scrollRef}
                contentContainerStyle={styles.chatContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Render History */}
                {messages.map((msg) => (
                    <ChatBubble key={msg.id} message={msg} />
                ))}

                {/* Render Active Stream (Ghost Bubble) */}
                {isTyping && (
                    <ChatBubble 
                        message={{ isAi: true, text: streamedText }} 
                        isLast={true}
                    />
                )}
            </ScrollView>

            {/* --- Input Console --- */}
            <View style={styles.inputArea}>
                <BlurView intensity={50} tint="dark" style={StyleSheet.absoluteFill} />
                
                {/* Suggestions */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.suggestionScroll}>
                    {['Generate Report', 'Fix Issues', 'Cost Estimate'].map((chip, i) => (
                        <Pressable 
                            key={i} 
                            onPress={() => {
                                setInputText(chip);
                                Haptics.selectionAsync();
                            }}
                            style={styles.suggestionChip}
                        >
                            <Text style={styles.suggestionText}>{chip}</Text>
                        </Pressable>
                    ))}
                </ScrollView>

                {/* Input Field */}
                <View style={styles.inputRow}>
                    <Pressable style={styles.attachBtn}>
                        <Paperclip size={20} color="#a1a1aa" />
                    </Pressable>
                    
                    <View style={styles.textBox}>
                        <TextInput
                            value={inputText}
                            onChangeText={setInputText}
                            placeholder="Enter command..."
                            placeholderTextColor="#52525b"
                            style={styles.input}
                            multiline
                        />
                    </View>

                    <Pressable 
                        onPress={handleSend}
                        style={[styles.sendBtn, inputText.length > 0 && styles.sendActive]}
                    >
                        <Send size={18} color={inputText.length > 0 ? '#000' : '#52525b'} />
                    </Pressable>
                </View>
                
                <Text style={styles.disclaimer}>AI Output v2.4 // Verify before implementation.</Text>
            </View>
        </KeyboardAvoidingView>

      </SafeAreaView>
    </View>
  );
}

// --- STYLES ---

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  
  // Header
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)', backgroundColor: 'rgba(0,0,0,0.8)' },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.05)' },
  menuBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  
  headerCenter: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  coreContainer: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  coreGlow: { position: 'absolute', width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(234, 179, 8, 0.2)' },
  headerTitle: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { color: '#71717a', fontSize: 10, fontWeight: '700', letterSpacing: 1 },

  // Chat
  chatContent: { padding: 20, paddingBottom: 40 },
  bubbleWrapper: { marginBottom: 20, flexDirection: 'row', width: '100%' },
  bubbleLeft: { justifyContent: 'flex-start' },
  bubbleRight: { justifyContent: 'flex-end' },
  
  avatarAi: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#eab308', alignItems: 'center', justifyContent: 'center', marginRight: 10, marginTop: 4, shadowColor: '#eab308', shadowOpacity: 0.3, shadowRadius: 8 },
  
  bubbleContainer: { maxWidth: '85%', padding: 16, borderRadius: 20 },
  containerAi: { backgroundColor: '#18181b', borderWidth: 1, borderColor: '#27272a', borderTopLeftRadius: 4 },
  containerUser: { backgroundColor: '#eab308', borderBottomRightRadius: 4 },
  
  imageWrapper: { marginBottom: 12, borderRadius: 12, overflow: 'hidden', position: 'relative' },
  msgImage: { width: '100%', height: 180, resizeMode: 'cover' },
  imageOverlay: { position: 'absolute', bottom: 8, left: 8, backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  imageLabel: { color: '#FFF', fontSize: 10, fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' },

  msgText: { fontSize: 15, lineHeight: 24 },
  textAi: { color: '#d4d4d8' },
  textUser: { color: '#000', fontWeight: '500' },
  boldText: { fontWeight: '800', color: '#FFF' },
  cursor: { color: '#eab308', fontWeight: '900' },

  aiFooter: { flexDirection: 'row', gap: 16, marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)' },
  actionIcon: { padding: 4 },

  // Input Area
  inputArea: { borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)' },
  suggestionScroll: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 12 },
  suggestionChip: { backgroundColor: 'rgba(255,255,255,0.05)', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, marginRight: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  suggestionText: { color: '#a1a1aa', fontSize: 12, fontWeight: '600' },

  inputRow: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 16, paddingBottom: 12, gap: 10 },
  attachBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#18181b', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#27272a' },
  textBox: { flex: 1, minHeight: 44, backgroundColor: '#18181b', borderRadius: 22, justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 10, borderWidth: 1, borderColor: '#27272a' },
  input: { color: '#FFF', fontSize: 15, maxHeight: 100 },
  sendBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#27272a', alignItems: 'center', justifyContent: 'center' },
  sendActive: { backgroundColor: '#eab308' },
  
  disclaimer: { textAlign: 'center', color: '#52525b', fontSize: 10, marginBottom: 8 },
});
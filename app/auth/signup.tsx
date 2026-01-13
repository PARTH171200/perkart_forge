import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
  ArrowRight,
  Cpu,
  Key,
  Lock,
  Mail
} from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator // <--- Added for loading spinner
  ,
  Alert,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import Animated, {
  Easing,
  FadeIn,
  interpolate,
  Layout,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Svg, { Defs, Path, Pattern, Rect } from "react-native-svg";

const { width, height } = Dimensions.get("window");

// --- 0. CONFIGURATION ---
// If testing on Android Emulator, use 'http://10.0.2.2:8000'
// If testing on Physical Device, use your computer's LAN IP, e.g., 'http://192.168.1.5:8000'
const API_URL = Platform.OS === 'android' 
  ? 'http://10.0.2.2:8000/auth/signup' 
  : 'http://YOUR_LOCAL_IP_HERE:8000/auth/signup'; 

// --- 1. VISUAL ASSETS (Shared Identity) ---

const GridBackground = () => {
  return (
    <View style={StyleSheet.absoluteFill}>
      <LinearGradient colors={["#000000", "#0a0a0a", "#050510"]} style={StyleSheet.absoluteFill} />
      <Svg height="100%" width="100%" style={{ opacity: 0.15 }}>
        <Defs>
          <Pattern id="smallGrid" width="20" height="20" patternUnits="userSpaceOnUse">
            <Path d="M 20 0 L 0 0 0 20" fill="none" stroke="#00F0FF" strokeWidth="0.5" />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#smallGrid)" />
      </Svg>
      <LinearGradient colors={["#000", "transparent", "#000"]} style={StyleSheet.absoluteFill} />
    </View>
  );
};

const CoreReactor = () => {
  const rotation = useSharedValue(0);
  useEffect(() => {
    rotation.value = withRepeat(withTiming(360, { duration: 12000, easing: Easing.linear }), -1, false);
  }, []);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${rotation.value}deg` }] }));

  return (
    <View style={styles.coreContainer}>
      <Animated.View style={[styles.coreRing, style]}>
        <LinearGradient
          colors={["#00F0FF", "transparent", "#7000FF"]}
          style={{ flex: 1, borderRadius: 150 }}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        />
      </Animated.View>
      <BlurView intensity={40} style={StyleSheet.absoluteFill} tint="dark" />
    </View>
  );
};

// --- 2. COMPONENTS ---

const CyberInput = ({ icon: Icon, label, placeholder, value, onChangeText, secureTextEntry, delay = 0, keyboardType = 'default' }: any) => {
  const [isFocused, setIsFocused] = useState(false);
  const focusAnim = useSharedValue(0);

  useEffect(() => {
    focusAnim.value = withTiming(isFocused ? 1 : 0, { duration: 300 });
  }, [isFocused]);

  const bracketStyle = (direction: 'left' | 'right') => useAnimatedStyle(() => ({
    opacity: focusAnim.value,
    transform: [{ translateX: interpolate(focusAnim.value, [0, 1], [direction === 'left' ? -10 : 10, 0]) }],
  }));

  return (
    <Animated.View entering={FadeIn.delay(delay).springify()} style={styles.inputWrapper}>
      <Text style={styles.inputLabel}>{label}</Text>
      <View style={[styles.inputContainer, isFocused && styles.inputFocused]}>
        <Animated.View style={[styles.bracket, styles.bracketLeft, bracketStyle('left')]} />
        <Icon size={20} color={isFocused ? "#00F0FF" : "#555"} style={styles.inputIcon} />
        <TextInput
          style={styles.textInput}
          placeholder={placeholder}
          placeholderTextColor="#444"
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          onFocus={() => { setIsFocused(true); Haptics.selectionAsync(); }}
          onBlur={() => setIsFocused(false)}
          autoCapitalize="none"
        />
        <Animated.View style={[styles.bracket, styles.bracketRight, bracketStyle('right')]} />
      </View>
    </Animated.View>
  );
};

const SecurityAnalyzer = ({ password }: { password: string }) => {
  const strength = Math.min(password.length / 8, 1);
  const color = strength < 0.5 ? '#FF003C' : strength < 0.8 ? '#FFBD2E' : '#00F0FF';
  const label = strength < 0.5 ? 'WEAK' : strength < 0.8 ? 'MODERATE' : 'SECURE';

  const widthStyle = useAnimatedStyle(() => ({
    width: withSpring(`${strength * 100}%`, { damping: 20 }),
    backgroundColor: withTiming(color),
  }));

  if (password.length === 0) return null;

  return (
    <Animated.View entering={FadeIn} layout={Layout.springify()} style={styles.securityContainer}>
      <View style={styles.securityHeader}>
        <Text style={styles.securityLabel}>PASSWORD SECURITY:</Text>
        <Text style={[styles.securityValue, { color }]}>{label}</Text>
      </View>
      <View style={styles.securityBarBg}>
        <Animated.View style={[styles.securityBarFill, widthStyle]} />
      </View>
    </Animated.View>
  );
};

// --- 3. MAIN SCREEN ---

export default function Signup() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accessCode, setAccessCode] = useState("");
  const [showAccessCode, setShowAccessCode] = useState(false);
  
  // New Loading State
  const [isLoading, setIsLoading] = useState(false);

  const handleSignup = async () => {
    // 1. Basic Validation
    if (!email || !password) {
      Alert.alert("Missing Info", "Please provide both email and password.");
      return;
    }

    // 2. Start Loading
    setIsLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      // 3. Send Data to Backend
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email,
          password: password,
          access_code: accessCode || null // Handle empty string
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // 4. Success Logic
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        console.log("Signup Successful:", data);
        // Navigate to home
        router.replace("/home"); 
      } else {
        // 5. Backend Error Logic
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        Alert.alert("Registration Failed", data.detail || "Unable to create account.");
      }
    } catch (error) {
      // 6. Network Error Logic
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      console.error("Network Error:", error);
      Alert.alert("Network Error", "Could not connect to the server. Check your internet or server status.");
    } finally {
      // 7. Stop Loading
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <GridBackground />
      
      <View style={styles.corePosition}>
        <CoreReactor />
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          <Animated.View entering={FadeIn.delay(200).springify()} style={styles.header}>
            <View style={styles.iconBadge}>
               <Cpu size={24} color="#000" />
            </View>
            <Text style={styles.title}>Initialize Profile</Text>
            <Text style={styles.subtitle}>Join the network to start building.</Text>
          </Animated.View>

          <View style={styles.terminalCard}>
            <View style={styles.terminalHeader}>
              <View style={styles.dotRow}>
                <View style={[styles.dot, {backgroundColor: '#FF5F56'}]} />
                <View style={[styles.dot, {backgroundColor: '#FFBD2E'}]} />
              </View>
              <Text style={styles.terminalId}>REGISTRATION_PROTOCOL_V2</Text>
            </View>

            <View style={styles.formContent}>
              <CyberInput 
                delay={300}
                icon={Mail}
                label="Email"
                placeholder="founder@startup.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
              />

              <CyberInput 
                delay={400}
                icon={Lock}
                label="Password"
                placeholder="Create a secure password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
              
              <SecurityAnalyzer password={password} />

              {showAccessCode ? (
                 <CyberInput 
                    delay={100}
                    icon={Key}
                    label="Corporate Access Code"
                    placeholder="ENTER_CODE"
                    value={accessCode}
                    onChangeText={setAccessCode}
                 />
              ) : (
                <Animated.View entering={FadeIn.delay(500)} layout={Layout.springify()}>
                   <Pressable 
                      onPress={() => {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                          setShowAccessCode(true);
                      }}
                      style={styles.accessToggle}
                   >
                      <View style={styles.radioCircle} />
                      <Text style={styles.accessText}>I have a corporate invite code</Text>
                   </Pressable>
                </Animated.View>
              )}
            </View>
          </View>

          {/* Action Buttons - UPDATED */}
          <Animated.View entering={FadeIn.delay(600)} style={styles.footer}>
            <Pressable 
              onPress={handleSignup}
              disabled={isLoading} // Disable button while loading
              style={({pressed}) => [
                styles.primaryBtn,
                pressed && { transform: [{scale: 0.98}], opacity: 0.9 },
                isLoading && { opacity: 0.8 } // Visual feedback for disabled state
              ]}
            >
              <LinearGradient
                colors={['#00F0FF', '#0044FF']}
                start={{x: 0, y: 0}} end={{x: 1, y: 0}}
                style={StyleSheet.absoluteFill}
              />
              {isLoading ? (
                <ActivityIndicator color="#000" size="small" />
              ) : (
                <>
                  <Text style={styles.btnText}>Create Account</Text>
                  <ArrowRight size={20} color="#000" style={{ marginLeft: 8 }} />
                </>
              )}
            </Pressable>

            <View style={styles.loginRow}>
              <Text style={styles.mutedText}>Already registered?</Text>
              <Pressable onPress={() => router.push("/auth/login")}>
                <Text style={styles.linkText}>Log In</Text>
              </Pressable>
            </View>
          </Animated.View>

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

// --- STYLES ---

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  scrollContent: { flexGrow: 1, justifyContent: "center", padding: 24, paddingBottom: 50 },
  
  corePosition: { position: 'absolute', bottom: -100, left: -100 },
  coreContainer: { width: 400, height: 400, justifyContent: 'center', alignItems: 'center' },
  coreRing: { width: 300, height: 300, borderRadius: 150, opacity: 0.5 },

  header: { marginBottom: 32 },
  iconBadge: { 
    width: 48, height: 48, backgroundColor: '#00F0FF', borderRadius: 12, 
    justifyContent: 'center', alignItems: 'center', marginBottom: 16,
    shadowColor: '#00F0FF', shadowOpacity: 0.5, shadowRadius: 10
  },
  title: { color: '#FFF', fontSize: 32, fontWeight: '800', marginBottom: 8, letterSpacing: 0.5 },
  subtitle: { color: '#888', fontSize: 16, fontWeight: '400' },

  terminalCard: {
    backgroundColor: 'rgba(15, 15, 20, 0.8)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16, overflow: 'hidden', marginBottom: 32
  },
  terminalHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)'
  },
  dotRow: { flexDirection: 'row', gap: 6 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  terminalId: { color: 'rgba(255,255,255,0.3)', fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  formContent: { padding: 24 },

  inputWrapper: { marginBottom: 20 },
  inputLabel: { color: '#888', fontSize: 12, fontWeight: '600', marginBottom: 8 },
  inputContainer: {
    flexDirection: 'row', alignItems: 'center', height: 52,
    backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 6,
    paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: '#333'
  },
  inputFocused: { borderBottomColor: '#00F0FF', backgroundColor: 'rgba(0, 240, 255, 0.05)' },
  inputIcon: { opacity: 0.8 },
  textInput: { flex: 1, color: '#FFF', fontSize: 16, marginLeft: 10 },
  bracket: { position: 'absolute', width: 6, height: 12, borderColor: '#00F0FF', opacity: 0 },
  bracketLeft: { left: 0, borderLeftWidth: 2, borderTopWidth: 2, borderBottomWidth: 2, height: '60%' },
  bracketRight: { right: 0, borderRightWidth: 2, borderTopWidth: 2, borderBottomWidth: 2, height: '60%' },

  securityContainer: { marginTop: -10, marginBottom: 24 },
  securityHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  securityLabel: { color: '#444', fontSize: 10, fontWeight: '700' },
  securityValue: { fontSize: 10, fontWeight: '800' },
  securityBarBg: { height: 4, backgroundColor: '#222', borderRadius: 2, overflow: 'hidden' },
  securityBarFill: { height: '100%' },

  accessToggle: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  radioCircle: { 
    width: 16, height: 16, borderRadius: 8, borderWidth: 1, borderColor: '#00F0FF', 
    marginRight: 10, backgroundColor: 'rgba(0,240,255,0.1)' 
  },
  accessText: { color: '#00F0FF', fontSize: 14, fontWeight: '600' },

  footer: {},
  primaryBtn: {
    height: 56, borderRadius: 12, overflow: 'hidden',
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
    shadowColor: '#00F0FF', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 10, marginBottom: 24
  },
  btnText: { color: '#000', fontSize: 16, fontWeight: 'bold' },
  loginRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  mutedText: { color: '#666', fontSize: 14, marginRight: 6 },
  linkText: { color: '#00F0FF', fontSize: 14, fontWeight: 'bold' },
});
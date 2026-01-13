import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
  ArrowRight,
  Lock,
  Mail,
  Zap,
} from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator // <--- Added for spinner
  ,
  Alert,
  Dimensions,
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
  FadeIn,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Defs, Path, Pattern, Rect } from "react-native-svg";

const { width, height } = Dimensions.get("window");

// --- 0. CONFIGURATION ---
// Android Emulator uses 10.0.2.2. Physical Device uses your LAN IP.
const API_URL = Platform.OS === 'android' 
  ? 'http://10.0.2.2:8000/auth/login' 
  : 'http://YOUR_LOCAL_IP_HERE:8000/auth/login'; 

// --- 1. VISUAL ASSETS ---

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
    rotation.value = withRepeat(withTiming(360, { duration: 10000, easing: Easing.linear }), -1, false);
  }, []);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${rotation.value}deg` }] }));

  return (
    <View style={styles.coreContainer}>
      <Animated.View style={[styles.coreRing, style]}>
        <LinearGradient
          colors={["#00F0FF", "transparent", "#FF003C"]}
          style={{ flex: 1, borderRadius: 150 }}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        />
      </Animated.View>
      <BlurView intensity={50} style={StyleSheet.absoluteFill} tint="dark" />
    </View>
  );
};

// --- 2. CUSTOM CYBER INPUT ---

const CyberInput = ({ icon: Icon, label, placeholder, value, onChangeText, secureTextEntry, delay = 0 }: any) => {
  const [isFocused, setIsFocused] = useState(false);
  const focusAnim = useSharedValue(0);

  useEffect(() => {
    focusAnim.value = withTiming(isFocused ? 1 : 0, { duration: 300 });
  }, [isFocused]);

  const animatedBracketStyle = useAnimatedStyle(() => ({
    opacity: focusAnim.value,
    transform: [{ translateX: interpolate(focusAnim.value, [0, 1], [-10, 0]) }],
  }));

  const animatedRightBracketStyle = useAnimatedStyle(() => ({
    opacity: focusAnim.value,
    transform: [{ translateX: interpolate(focusAnim.value, [0, 1], [10, 0]) }],
  }));

  return (
    <Animated.View entering={FadeIn.delay(delay).springify()} style={styles.inputWrapper}>
      <Text style={styles.inputLabel}>{label}</Text>
      <View style={[styles.inputContainer, isFocused && styles.inputFocused]}>
        <Animated.View style={[styles.bracket, styles.bracketLeft, animatedBracketStyle]} />
        <Icon size={20} color={isFocused ? "#00F0FF" : "#555"} style={styles.inputIcon} />
        <TextInput
          style={styles.textInput}
          placeholder={placeholder}
          placeholderTextColor="#444"
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry}
          onFocus={() => { setIsFocused(true); Haptics.selectionAsync(); }}
          onBlur={() => setIsFocused(false)}
          autoCapitalize="none"
        />
        <Animated.View style={[styles.bracket, styles.bracketRight, animatedRightBracketStyle]} />
      </View>
    </Animated.View>
  );
};

// --- 3. MAIN SCREEN ---

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false); // Loading State
  
  const handleLogin = async () => {
    // 1. Validation
    if (!email || !password) {
      Alert.alert("Missing Input", "Please enter your email and password.");
      return;
    }

    setIsLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      // 2. Fetch Request
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email,
          password: password
        })
      });

      const data = await response.json();

      if (response.ok) {
        // 3. Success
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        console.log("Login Token:", data.token);
        // Note: In a real app, save 'data.token' to SecureStore here
        router.replace("/home");
      } else {
        // 4. Auth Failure
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        Alert.alert("Login Failed", data.detail || "Invalid credentials");
      }
    } catch (error) {
      // 5. Network Error
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Connection Error", "Is the backend server running?");
      console.error(error);
    } finally {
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
        <View style={styles.content}>
          
          <Animated.View entering={FadeIn.delay(200).springify()} style={styles.header}>
            <View style={styles.logoBadge}>
               <Zap size={24} color="#000" fill="#00F0FF" />
            </View>
            <Text style={styles.brandTitle}>PERKART<Text style={styles.brandLight}>FORGE</Text></Text>
            <Text style={styles.welcomeText}>Welcome Back</Text>
            <Text style={styles.subText}>Sign in to access your projects.</Text>
          </Animated.View>

          <View style={styles.terminalCard}>
            <View style={styles.terminalHeader}>
              <View style={{flexDirection:'row', gap: 6}}>
                <View style={[styles.dot, {backgroundColor: '#FF5F56'}]} />
                <View style={[styles.dot, {backgroundColor: '#FFBD2E'}]} />
                <View style={[styles.dot, {backgroundColor: '#27C93F'}]} />
              </View>
              <Text style={styles.terminalId}>SECURE LOGIN</Text>
            </View>

            <View style={styles.formContainer}>
              <CyberInput 
                delay={400}
                icon={Mail}
                label="Email Address"
                placeholder="founder@startup.com"
                value={email}
                onChangeText={setEmail}
              />

              <CyberInput 
                delay={500}
                icon={Lock}
                label="Password"
                placeholder="Enter your password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
              
              <Animated.View entering={FadeIn.delay(600)} style={styles.rowBetween}>
                 <Pressable>
                    <Text style={styles.linkText}>Forgot Password?</Text>
                 </Pressable>
              </Animated.View>
            </View>
          </View>

          {/* Bottom Actions - UPDATED */}
          <Animated.View entering={FadeIn.delay(700)} style={styles.footer}>
            
            <Pressable 
              onPress={handleLogin}
              disabled={isLoading}
              style={({pressed}) => [
                styles.loginBtn,
                pressed && { transform: [{scale: 0.98}], opacity: 0.9 },
                isLoading && { opacity: 0.8 }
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
                  <Text style={styles.loginBtnText}>Log In</Text>
                  <ArrowRight size={20} color="#000" style={{ marginLeft: 8 }} />
                </>
              )}
            </Pressable>

            <View style={styles.signupContainer}>
              <Text style={styles.mutedText}>New here?</Text>
              <Pressable onPress={() => router.push("/auth/signup")}>
                <Text style={styles.signupText}>Create an account</Text>
              </Pressable>
            </View>

          </Animated.View>

        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

// --- STYLES ---

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  corePosition: { position: 'absolute', top: -height * 0.1, right: -width * 0.2 },
  coreContainer: { width: 300, height: 300, justifyContent: 'center', alignItems: 'center' },
  coreRing: { width: 250, height: 250, borderRadius: 125, opacity: 0.6 },
  content: { flex: 1, justifyContent: 'center', padding: 24 },
  
  header: { marginBottom: 30 },
  logoBadge: {
    width: 40, height: 40, backgroundColor: '#00F0FF', borderRadius: 8,
    justifyContent: 'center', alignItems: 'center', marginBottom: 16,
  },
  brandTitle: { color: '#FFF', fontSize: 28, fontWeight: '900', letterSpacing: 2, marginBottom: 10 },
  brandLight: { fontWeight: '300', color: '#888' },
  welcomeText: { color: '#FFF', fontSize: 24, fontWeight: '700', marginTop: 4 },
  subText: { color: '#888', fontSize: 16, marginTop: 4 },

  terminalCard: {
    backgroundColor: 'rgba(15, 15, 20, 0.8)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16, overflow: 'hidden',
  },
  terminalHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  terminalId: { color: 'rgba(255,255,255,0.3)', fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  formContainer: { padding: 24 },

  inputWrapper: { marginBottom: 24 },
  inputLabel: { color: '#888', fontSize: 12, fontWeight: '600', marginBottom: 8 },
  inputContainer: {
    flexDirection: 'row', alignItems: 'center', height: 52,
    backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 6,
    paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: '#333',
  },
  inputFocused: { borderBottomColor: '#00F0FF', backgroundColor: 'rgba(0, 240, 255, 0.05)' },
  textInput: { flex: 1, color: '#FFF', fontSize: 16, marginLeft: 10 },
  inputIcon: { opacity: 0.8 },
  bracket: { position: 'absolute', width: 6, height: 12, borderColor: '#00F0FF', opacity: 0 },
  bracketLeft: { left: 0, borderLeftWidth: 2, borderTopWidth: 2, borderBottomWidth: 2, height: '60%' },
  bracketRight: { right: 0, borderRightWidth: 2, borderTopWidth: 2, borderBottomWidth: 2, height: '60%' },

  rowBetween: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: -8 },
  linkText: { color: '#666', fontSize: 14, fontWeight: '600' },
  
  footer: { marginTop: 32 },
  loginBtn: {
    height: 56, borderRadius: 12, overflow: 'hidden',
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
    shadowColor: '#00F0FF', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 10,
  },
  loginBtnText: { color: '#000', fontSize: 16, fontWeight: 'bold', letterSpacing: 0.5 },
  
  signupContainer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 24 },
  mutedText: { color: '#666', fontSize: 14, marginRight: 6 },
  signupText: { color: '#00F0FF', fontSize: 14, fontWeight: 'bold' },
});
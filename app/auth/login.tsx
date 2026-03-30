import AsyncStorage from "@react-native-async-storage/async-storage";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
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
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import * as api from "../services/api";

const { width, height } = Dimensions.get("window");

export default function Login() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [keepLoggedIn, setKeepLoggedIn] = useState(false);
  const [saveLoginInfo, setSaveLoginInfo] = useState(false);

  // Load saved login info on mount
  useEffect(() => {
    loadSavedInfo();
  }, []);

  const loadSavedInfo = async () => {
    try {
      const savedEmail = await AsyncStorage.getItem("saved_email");
      const savedPassword = await AsyncStorage.getItem("saved_password");
      const savedKeepLoggedIn = await AsyncStorage.getItem("keep_logged_in");
      const savedSaveInfo = await AsyncStorage.getItem("save_login_info");

      if (savedSaveInfo === "true" && savedEmail && savedPassword) {
        setEmail(savedEmail);
        setPassword(savedPassword);
        setSaveLoginInfo(true);
      }
      if (savedKeepLoggedIn === "true") {
        setKeepLoggedIn(true);
      }
    } catch (err) {
      console.log("Error loading saved info:", err);
    }
  };

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please enter email and password.");
      return;
    }

    setIsLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const res = await api.login(email, password);

      if (!res) {
        throw new Error("Invalid server response");
      }

      // Save preferences
      if (saveLoginInfo) {
        await AsyncStorage.setItem("saved_email", email);
        await AsyncStorage.setItem("saved_password", password);
        await AsyncStorage.setItem("save_login_info", "true");
      } else {
        await AsyncStorage.removeItem("saved_email");
        await AsyncStorage.removeItem("saved_password");
        await AsyncStorage.setItem("save_login_info", "false");
      }

      await AsyncStorage.setItem("keep_logged_in", keepLoggedIn ? "true" : "false");

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace("/home");
    } catch (err: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert(
        "Login Failed",
        err?.message || "Invalid credentials or server error"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push("/auth/forget-password");
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.glow} />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Logo */}
          <Animated.View
            entering={FadeInDown.duration(800)}
            style={styles.logoWrap}
          >
            <Image
              source={require("../../assets/images/logo.png")}
              style={styles.logo}
            />
          </Animated.View>

          {/* Title */}
          <Animated.View entering={FadeInDown.delay(200)}>
            <Text style={styles.title}>Welcome back</Text>
            <Text style={styles.subtitle}>Sign in to continue</Text>
          </Animated.View>

          {/* Card */}
          <Animated.View entering={FadeInDown.delay(300)} style={styles.card}>
            <BlurView
              intensity={40}
              tint="dark"
              style={StyleSheet.absoluteFill}
            />

            <Input
              icon={<Mail size={18} color="#777" />}
              placeholder="Email Address"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Input
              icon={<Lock size={18} color="#777" />}
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              rightIcon={
                <Pressable onPress={() => setShowPassword(!showPassword)}>
                  {showPassword ? (
                    <EyeOff size={18} color="#FFF" />
                  ) : (
                    <Eye size={18} color="#777" />
                  )}
                </Pressable>
              }
            />

            {/* Forgot Password */}
            <Pressable
              onPress={handleForgotPassword}
              style={styles.forgotPasswordWrap}
            >
              <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
            </Pressable>

            {/* Toggles */}
            <View style={styles.togglesContainer}>
              <Toggle
                label="Keep Me Logged In"
                value={keepLoggedIn}
                onToggle={() => setKeepLoggedIn(!keepLoggedIn)}
              />
              <Toggle
                label="Save My Login Info"
                value={saveLoginInfo}
                onToggle={() => setSaveLoginInfo(!saveLoginInfo)}
              />
            </View>

            <Pressable
              onPress={handleLogin}
              style={styles.button}
              disabled={isLoading}
            >
              <LinearGradient
                colors={["#FFF", "#DDD"]}
                style={styles.buttonGradient}
              >
                {isLoading ? (
                  <ActivityIndicator color="#000" />
                ) : (
                  <>
                    <Text style={styles.buttonText}>Log In</Text>
                    <ArrowRight size={18} color="#000" />
                  </>
                )}
              </LinearGradient>
            </Pressable>
          </Animated.View>

          {/* Footer */}
          <Pressable onPress={() => router.push("/auth/signup")}>
            <Text style={styles.footerText}>
              Don't have an account?{" "}
              <Text style={{ color: "#FFF" }}>Sign up</Text>
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

/* ---------- Toggle Component ---------- */
const Toggle = ({
  label,
  value,
  onToggle,
}: {
  label: string;
  value: boolean;
  onToggle: () => void;
}) => (
  <Pressable style={styles.toggleRow} onPress={onToggle}>
    <View style={[styles.checkbox, value && styles.checkboxActive]}>
      {value && <Text style={styles.checkmark}>✓</Text>}
    </View>
    <Text style={styles.toggleLabel}>{label}</Text>
  </Pressable>
);

/* ---------- Input Component ---------- */
const Input = ({ icon, rightIcon, ...props }: any) => (
  <View style={styles.input}>
    {icon}
    <TextInput
      {...props}
      style={styles.inputText}
      placeholderTextColor="#555"
    />
    {rightIcon}
  </View>
);

/* ---------- Styles ---------- */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },

  glow: {
    position: "absolute",
    top: -120,
    alignSelf: "center",
    width: width * 0.9,
    height: 300,
    borderRadius: 200,
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  content: { padding: 28, paddingTop: height * 0.1 },

  logoWrap: { alignItems: "center", marginBottom: 30 },
  logo: { width: 70, height: 70, borderRadius: 20 },

  title: { fontSize: 34, color: "#FFF", fontWeight: "700" },
  subtitle: { color: "#777", marginTop: 6, marginBottom: 30 },

  card: {
    borderRadius: 28,
    padding: 24,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    marginBottom: 30,
  },

  input: {
    flexDirection: "row",
    alignItems: "center",
    height: 54,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.03)",
    paddingHorizontal: 16,
    marginBottom: 16,
  },

  inputText: { flex: 1, marginLeft: 10, color: "#FFF", fontSize: 16 },

  // ── Forgot Password ──
  forgotPasswordWrap: {
    alignSelf: "flex-end",
    marginTop: -8,
    marginBottom: 20,
  },
  forgotPasswordText: {
    color: "rgba(255,255,255,0.45)",
    fontSize: 13,
    fontWeight: "500",
  },

  togglesContainer: {
    gap: 12,
    marginBottom: 20,
  },

  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.2)",
    backgroundColor: "rgba(255,255,255,0.03)",
    alignItems: "center",
    justifyContent: "center",
  },

  checkboxActive: {
    backgroundColor: "#FFF",
    borderColor: "#FFF",
  },

  checkmark: {
    fontSize: 12,
    color: "#000",
    fontWeight: "700",
  },

  toggleLabel: {
    color: "rgba(255,255,255,0.5)",
    fontSize: 14,
    fontWeight: "500",
  },

  button: { height: 56, borderRadius: 16, overflow: "hidden", marginTop: 10 },
  buttonGradient: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  buttonText: { color: "#000", fontWeight: "700", fontSize: 16 },

  footerText: { textAlign: "center", color: "#777", fontSize: 14 },
});
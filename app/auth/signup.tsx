import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { ArrowRight, Eye, EyeOff, Lock, Mail, User } from "lucide-react-native";
import React, { useState } from "react";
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

export default function Signup() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSignup = async () => {
    if (isLoading) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    if (!trimmedName || !trimmedEmail || !trimmedPassword) {
      Alert.alert("Missing Info", "Please fill all fields.");
      return;
    }

    setIsLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      /* ---------- SIGNUP ---------- */
      const signupRes = await api.signup(trimmedName, trimmedEmail, trimmedPassword);

      if (!signupRes) throw new Error("Signup failed");

      /* ---------- AUTO LOGIN ---------- */
      const loginRes = await api.login(trimmedEmail, trimmedPassword);

      if (!loginRes) throw new Error("Login failed");

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      router.replace("/details");
    } catch (error: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);

      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Something went wrong. Please try again.";

      Alert.alert("Registration Failed", message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.glow} />

      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

          <Animated.View entering={FadeInDown.duration(800)} style={styles.logoWrap}>
            <Image source={require("../../assets/images/logo.png")} style={styles.logo} />
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(200)}>
            <Text style={styles.title}>Create your account</Text>
            <Text style={styles.subtitle}>Start building with confidence.</Text>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(300)} style={styles.card}>
            <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} />

            <Input icon={<User size={18} color="#777" />} placeholder="Full Name" value={name} onChangeText={setName} />
            <Input icon={<Mail size={18} color="#777" />} placeholder="Email Address" value={email} onChangeText={setEmail} />

            <Input
              icon={<Lock size={18} color="#777" />}
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              rightIcon={
                <Pressable onPress={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff size={18} color="#FFF" /> : <Eye size={18} color="#777" />}
                </Pressable>
              }
            />

            <Pressable onPress={handleSignup} style={styles.button} disabled={isLoading}>
              <LinearGradient colors={["#FFF", "#DDD"]} style={styles.buttonGradient}>
                {isLoading ? (
                  <ActivityIndicator color="#000" />
                ) : (
                  <>
                    <Text style={styles.buttonText}>Create Account</Text>
                    <ArrowRight size={18} color="#000" />
                  </>
                )}
              </LinearGradient>
            </Pressable>
          </Animated.View>

          <Pressable onPress={() => router.back()}>
            <Text style={styles.footerText}>
              Already have an account? <Text style={{ color: "#FFF" }}>Log in</Text>
            </Text>
          </Pressable>

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

/* ---------- Input ---------- */

const Input = ({ icon, rightIcon, ...props }: any) => (
  <View style={styles.input}>
    {icon}
    <TextInput {...props} style={styles.inputText} placeholderTextColor="#555" />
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

  content: {
    padding: 28,
    paddingTop: height * 0.08,
  },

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

  inputText: {
    flex: 1,
    marginLeft: 10,
    color: "#FFF",
    fontSize: 16,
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

  footerText: {
    textAlign: "center",
    color: "#777",
    fontSize: 14,
  },
});
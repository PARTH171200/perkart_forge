import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react-native";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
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
  View,
} from "react-native";
import Animated, {
  FadeIn,
  FadeInDown,
  SlideInRight,
  SlideOutLeft,
} from "react-native-reanimated";

import * as api from "../services/api";

const { width, height } = Dimensions.get("window");

type Step = "email" | "otp" | "reset" | "success";

export default function ForgotPassword() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("email");

  // Step 1 — Email
  const [email, setEmail] = useState("");

  // Step 2 — OTP
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const otpRefs = useRef<(TextInput | null)[]>([]);
  const [resendTimer, setResendTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);

  // Step 3 — New password
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [isLoading, setIsLoading] = useState(false);

  // Resend countdown
  useEffect(() => {
    if (step !== "otp") return;
    setResendTimer(30);
    setCanResend(false);
    const interval = setInterval(() => {
      setResendTimer((t) => {
        if (t <= 1) {
          clearInterval(interval);
          setCanResend(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [step]);

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleSendOtp = async () => {
    if (!email || !email.includes("@")) {
      Alert.alert("Invalid Email", "Please enter a valid email address.");
      return;
    }
    setIsLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      await api.sendForgotPasswordOtp(email);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setStep("otp");
    } catch (err: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Error", err?.message || "Could not send OTP. Try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    const code = otp.join("");
    if (code.length < 6) {
      Alert.alert("Incomplete OTP", "Please enter all 6 digits.");
      return;
    }
    setIsLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      await api.verifyForgotPasswordOtp(email, code);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setStep("reset");
    } catch (err: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Invalid OTP", err?.message || "OTP is incorrect or expired.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!newPassword || newPassword.length < 8) {
      Alert.alert("Weak Password", "Password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert("Mismatch", "Passwords do not match.");
      return;
    }
    setIsLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      await api.resetPassword(email, otp.join(""), newPassword);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setStep("success");
    } catch (err: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Error", err?.message || "Could not reset password.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (!canResend) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setOtp(["", "", "", "", "", ""]);
    try {
      await api.sendForgotPasswordOtp(email);
      setStep("otp"); // resets timer via useEffect
    } catch (err: any) {
      Alert.alert("Error", err?.message || "Could not resend OTP.");
    }
  };

  const handleOtpChange = (val: string, index: number) => {
    const cleaned = val.replace(/[^0-9]/g, "");
    const updated = [...otp];

    if (cleaned.length > 1) {
      const chars = cleaned.slice(0, 6).split("");
      chars.forEach((c, i) => {
        if (index + i < 6) updated[index + i] = c;
      });
      setOtp(updated);
      const nextIndex = Math.min(index + chars.length, 5);
      otpRefs.current[nextIndex]?.focus();
      return;
    }

    updated[index] = cleaned;
    setOtp(updated);
    if (cleaned && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpBackspace = (key: string, index: number) => {
    if (key === "Backspace" && !otp[index] && index > 0) {
      const updated = [...otp];
      updated[index - 1] = "";
      setOtp(updated);
      otpRefs.current[index - 1]?.focus();
    }
  };

  const stepBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (step === "otp") setStep("email");
    else if (step === "reset") setStep("otp");
    else router.back();
  };

  // ── Step meta ──────────────────────────────────────────────────────────────
  const stepMeta = {
    email: {
      icon: <Mail size={22} color="#FFF" />,
      title: "Forgot Password?",
      subtitle: "Enter your registered email and we'll send you a 6-digit OTP.",
    },
    otp: {
      icon: <ShieldCheck size={22} color="#FFF" />,
      title: "Verify OTP",
      subtitle: `We sent a 6-digit code to\n${email}`,
    },
    reset: {
      icon: <Lock size={22} color="#FFF" />,
      title: "New Password",
      subtitle: "Choose a strong password you haven't used before.",
    },
    success: {
      icon: <CheckCircle size={22} color="#FFF" />,
      title: "All Done!",
      subtitle: "Your password has been reset successfully.",
    },
  };

  const meta = stepMeta[step];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.glowTop} />
      <View style={styles.glowBottom} />

      {/* Progress dots */}
      {step !== "success" && (
        <View style={styles.progressRow}>
          {(["email", "otp", "reset"] as Step[]).map((s, i) => (
            <View
              key={s}
              style={[
                styles.dot,
                step === s && styles.dotActive,
                (step === "otp" && i === 0) || (step === "reset" && i <= 1)
                  ? styles.dotDone
                  : null,
              ]}
            />
          ))}
        </View>
      )}

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Back button */}
          {step !== "success" && (
            <Animated.View entering={FadeIn} style={styles.backWrap}>
              <Pressable onPress={stepBack} style={styles.backBtn} hitSlop={12}>
                <ArrowLeft size={20} color="rgba(255,255,255,0.6)" />
              </Pressable>
            </Animated.View>
          )}

          {/* Icon badge */}
          <Animated.View
            key={`icon-${step}`}
            entering={FadeInDown.duration(500)}
            style={styles.iconBadge}
          >
            <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
            <View style={styles.iconBadgeInner}>{meta.icon}</View>
          </Animated.View>

          {/* Heading */}
          <Animated.View
            key={`heading-${step}`}
            entering={FadeInDown.delay(100).duration(500)}
          >
            <Text style={styles.title}>{meta.title}</Text>
            <Text style={styles.subtitle}>{meta.subtitle}</Text>
          </Animated.View>

          {/* ── STEP: EMAIL ── */}
          {step === "email" && (
            <Animated.View
              key="step-email"
              entering={SlideInRight.duration(400)}
              exiting={SlideOutLeft.duration(300)}
              style={styles.card}
            >
              <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} />
              <InputField
                icon={<Mail size={18} color="#777" />}
                placeholder="Email Address"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <ActionButton
                label="Send OTP"
                onPress={handleSendOtp}
                isLoading={isLoading}
              />
            </Animated.View>
          )}

          {/* ── STEP: OTP ── */}
          {step === "otp" && (
            <Animated.View
              key="step-otp"
              entering={SlideInRight.duration(400)}
              exiting={SlideOutLeft.duration(300)}
              style={styles.card}
            >
              <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} />
              <View style={styles.otpRow}>
                {otp.map((digit, i) => (
                  <TextInput
                    key={i}
                    ref={(r) => (otpRefs.current[i] = r)}
                    style={[styles.otpBox, digit ? styles.otpBoxFilled : null]}
                    value={digit}
                    onChangeText={(v) => handleOtpChange(v, i)}
                    onKeyPress={({ nativeEvent }) =>
                      handleOtpBackspace(nativeEvent.key, i)
                    }
                    keyboardType="number-pad"
                    maxLength={6}
                    selectTextOnFocus
                    placeholderTextColor="#333"
                    placeholder="·"
                  />
                ))}
              </View>

              <Pressable
                onPress={handleResend}
                disabled={!canResend}
                style={styles.resendWrap}
              >
                <Text
                  style={[styles.resendText, canResend && styles.resendTextActive]}
                >
                  {canResend ? "Resend OTP" : `Resend in ${resendTimer}s`}
                </Text>
              </Pressable>

              <ActionButton
                label="Verify OTP"
                onPress={handleVerifyOtp}
                isLoading={isLoading}
              />
            </Animated.View>
          )}

          {/* ── STEP: RESET ── */}
          {step === "reset" && (
            <Animated.View
              key="step-reset"
              entering={SlideInRight.duration(400)}
              exiting={SlideOutLeft.duration(300)}
              style={styles.card}
            >
              <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} />
              <InputField
                icon={<Lock size={18} color="#777" />}
                placeholder="New Password"
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry={!showNew}
                rightIcon={
                  <Pressable onPress={() => setShowNew(!showNew)}>
                    {showNew ? (
                      <EyeOff size={18} color="#FFF" />
                    ) : (
                      <Eye size={18} color="#777" />
                    )}
                  </Pressable>
                }
              />
              <InputField
                icon={<Lock size={18} color="#777" />}
                placeholder="Confirm Password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirm}
                rightIcon={
                  <Pressable onPress={() => setShowConfirm(!showConfirm)}>
                    {showConfirm ? (
                      <EyeOff size={18} color="#FFF" />
                    ) : (
                      <Eye size={18} color="#777" />
                    )}
                  </Pressable>
                }
              />
              <PasswordStrength password={newPassword} />
              <ActionButton
                label="Reset Password"
                onPress={handleResetPassword}
                isLoading={isLoading}
              />
            </Animated.View>
          )}

          {/* ── STEP: SUCCESS ── */}
          {step === "success" && (
            <Animated.View
              key="step-success"
              entering={FadeInDown.delay(200).duration(600)}
              style={styles.successCard}
            >
              <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} />
              <View style={styles.successIconWrap}>
                <CheckCircle size={48} color="#FFF" strokeWidth={1.5} />
              </View>
              <Text style={styles.successMsg}>
                You can now log in with your new password.
              </Text>
              <Pressable
                onPress={() => router.replace("/auth/login")}
                style={styles.button}
              >
                <LinearGradient
                  colors={["#FFF", "#DDD"]}
                  style={styles.buttonGradient}
                >
                  <Text style={styles.buttonText}>Back to Login</Text>
                  <ArrowRight size={18} color="#000" />
                </LinearGradient>
              </Pressable>
            </Animated.View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

// ── Password Strength Bar ────────────────────────────────────────────────────
const PasswordStrength = ({ password }: { password: string }) => {
  const getStrength = () => {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  };

  const score = getStrength();
  const labels = ["", "Weak", "Fair", "Good", "Strong"];
  const colors = ["", "#FF4444", "#FF9900", "#AADE00", "#00CC88"];

  if (!password) return null;

  return (
    <View style={pStyles.wrap}>
      <View style={pStyles.bars}>
        {[1, 2, 3, 4].map((i) => (
          <View
            key={i}
            style={[
              pStyles.bar,
              { backgroundColor: i <= score ? colors[score] : "rgba(255,255,255,0.08)" },
            ]}
          />
        ))}
      </View>
      <Text style={[pStyles.label, { color: colors[score] }]}>
        {labels[score]}
      </Text>
    </View>
  );
};

const pStyles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 20,
    marginTop: -8,
  },
  bars: { flex: 1, flexDirection: "row", gap: 5 },
  bar: { flex: 1, height: 3, borderRadius: 3 },
  label: { fontSize: 12, fontWeight: "600", width: 46, textAlign: "right" },
});

// ── Reusable Input ────────────────────────────────────────────────────────────
const InputField = ({ icon, rightIcon, ...props }: any) => (
  <View style={styles.input}>
    {icon}
    <TextInput {...props} style={styles.inputText} placeholderTextColor="#555" />
    {rightIcon}
  </View>
);

// ── Reusable Action Button ────────────────────────────────────────────────────
const ActionButton = ({
  label,
  onPress,
  isLoading,
}: {
  label: string;
  onPress: () => void;
  isLoading: boolean;
}) => (
  <Pressable onPress={onPress} style={styles.button} disabled={isLoading}>
    <LinearGradient colors={["#FFF", "#DDD"]} style={styles.buttonGradient}>
      {isLoading ? (
        <ActivityIndicator color="#000" />
      ) : (
        <>
          <Text style={styles.buttonText}>{label}</Text>
          <ArrowRight size={18} color="#000" />
        </>
      )}
    </LinearGradient>
  </Pressable>
);

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },

  glowTop: {
    position: "absolute",
    top: -100,
    alignSelf: "center",
    width: width * 0.8,
    height: 280,
    borderRadius: 200,
    backgroundColor: "rgba(255,255,255,0.03)",
  },
  glowBottom: {
    position: "absolute",
    bottom: -80,
    right: -60,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: "rgba(255,255,255,0.02)",
  },

  progressRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    paddingTop: Platform.OS === "ios" ? 60 : 40,
    paddingBottom: 4,
  },
  dot: {
    width: 28,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  dotActive: {
    backgroundColor: "#FFF",
    width: 40,
  },
  dotDone: {
    backgroundColor: "rgba(255,255,255,0.35)",
  },

  content: {
    padding: 28,
    paddingTop: 20,
    minHeight: height * 0.85,
  },

  backWrap: { marginBottom: 24 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },

  iconBadge: {
    width: 56,
    height: 56,
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    marginBottom: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  iconBadgeInner: {
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
  },

  title: {
    fontSize: 30,
    color: "#FFF",
    fontWeight: "700",
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  subtitle: {
    color: "rgba(255,255,255,0.4)",
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 32,
  },

  card: {
    borderRadius: 28,
    padding: 24,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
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

  otpRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 20,
  },
  otpBox: {
    flex: 1,
    height: 56,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    color: "#FFF",
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
  },
  otpBoxFilled: {
    borderColor: "rgba(255,255,255,0.4)",
    backgroundColor: "rgba(255,255,255,0.07)",
  },

  resendWrap: {
    alignSelf: "center",
    marginBottom: 20,
    marginTop: -4,
  },
  resendText: {
    color: "rgba(255,255,255,0.25)",
    fontSize: 13,
    fontWeight: "500",
  },
  resendTextActive: {
    color: "rgba(255,255,255,0.7)",
    textDecorationLine: "underline",
  },

  successCard: {
    borderRadius: 28,
    padding: 32,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
  },
  successIconWrap: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  successMsg: {
    color: "rgba(255,255,255,0.5)",
    fontSize: 15,
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 32,
  },

  button: { height: 56, borderRadius: 16, overflow: "hidden", marginTop: 4 },
  buttonGradient: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  buttonText: { color: "#000", fontWeight: "700", fontSize: 16 },
});
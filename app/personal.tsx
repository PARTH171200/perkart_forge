import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  Briefcase,
  Building,
  Camera,
  Fingerprint,
  Mail,
  MapPin,
  Phone,
  Save,
  ScanLine,
  User,
} from "lucide-react-native";
import React, { useEffect, useState } from "react";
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
} from "react-native";
import Animated, {
  Easing,
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Defs, Path, Pattern, Rect } from "react-native-svg";

import * as api from "../app/services/api";

const { width } = Dimensions.get("window");

/* ------------------ Background ------------------ */

const GridBackground = () => (
  <View style={StyleSheet.absoluteFill}>
    <LinearGradient colors={["#000", "#0a0a0a", "#101015"]} style={StyleSheet.absoluteFill} />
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

/* ------------------ Avatar Scanner ------------------ */

const AvatarScanner = () => {
  const rotation = useSharedValue(0);

  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, { duration: 8000, easing: Easing.linear }),
      -1,
      false
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return <Animated.View style={[styles.scannerRing, style]} />;
};

/* ------------------ Input ------------------ */

const DataInput = ({
  label,
  value,
  onChangeText,
  icon: Icon,
  placeholder,
  editable = true,
  delay = 0,
}: any) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <Animated.View entering={FadeInUp.delay(delay).springify()} style={styles.inputWrapper}>
      <Text style={[styles.label, isFocused && { color: "#eab308" }]}>{label}</Text>
      <View
        style={[
          styles.inputContainer,
          isFocused && styles.inputFocused,
          !editable && styles.inputDisabled,
        ]}
      >
        <View style={styles.iconBox}>
          <Icon size={16} color={isFocused ? "#eab308" : "#71717a"} />
        </View>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#52525b"
          editable={editable}
          onFocus={() => {
            setIsFocused(true);
            Haptics.selectionAsync();
          }}
          onBlur={() => setIsFocused(false)}
          style={[styles.textInput, !editable && { color: "#52525b" }]}
        />
        {!editable && <ScanLine size={14} color="#3f3f46" />}
      </View>
    </Animated.View>
  );
};

/* ------------------ Screen ------------------ */

export default function AccountScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);

  const buttonScale = useSharedValue(1);

  /* ---------- Load profile ---------- */
  useEffect(() => {
    (async () => {
      try {
        const profile = await api.getProfile();
        setName(profile.name);
        setEmail(profile.email);
      } catch (e) {
        console.log("Failed to load profile");
      }
    })();
  }, []);

  /* ---------- Save profile ---------- */
  const handleSave = async () => {
    if (!name) return;

    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      await api.updateProfile(name, email);

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      buttonScale.value = withSpring(0.95, {}, () => {
        buttonScale.value = withSpring(1);
      });

      setTimeout(() => router.back(), 400);
    } catch {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setLoading(false);
    }
  };

  const btnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <GridBackground />

      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <Animated.View entering={FadeInDown.duration(600)} style={[styles.header, { paddingTop: insets.top + 10 }]}>
            <View style={styles.navRow}>
              <Pressable onPress={() => router.back()} style={styles.backBtn}>
                <ArrowLeft size={20} color="#FFF" />
              </Pressable>
              <View style={styles.idBadge}>
                <Fingerprint size={12} color="#eab308" />
                <Text style={styles.idText}>SECURE ID</Text>
              </View>
            </View>

            <Text style={styles.title}>Operator Manifest</Text>
            <Text style={styles.subtitle}>Update your digital identity parameters.</Text>
          </Animated.View>

          {/* Avatar */}
          <View style={styles.avatarSection}>
            <View style={styles.avatarWrapper}>
              <AvatarScanner />
              <Image
                source={{ uri: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d" }}
                style={styles.avatar}
              />
              <Pressable style={styles.cameraBtn}>
                <Camera size={14} color="#000" />
              </Pressable>
            </View>
          </View>

          {/* Inputs */}
          <View style={styles.formContainer}>
            <DataInput label="Full Name" value={name} onChangeText={setName} icon={User} placeholder="Your name" />
            <DataInput label="Email" value={email} onChangeText={setEmail} icon={Mail} editable={false} />
            <DataInput label="Phone" value={phone} onChangeText={setPhone} icon={Phone} />
            <DataInput label="Designation" value={role} onChangeText={setRole} icon={Briefcase} />
            <DataInput label="Company" value={company} onChangeText={setCompany} icon={Building} />
            <DataInput label="Location" value={location} onChangeText={setLocation} icon={MapPin} />
          </View>
        </ScrollView>

        {/* Save */}
        <Animated.View style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}>
          <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
          <Pressable onPress={handleSave} disabled={loading}>
            <Animated.View style={[styles.saveBtn, btnStyle]}>
              <Save size={18} color="#000" />
              <Text style={styles.saveText}>COMMIT CHANGES</Text>
            </Animated.View>
          </Pressable>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}

/* ------------------ Styles ------------------ */

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  header: { paddingHorizontal: 24, marginBottom: 24 },
  navRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 20 },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.05)", alignItems: "center", justifyContent: "center" },
  idBadge: { flexDirection: "row", gap: 6, backgroundColor: "rgba(234,179,8,0.1)", paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12 },
  idText: { color: "#eab308", fontSize: 10, fontWeight: "700" },
  title: { color: "#FFF", fontSize: 32, fontWeight: "800" },
  subtitle: { color: "#71717a", fontSize: 14 },

  avatarSection: { alignItems: "center", marginBottom: 32 },
  avatarWrapper: { width: 120, height: 120, justifyContent: "center", alignItems: "center" },
  avatar: { width: 100, height: 100, borderRadius: 50 },
  scannerRing: { position: "absolute", width: 120, height: 120, borderRadius: 60, borderWidth: 1, borderColor: "rgba(234,179,8,0.5)", borderStyle: "dashed" },
  cameraBtn: { position: "absolute", bottom: 10, right: 10, backgroundColor: "#eab308", borderRadius: 16, padding: 8 },

  formContainer: { paddingHorizontal: 24 },

  inputWrapper: { marginBottom: 16 },
  label: { color: "#71717a", fontSize: 10, fontWeight: "700", marginBottom: 6 },
  inputContainer: { flexDirection: "row", alignItems: "center", backgroundColor: "rgba(255,255,255,0.03)", borderRadius: 12, paddingHorizontal: 12, height: 50 },
  inputFocused: { borderColor: "#eab308" },
  inputDisabled: { opacity: 0.6 },
  iconBox: { marginRight: 10 },
  textInput: { flex: 1, color: "#FFF" },

  footer: { position: "absolute", bottom: 0, width: "100%", paddingHorizontal: 24 },
  saveBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: "#eab308", height: 56, borderRadius: 16 },
  saveText: { color: "#000", fontWeight: "800" },
});

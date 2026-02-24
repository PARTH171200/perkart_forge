import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  Camera,
  Fingerprint,
  Save,
} from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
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
  Modal,
  Dimensions,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";

import * as api from "./services/api";

const { width } = Dimensions.get("window");

/* ================= TYPES ================= */

interface DataInputProps {
  label: string;
  value: string;
  onChangeText?: (text: string) => void;
  editable?: boolean;
}

/* ================= INPUT COMPONENT ================= */

const DataInput = ({ label, value, onChangeText, editable = true }: DataInputProps) => {
  const [focus, setFocus] = useState(false);

  return (
    <View style={styles.inputWrapper}>
      <Text style={styles.inputLabel}>{label}</Text>

      <View
        style={[
          styles.inputContainer,
          focus && styles.inputFocused,
          !editable && styles.readOnly,
        ]}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          editable={editable}
          placeholder="Enter"
          placeholderTextColor="#333"
          style={styles.textInput}
          onFocus={() => {
            setFocus(true);
            Haptics.selectionAsync();
          }}
          onBlur={() => setFocus(false)}
        />
      </View>
    </View>
  );
};

/* ================= MAIN SCREEN ================= */

export default function AccountScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");
  const [profileImage, setProfileImage] = useState<string | undefined>();
  const [showTutorial, setShowTutorial] = useState(false);

  useEffect(() => {
    (async () => {
      const profile = await api.getUserProfile();
      if (profile) {
        setName(profile.name ?? "");
        setEmail(profile.email ?? "");
        setPhone(profile.phone ?? "");
        setRole(profile.designation ?? "");
        setCompany(profile.company ?? "");
        setLocation(profile.location ?? "");
        setProfileImage(profile.profile_image ?? undefined);
      }

      const visited = await AsyncStorage.getItem("personal_seen");
      if (!visited) setShowTutorial(true);
    })();
  }, []);

  const save = async () => {
    await api.upsertUserProfile({
      user_name: name || undefined,
      phone: phone || undefined,
      designation: role || undefined,
      company: company || undefined,
      location: location || undefined,
      profile_image: profileImage || undefined,
    });

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.ambientGlow} />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <SafeAreaView style={{ flex: 1 }} edges={['top']}>
          {/* HEADER */}
          <View style={styles.header}>
            <Pressable onPress={() => router.back()} style={styles.backBtn}>
              <ArrowLeft size={22} color="#FFF" />
            </Pressable>

            <View style={styles.headerBadge}>
              <Fingerprint size={12} color="#555" />
              <Text style={styles.headerBadgeText}>IDENTITY</Text>
            </View>

            <View style={{ width: 44 }} />
          </View>

          <ScrollView contentContainerStyle={{ paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
            
            {/* HERO */}
            <View style={styles.heroSection}>
              <Text style={styles.heroTitle}>Account</Text>
              <Text style={styles.heroSubtitle}>Manage your professional identity.</Text>
            </View>

            {/* AVATAR */}
            <View style={styles.avatarSection}>
              <View style={styles.avatarWrapper}>
                <Image
                  source={{ uri: profileImage || "https://github.com/shadcn.png" }}
                  style={styles.avatar}
                />
                <Pressable style={styles.cameraCircle} onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}>
                  <Camera size={16} color="#000" />
                </Pressable>
              </View>
            </View>

            {/* FORM */}
            <View style={styles.formSection}>
              <DataInput label="FULL NAME" value={name} onChangeText={setName} />
              <DataInput label="EMAIL ADDRESS" value={email} editable={false} />
              <DataInput label="PHONE NUMBER" value={phone} onChangeText={setPhone} />
              <DataInput label="JOB TITLE" value={role} onChangeText={setRole} />
              <DataInput label="COMPANY" value={company} onChangeText={setCompany} />
              <DataInput label="LOCATION" value={location} onChangeText={setLocation} />
            </View>
          </ScrollView>
        </SafeAreaView>

        {/* FOOTER SAVE BUTTON */}
        <BlurView intensity={20} tint="dark" style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}>
          <Pressable onPress={save} style={styles.saveBtn}>
            <LinearGradient colors={["#FFF", "#CCC"]} style={styles.saveGradient}>
              <Save size={18} color="#000" strokeWidth={2.5} />
              <Text style={styles.saveBtnText}>Save Changes</Text>
            </LinearGradient>
          </Pressable>
        </BlurView>
      </KeyboardAvoidingView>

      {/* TUTORIAL MODAL */}
      <Modal visible={showTutorial} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <BlurView intensity={90} tint="dark" style={StyleSheet.absoluteFill} />
          <View style={styles.tutorialCard}>
            <Text style={styles.tutorialTitle}>Security First</Text>
            <Text style={styles.tutorialDescription}>
              Your identity is verified via encrypted logs. Keep your details accurate for system trust.
            </Text>

            <Pressable
              style={styles.tutorialBtn}
              onPress={async () => {
                await AsyncStorage.setItem("personal_seen", "true");
                setShowTutorial(false);
              }}
            >
              <Text style={styles.tutorialBtnText}>Understand</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  ambientGlow: { position: 'absolute', top: -150, alignSelf: 'center', width: width, height: 400, backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: 200 },

  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, height: 60 },
  backBtn: { width: 44, height: 44, justifyContent: "center" },
  headerBadge: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: '#0F0F0F', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, borderWidth: 1, borderColor: '#1A1A1A' },
  headerBadgeText: { color: "#555", fontSize: 10, fontWeight: "800", letterSpacing: 1.5 },

  heroSection: { paddingHorizontal: 30, marginTop: 20, marginBottom: 10 },
  heroTitle: { fontSize: 48, color: "#FFF", fontWeight: "800", letterSpacing: -2 },
  heroSubtitle: { color: "#444", fontSize: 16, marginTop: 4, fontWeight: "500" },

  avatarSection: { alignItems: "center", marginVertical: 40 },
  avatarWrapper: { position: 'relative' },
  avatar: { width: 110, height: 110, borderRadius: 40, backgroundColor: '#111', borderWidth: 1, borderColor: '#222' },
  cameraCircle: { position: "absolute", bottom: -5, right: -5, backgroundColor: "#FFF", width: 36, height: 36, borderRadius: 12, alignItems: "center", justifyContent: "center", shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },

  formSection: { paddingHorizontal: 25, gap: 20 },
  inputWrapper: { marginBottom: 5 },
  inputLabel: { color: "#333", fontSize: 10, fontWeight: "900", letterSpacing: 1.5, marginBottom: 10, textTransform: 'uppercase' },
  inputContainer: { borderRadius: 20, padding: 16, backgroundColor: '#0A0A0A', borderWidth: 1, borderColor: '#151515' },
  inputFocused: { borderColor: "#333" },
  readOnly: { opacity: 0.4 },
  textInput: { color: "#FFF", fontSize: 16, fontWeight: '500' },

  footer: { position: "absolute", bottom: 0, width: "100%", paddingHorizontal: 25, paddingTop: 20 },
  saveBtn: { borderRadius: 20, overflow: "hidden" },
  saveGradient: { paddingVertical: 18, flexDirection: "row", justifyContent: "center", alignItems: 'center', gap: 12 },
  saveBtnText: { color: "#000", fontSize: 15, fontWeight: "800" },

  modalOverlay: { flex: 1, justifyContent: "center", alignItems: "center" },
  tutorialCard: { width: "85%", backgroundColor: "#0F0F0F", padding: 32, borderRadius: 32, borderWidth: 1, borderColor: '#222' },
  tutorialTitle: { fontSize: 28, color: "#FFF", fontWeight: "800", letterSpacing: -1 },
  tutorialDescription: { color: "#888", fontSize: 16, lineHeight: 24, marginVertical: 20, fontWeight: '500' },
  tutorialBtn: { backgroundColor: "#FFF", padding: 16, borderRadius: 16, alignItems: "center" },
  tutorialBtnText: { color: "#000", fontWeight: "800", fontSize: 15 },
});
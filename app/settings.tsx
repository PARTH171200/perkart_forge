import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  Bell,
  ChevronRight,
  Cloud,
  Database,
  FileText,
  Fingerprint,
  Moon,
  Shield,
  Smartphone,
  Trash2,
  Vibrate,
} from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { logout } from "./services/api";

const { width } = Dimensions.get("window");

const BASE_URL = "http://api.perkart.in/api";

async function authFetch(endpoint: string, options: RequestInit = {}) {
  const token = await AsyncStorage.getItem("token");
  if (!token) throw new Error("Authentication required");

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("Invalid server response");
  }

  if (!res.ok) throw new Error(data?.error || data?.message || "Request failed");
  return data;
}

// ─── Setting Item ────────────────────────────────────────────────────────────
const SettingItem = ({
  icon: Icon,
  label,
  type = "link",
  value = false,
  onToggle,
  onPress,
  color = "#a1a1aa",
  loading = false,
  isLast = false,
}: any) => (
  <>
    <Pressable
      onPress={type === "link" ? onPress : onToggle}
      style={({ pressed }) => [
        styles.settingItem,
        pressed && { backgroundColor: "rgba(255,255,255,0.03)" },
      ]}
    >
      <View style={styles.settingLeft}>
        <View style={styles.settingIconBox}>
          <Icon size={16} color={color} />
        </View>
        <Text style={styles.settingLabel}>{label}</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="small" color="#7000FF" />
      ) : type === "toggle" ? (
        <Switch
          trackColor={{ false: "#3f3f46", true: "#7000FF" }}
          thumbColor="#ffffff"
          ios_backgroundColor="#3f3f46"
          onValueChange={onToggle}
          value={value}
          style={{ transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }] }}
        />
      ) : (
        <ChevronRight size={16} color="#52525b" />
      )}
    </Pressable>
    {!isLast && <View style={styles.divider} />}
  </>
);

// ─── Main Screen ─────────────────────────────────────────────────────────────
export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [isDarkMode, setIsDarkMode] = useState(true);
  const [haptics, setHaptics] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [biometrics, setBiometrics] = useState(false);
  const [cloudSync, setCloudSync] = useState(true);

  const [loadingNotif, setLoadingNotif] = useState(false);
  const [loadingHaptics, setLoadingHaptics] = useState(false);
  const [loadingPassword, setLoadingPassword] = useState(false);
  const [loadingExport, setLoadingExport] = useState(false);
  const [loadingDelete, setLoadingDelete] = useState(false);

  // ── Load settings on mount ──
  useEffect(() => {
    const loadSettings = async () => {
      try {
        // Fast load from AsyncStorage first
        const stored = await AsyncStorage.getItem("user_settings");
        if (stored) {
          const parsed = JSON.parse(stored);
          setNotifications(parsed.notifications ?? true);
          setHaptics(parsed.haptics ?? true);
        }
        // Sync from backend
        const remote = await authFetch("/me/settings", { method: "GET" });
        if (remote) {
          setNotifications(remote.notifications ?? true);
          setHaptics(remote.haptics ?? true);
          await AsyncStorage.setItem(
            "user_settings",
            JSON.stringify({
              notifications: remote.notifications ?? true,
              haptics: remote.haptics ?? true,
            })
          );
        }
      } catch {
        // Silently fall back to AsyncStorage values
      }
    };
    loadSettings();
  }, []);

  // ── Save toggle to AsyncStorage + backend ──
  const saveSetting = async (
    key: string,
    newValue: boolean,
    setter: (v: boolean) => void,
    setLoading: (v: boolean) => void
  ) => {
    setter(newValue);
    setLoading(true);
    try {
      const stored = await AsyncStorage.getItem("user_settings");
      const current = stored ? JSON.parse(stored) : {};
      await AsyncStorage.setItem(
        "user_settings",
        JSON.stringify({ ...current, [key]: newValue })
      );
      await authFetch("/me/settings", {
        method: "PATCH",
        body: JSON.stringify({ [key]: newValue }),
      });
      if (newValue) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (e: any) {
      // Revert on failure
      setter(!newValue);
      const stored = await AsyncStorage.getItem("user_settings");
      const current = stored ? JSON.parse(stored) : {};
      await AsyncStorage.setItem(
        "user_settings",
        JSON.stringify({ ...current, [key]: !newValue })
      );
      Alert.alert("Error", e.message || "Failed to save setting.");
    } finally {
      setLoading(false);
    }
  };

  // ── Change Password ──
  const handleChangePassword = () => {
    Alert.prompt(
      "Change Password",
      "Enter your new password (min. 6 characters)",
      async (newPassword) => {
        if (!newPassword || newPassword.length < 6) {
          Alert.alert("Error", "Password must be at least 6 characters.");
          return;
        }
        setLoadingPassword(true);
        try {
          await authFetch("/me/change-password", {
            method: "POST",
            body: JSON.stringify({ new_password: newPassword }),
          });
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          Alert.alert("Success", "Password changed successfully.");
        } catch (e: any) {
          Alert.alert("Error", e.message || "Failed to change password.");
        } finally {
          setLoadingPassword(false);
        }
      },
      "secure-text"
    );
  };

  // ── Export Data ──
  const handleExportData = async () => {
    setLoadingExport(true);
    try {
      const data = await authFetch("/me/export", { method: "GET" });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        "Export Requested",
        data?.message ||
          "Your data export has been queued. You'll receive an email with a download link shortly."
      );
    } catch (e: any) {
      Alert.alert("Error", e.message || "Failed to request data export.");
    } finally {
      setLoadingExport(false);
    }
  };

  // ── Clear Cache ──
  const handleClearCache = async () => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter(
        (k) => !["token", "user_id", "user_settings", "profile_first"].includes(k)
      );
      await AsyncStorage.multiRemove(cacheKeys);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("Success", "Cache cleared successfully.");
    } catch {
      Alert.alert("Error", "Failed to clear cache.");
    }
  };

  // ── Delete Account ──
  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete Account",
      "This is irreversible. All your data will be permanently deleted. Are you absolutely sure?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete Forever",
          style: "destructive",
          onPress: async () => {
            setLoadingDelete(true);
            try {
              await authFetch("/me/account", { method: "DELETE" });
              await logout(); // clears token + user_id from AsyncStorage
              await AsyncStorage.clear();
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
              router.replace("/auth/login");
            } catch (e: any) {
              Alert.alert("Error", e.message || "Failed to delete account.");
            } finally {
              setLoadingDelete(false);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#000000", "#18181b", "#000000"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.ambientGlow} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <ArrowLeft size={20} color="white" />
          </Pressable>
          <Text style={styles.headerTitle}>Settings</Text>
        </View>

        {/* General */}
        <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.section}>
          <Text style={styles.sectionLabel}>GENERAL</Text>
          <View style={styles.card}>
            <SettingItem
              icon={Moon}
              label="Dark Mode"
              type="toggle"
              value={isDarkMode}
              onToggle={() => setIsDarkMode(!isDarkMode)}
            />
            <SettingItem
              icon={Bell}
              label="Push Notifications"
              type="toggle"
              value={notifications}
              loading={loadingNotif}
              onToggle={() =>
                saveSetting("notifications", !notifications, setNotifications, setLoadingNotif)
              }
              color="#3b82f6"
            />
            <SettingItem
              icon={Vibrate}
              label="Haptic Feedback"
              type="toggle"
              value={haptics}
              loading={loadingHaptics}
              onToggle={() =>
                saveSetting("haptics", !haptics, setHaptics, setLoadingHaptics)
              }
              isLast
            />
          </View>
        </Animated.View>

        {/* Security */}
        <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.section}>
          <Text style={styles.sectionLabel}>SECURITY</Text>
          <View style={styles.card}>
            <SettingItem
              icon={Fingerprint}
              label="Biometric Login"
              type="toggle"
              value={biometrics}
              onToggle={() => setBiometrics(!biometrics)}
              color="#eab308"
            />
            <SettingItem
              icon={Shield}
              label="Change Password"
              loading={loadingPassword}
              onPress={handleChangePassword}
            />
            <SettingItem
              icon={Smartphone}
              label="Two-Factor Authentication"
              onPress={() => router.push("/2fa")}
              isLast
            />
          </View>
        </Animated.View>

        {/* Data & Storage */}
        <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.section}>
          <Text style={styles.sectionLabel}>DATA & STORAGE</Text>
          <View style={styles.card}>
            <SettingItem
              icon={Cloud}
              label="Cloud Sync"
              type="toggle"
              value={cloudSync}
              onToggle={() => setCloudSync(!cloudSync)}
              color="#22c55e"
            />
            <SettingItem
              icon={Database}
              label="Clear Cache"
              onPress={handleClearCache}
            />
            <SettingItem
              icon={FileText}
              label="Export All Data"
              loading={loadingExport}
              onPress={handleExportData}
              isLast
            />
          </View>
        </Animated.View>

        {/* Danger Zone */}
        <Animated.View entering={FadeInDown.delay(400).springify()} style={styles.section}>
          <Text style={styles.dangerLabel}>DANGER ZONE</Text>
          <Pressable
            onPress={handleDeleteAccount}
            style={({ pressed }) => [styles.deleteBtn, pressed && { opacity: 0.7 }]}
          >
            <View style={styles.deleteLeft}>
              <View style={styles.deleteIconBox}>
                {loadingDelete ? (
                  <ActivityIndicator size="small" color="#ef4444" />
                ) : (
                  <Trash2 size={16} color="#ef4444" />
                )}
              </View>
              <Text style={styles.deleteText}>Delete Account</Text>
            </View>
            <ChevronRight size={16} color="#ef4444" />
          </Pressable>
        </Animated.View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerVersion}>Perkart Forge v1.0.0</Text>
          <Text style={styles.footerCopy}>© 2026 Perkart. All rights reserved.</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  ambientGlow: {
    position: "absolute", top: -100, alignSelf: "center",
    width: width, height: 300,
    backgroundColor: "rgba(112,0,255,0.03)", borderRadius: 200,
  },

  header: {
    paddingHorizontal: 24, flexDirection: "row",
    alignItems: "center", gap: 16, paddingBottom: 24,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: "#111", borderWidth: 1, borderColor: "#1c1c1c",
    alignItems: "center", justifyContent: "center",
  },
  headerTitle: { color: "#FFF", fontSize: 24, fontWeight: "800" },

  section: { paddingHorizontal: 24, marginBottom: 28 },
  sectionLabel: {
    color: "#333", fontSize: 10, fontWeight: "900",
    letterSpacing: 2, marginBottom: 12,
  },
  dangerLabel: {
    color: "rgba(239,68,68,0.6)", fontSize: 10, fontWeight: "900",
    letterSpacing: 2, marginBottom: 12,
  },

  card: {
    backgroundColor: "#0A0A0A", borderRadius: 24,
    borderWidth: 1, borderColor: "#151515", overflow: "hidden",
  },
  settingItem: {
    flexDirection: "row", alignItems: "center",
    justifyContent: "space-between", paddingVertical: 14, paddingHorizontal: 16,
  },
  settingLeft: { flexDirection: "row", alignItems: "center", gap: 14 },
  settingIconBox: {
    width: 34, height: 34, borderRadius: 10,
    backgroundColor: "#151515", borderWidth: 1, borderColor: "#1e1e1e",
    alignItems: "center", justifyContent: "center",
  },
  settingLabel: { color: "#CCC", fontSize: 14, fontWeight: "600" },
  divider: { height: 1, backgroundColor: "#151515", marginLeft: 64 },

  deleteBtn: {
    backgroundColor: "rgba(239,68,68,0.07)",
    borderWidth: 1, borderColor: "rgba(239,68,68,0.15)",
    borderRadius: 24, padding: 16,
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
  },
  deleteLeft: { flexDirection: "row", alignItems: "center", gap: 14 },
  deleteIconBox: {
    width: 34, height: 34, borderRadius: 10,
    backgroundColor: "rgba(239,68,68,0.15)",
    borderWidth: 1, borderColor: "rgba(239,68,68,0.2)",
    alignItems: "center", justifyContent: "center",
  },
  deleteText: { color: "#ef4444", fontWeight: "700", fontSize: 14 },

  footer: { alignItems: "center", paddingBottom: 8, gap: 4 },
  footerVersion: { color: "#2a2a2a", fontSize: 11, fontFamily: "monospace" },
  footerCopy: { color: "#1e1e1e", fontSize: 10 },
});
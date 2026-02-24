import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Camera, MapPin, Phone, User, Briefcase, Cpu } from "lucide-react-native";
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
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  CLOUDINARY_UPLOAD_PRESET,
  CLOUDINARY_URL,
  upsertUserProfile,
} from "../app/services/api";

const { width } = Dimensions.get("window");

/* ================= INPUT ================= */

const Input = ({ label, icon, ...props }: any) => (
  <View style={styles.inputWrap}>
    <Text style={styles.label}>{label}</Text>
    <BlurView intensity={40} tint="dark" style={styles.input}>
      {icon}
      <TextInput {...props} style={styles.inputText} placeholderTextColor="#444" />
    </BlurView>
  </View>
);

/* ================= MAIN ================= */

export default function ProfileSetup() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [image, setImage] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [locLoading, setLocLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    company: "",
    designation: "",
    location: "",
    address: "",
  });

  /* IMAGE PICK */
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") return;

    const result = await ImagePicker.launchImageLibraryAsync({ allowsEditing: true });

    if (result.canceled) return;

    const uri = result.assets[0].uri;
    setImage(uri);

    const formData = new FormData();
    formData.append("file", { uri, name: "profile.jpg", type: "image/jpeg" } as any);
    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

    const res = await fetch(CLOUDINARY_URL, { method: "POST", body: formData });
    const data = await res.json();
    setImageUrl(data.secure_url);
  };

  /* AUTO LOCATION */
  const handleAutoFetch = async () => {
    setLocLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;

      const loc = await Location.getCurrentPositionAsync({});
      const geo = (await Location.reverseGeocodeAsync(loc.coords))[0];

      setForm((p) => ({
        ...p,
        location: `${geo.city ?? ""}, ${geo.country ?? ""}`,
        address: `${geo.street ?? ""} ${geo.name ?? ""}`,
      }));
    } finally {
      setLocLoading(false);
    }
  };

  /* SUBMIT */
  const handleSubmit = async () => {
    if (!form.phone.trim()) {
      Alert.alert("Phone required");
      return;
    }

    setLoading(true);

    try {
      await upsertUserProfile({
  user_name: form.name.trim(),
  phone: form.phone.trim(),
  company: form.company.trim(),
  designation: form.designation.trim(),
  location: form.location.trim(),
  address: form.address.trim(),
  profile_image: imageUrl ?? "",
});

      router.replace("/(tabs)/home");
    } catch (error: any) {
  console.log("PROFILE ERROR:", error);
  Alert.alert("Failed to save", error?.message || "Server rejected data");
} finally {
      setLoading(false);
    }
  };

  /* UI */

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.glow} />

      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ paddingTop: insets.top + 20, padding: 24 }}>

          {/* Avatar */}
          <Animated.View entering={FadeInDown} style={styles.center}>
            <Pressable style={styles.avatarWrap} onPress={pickImage}>
              {image ? (
                <Image source={{ uri: image }} style={styles.avatar} />
              ) : (
                <Camera size={30} color="#FFF" />
              )}
            </Pressable>

            <Text style={styles.title}>Create Profile</Text>
            <Text style={styles.subtitle}>Initialize your identity</Text>
          </Animated.View>

          {/* Card */}
          <BlurView intensity={50} tint="dark" style={styles.card}>

            <Input label="PHONE" icon={<Phone size={18} color="#666" />} value={form.phone} onChangeText={(v: any) => setForm({ ...form, phone: v })} />

            <Input label="NAME" icon={<User size={18} color="#666" />} value={form.name} onChangeText={(v: any) => setForm({ ...form, name: v })} />

            <Input label="COMPANY" icon={<Briefcase size={18} color="#666" />} value={form.company} onChangeText={(v: any) => setForm({ ...form, company: v })} />

            <Input label="ROLE" icon={<Cpu size={18} color="#666" />} value={form.designation} onChangeText={(v: any) => setForm({ ...form, designation: v })} />

            {/* LOCATION */}
            <Input label="LOCATION" icon={<MapPin size={18} color="#666" />} value={form.location} onChangeText={(v: any) => setForm({ ...form, location: v })} placeholder="City, Country" />

            {/* ADDRESS */}
            <View style={styles.inputWrap}>
              <Text style={styles.label}>ADDRESS</Text>
              <BlurView intensity={40} tint="dark" style={[styles.input, { height: 80 }]}>
                <TextInput
                  style={[styles.inputText, { height: "100%" }]}
                  multiline
                  value={form.address}
                  onChangeText={(v) => setForm({ ...form, address: v })}
                  placeholder="Street Address"
                  placeholderTextColor="#444"
                />
              </BlurView>
            </View>

            {/* AUTO BUTTON */}
            <Pressable style={styles.autoBtn} onPress={handleAutoFetch}>
              {locLoading ? <ActivityIndicator /> : <Text style={styles.autoText}>Auto Fetch Location</Text>}
            </Pressable>

            {/* SUBMIT */}
            <Pressable style={styles.submitBtn} onPress={handleSubmit}>
              <LinearGradient colors={["#FFF", "#DDD"]} style={styles.btnGradient}>
                {loading ? <ActivityIndicator color="#000" /> : <Text style={styles.submitText}>Continue</Text>}
              </LinearGradient>
            </Pressable>

          </BlurView>

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },

  glow: {
    position: "absolute",
    top: -150,
    width: width * 0.9,
    height: 350,
    borderRadius: 200,
    alignSelf: "center",
    backgroundColor: "rgba(255,255,255,0.05)",
  },

  center: { alignItems: "center", marginBottom: 30 },

  avatarWrap: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: "rgba(255,255,255,0.05)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },

  avatar: { width: "100%", height: "100%", borderRadius: 55 },

  title: { color: "#FFF", fontSize: 34, fontWeight: "700" },
  subtitle: { color: "#777", marginTop: 6 },

  card: {
    padding: 24,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },

  inputWrap: { marginBottom: 18 },
  label: { color: "#777", fontSize: 11, marginBottom: 6 },

  input: {
    flexDirection: "row",
    alignItems: "center",
    height: 56,
    borderRadius: 16,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#222",
  },

  inputText: { flex: 1, marginLeft: 10, color: "#FFF", fontSize: 16 },

  autoBtn: {
    padding: 14,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.06)",
    alignItems: "center",
    marginTop: 10,
  },

  autoText: { color: "#FFF", fontWeight: "600" },

  submitBtn: { marginTop: 20, height: 56, borderRadius: 16, overflow: "hidden" },
  btnGradient: { flex: 1, alignItems: "center", justifyContent: "center" },
  submitText: { color: "#000", fontWeight: "700", fontSize: 16 },
});
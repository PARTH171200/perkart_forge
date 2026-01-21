import { CameraView, useCameraPermissions } from "expo-camera";
import * as ImageManipulator from "expo-image-manipulator";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
  Image as ImageIcon,
  RotateCcw,
  X,
  Zap,
  ZapOff,
} from "lucide-react-native";
import React, { useEffect, useRef, useState } from "react";
import {
  Dimensions,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/* ---------------- CONFIG ---------------- */

const CLOUDINARY_CLOUD_NAME = "djhxoeytk";
const CLOUDINARY_UPLOAD_PRESET = "perkart_froge";
const CLOUDINARY_URL = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`;

const { width } = Dimensions.get("window");

/* ---------------- MAIN SCREEN ---------------- */

export default function CaptureScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const cameraRef = useRef<CameraView>(null);

  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<"back" | "front">("back");
  const [flash, setFlash] = useState<"on" | "off">("off");
  const [uploading, setUploading] = useState(false);

  const shutterScale = useSharedValue(1);

  useEffect(() => {
    if (!permission) requestPermission();
  }, []);

  /* ---------------- CLOUDINARY UPLOAD ---------------- */

  const uploadToCloudinary = async (uri: string) => {
    const formData = new FormData();

    formData.append("file", {
      uri,
      type: "image/jpeg",
      name: "scan.jpg",
    } as any);

    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

    const res = await fetch(CLOUDINARY_URL, {
      method: "POST",
      body: formData,
    });

    if (!res.ok) throw new Error("Cloudinary upload failed");

    return await res.json();
  };

  /* ---------------- TAKE PICTURE ---------------- */

  const takePicture = async () => {
    if (!cameraRef.current || uploading) return;

    try {
      setUploading(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      shutterScale.value = withSequence(withSpring(0.85), withSpring(1));

      // 1️⃣ Capture
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });

      // 2️⃣ Compress
      const compressed = await ImageManipulator.manipulateAsync(
        photo.uri,
        [{ resize: { width: 1024 } }],
        {
          compress: 0.7,
          format: ImageManipulator.SaveFormat.JPEG,
        }
      );

      // 3️⃣ Upload to Cloudinary
      const cloudinaryRes = await uploadToCloudinary(compressed.uri);

      console.log("✅ Uploaded Image URL:", cloudinaryRes.secure_url);

      // 4️⃣ Navigate / store URL (NO AI CALL HERE)
      router.push({
        pathname: "/engine",
        params: { imageUrl: cloudinaryRes.secure_url },
      });

    } catch (err) {
      console.error("❌ Upload failed:", err);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setUploading(false);
    }
  };

  const shutterStyle = useAnimatedStyle(() => ({
    transform: [{ scale: shutterScale.value }],
  }));

  if (!permission || !permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.permText}>Camera permission required</Text>
        <Pressable onPress={requestPermission} style={styles.permBtn}>
          <Text style={styles.permBtnText}>Allow Camera</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar hidden />

      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing={facing}
        enableTorch={flash === "on"}
      />

      <View style={styles.overlay}>
        {/* TOP BAR */}
        <LinearGradient colors={["rgba(0,0,0,0.7)", "transparent"]} style={styles.topGradient}>
          <View style={[styles.topBar, { marginTop: insets.top }]}>
            <Pressable onPress={() => router.back()} style={styles.iconBtn}>
              <X size={24} color="#FFF" />
            </Pressable>

            <Pressable
              onPress={() => setFlash(flash === "on" ? "off" : "on")}
              style={styles.iconBtn}
            >
              {flash === "on" ? <Zap size={24} color="#eab308" /> : <ZapOff size={24} color="#FFF" />}
            </Pressable>
          </View>
        </LinearGradient>

        {/* BOTTOM BAR */}
        <LinearGradient colors={["transparent", "rgba(0,0,0,0.8)", "#000"]} style={styles.bottomGradient}>
          <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 20 }]}>
            <Pressable style={styles.secondaryBtn}>
              <ImageIcon size={24} color="#FFF" />
            </Pressable>

            <TouchableOpacity onPress={takePicture} disabled={uploading}>
              <View style={styles.shutterOuter}>
                <Animated.View style={[styles.shutterInner, shutterStyle]}>
                  <View style={styles.shutterCore} />
                </Animated.View>
              </View>
            </TouchableOpacity>

            <Pressable
              onPress={() => setFacing(facing === "back" ? "front" : "back")}
              style={styles.secondaryBtn}
            >
              <RotateCcw size={24} color="#FFF" />
            </Pressable>
          </View>

          <Text style={styles.modeText}>
            {uploading ? "UPLOADING..." : "CAPTURE MODE"}
          </Text>
        </LinearGradient>
      </View>
    </View>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  permText: { color: "#FFF", fontSize: 16, marginBottom: 20 },
  permBtn: { backgroundColor: "#eab308", padding: 14, borderRadius: 100 },
  permBtnText: { color: "#000", fontWeight: "bold" },
  overlay: { ...StyleSheet.absoluteFillObject, justifyContent: "space-between" },
  topGradient: { height: 120 },
  topBar: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 24 },
  iconBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: "rgba(0,0,0,0.3)", justifyContent: "center", alignItems: "center" },
  bottomGradient: { height: 180 },
  bottomBar: { flexDirection: "row", justifyContent: "space-around" },
  secondaryBtn: { width: 50, height: 50, borderRadius: 25, backgroundColor: "rgba(255,255,255,0.1)", justifyContent: "center", alignItems: "center" },
  shutterOuter: { width: 84, height: 84, borderRadius: 42, borderWidth: 4, borderColor: "#fff", justifyContent: "center", alignItems: "center" },
  shutterInner: { width: 70, height: 70, borderRadius: 35, backgroundColor: "#fff", justifyContent: "center", alignItems: "center" },
  shutterCore: { width: 62, height: 62, borderRadius: 31, backgroundColor: "#eab308" },
  modeText: { color: "#eab308", textAlign: "center", fontWeight: "800", fontSize: 10 },
});

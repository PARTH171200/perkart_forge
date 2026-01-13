import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from 'expo-router';
import {
  Image as ImageIcon,
  RotateCcw,
  X,
  Zap,
  ZapOff
} from "lucide-react-native";
import { useEffect, useState } from 'react';
import {
  Dimensions,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width } = Dimensions.get('window');

// --- COMPONENTS ---

// 1. The Breathing Focus Box
const FocusReticle = () => {
    const scale = useSharedValue(1);
    
    useEffect(() => {
        scale.value = withRepeat(
            withSequence(
                withTiming(1.05, { duration: 1000 }),
                withTiming(1, { duration: 1000 })
            ),
            -1,
            true
        );
    }, []);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }]
    }));

    return (
        <Animated.View style={[styles.reticleContainer, animatedStyle]}>
            {/* Corners */}
            <View style={[styles.corner, styles.tl]} />
            <View style={[styles.corner, styles.tr]} />
            <View style={[styles.corner, styles.bl]} />
            <View style={[styles.corner, styles.br]} />
            
            {/* Center Crosshair */}
            <View style={styles.crosshair} />
        </Animated.View>
    );
};

// 2. The Moving Laser Scan
const ScannerLaser = () => {
    const translateY = useSharedValue(0);
    
    useEffect(() => {
        translateY.value = withRepeat(
            withSequence(
                withTiming(280, { duration: 2500, easing: Easing.linear }),
                withTiming(0, { duration: 0 })
            ),
            -1,
            false
        );
    }, []);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: translateY.value }]
    }));

    return (
        <View style={styles.laserContainer}>
             <Animated.View style={[styles.laserLine, animatedStyle]}>
                <LinearGradient
                    colors={['rgba(234, 179, 8, 0)', 'rgba(234, 179, 8, 0.8)', 'rgba(234, 179, 8, 0)']}
                    start={{x: 0, y: 0}} end={{x: 1, y: 0}}
                    style={{flex: 1}}
                />
             </Animated.View>
        </View>
    );
};

export default function CaptureScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<'back' | 'front'>('back');
  const [flash, setFlash] = useState<'on' | 'off'>('off');
  
  // Animations
  const shutterScale = useSharedValue(1);

  useEffect(() => {
    if (!permission) {
        requestPermission();
    }
  }, []);

  const toggleCamera = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  };

  const toggleFlash = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setFlash(current => (current === 'off' ? 'on' : 'off'));
  };

  const takePicture = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    // Animate Shutter
    shutterScale.value = withSequence(withSpring(0.85), withSpring(1));

    console.log("Image Captured");
    
    // Navigate to Analysis
    setTimeout(() => {
        router.push('/engine');
    }, 400);
  };

  const shutterStyle = useAnimatedStyle(() => ({
    transform: [{ scale: shutterScale.value }]
  }));

  if (!permission) return <View style={styles.container} />;

  if (!permission.granted) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={styles.permText}>We need camera access to scan items.</Text>
        <Pressable onPress={requestPermission} style={styles.permBtn}>
            <Text style={styles.permBtnText}>Allow Camera</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" hidden />
      
      {/* 1. CAMERA FEED */}
      <CameraView 
        style={StyleSheet.absoluteFill} 
        facing={facing}
        enableTorch={flash === 'on'}
      />

      {/* 2. UI OVERLAY */}
      <View style={styles.overlay}>
            
            {/* Top Bar */}
            <LinearGradient colors={['rgba(0,0,0,0.7)', 'transparent']} style={styles.topGradient}>
                <View style={[styles.topBar, { marginTop: insets.top }]}>
                    <Pressable onPress={() => router.back()} style={styles.iconBtn}>
                        <X size={24} color="#FFF" />
                    </Pressable>

                    <View style={styles.statusPill}>
                        <View style={styles.statusDot} />
                        <Text style={styles.statusText}>READY TO SCAN</Text>
                    </View>

                    <Pressable onPress={toggleFlash} style={styles.iconBtn}>
                        {flash === 'on' ? <Zap size={24} color="#eab308" fill="#eab308" /> : <ZapOff size={24} color="#FFF" />}
                    </Pressable>
                </View>
            </LinearGradient>

            {/* Center Scanner */}
            <View style={styles.centerArea} pointerEvents="none">
                <ScannerLaser />
                <FocusReticle />
                <View style={styles.hintBox}>
                    <Text style={styles.hintText}>Align subject in frame</Text>
                </View>
            </View>

            {/* Bottom Controls */}
            <LinearGradient colors={['transparent', 'rgba(0,0,0,0.8)', '#000']} style={styles.bottomGradient}>
                <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 20 }]}>
                    
                    {/* Gallery / Recent */}
                    <Pressable style={styles.secondaryBtn}>
                        <ImageIcon size={24} color="#FFF" />
                    </Pressable>

                    {/* Shutter Button */}
                    <TouchableOpacity onPress={takePicture} activeOpacity={1}>
                        <View style={styles.shutterOuter}>
                             <Animated.View style={[styles.shutterInner, shutterStyle]}>
                                 <View style={styles.shutterCore} />
                             </Animated.View>
                        </View>
                    </TouchableOpacity>

                    {/* Flip Camera */}
                    <Pressable onPress={toggleCamera} style={styles.secondaryBtn}>
                        <RotateCcw size={24} color="#FFF" />
                    </Pressable>

                </View>
                
                {/* Mode Text */}
                <Text style={styles.modeText}>AI SCANNER MODE</Text>
            </LinearGradient>

      </View>
    </View>
  );
}

// --- STYLES ---

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  permText: { color: '#FFF', fontSize: 16, marginBottom: 20 },
  permBtn: { backgroundColor: '#eab308', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 100 },
  permBtnText: { color: '#000', fontWeight: 'bold' },

  overlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'space-between' },
  
  // Top Bar
  topGradient: { height: 120, justifyContent: 'flex-start' },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingTop: 10 },
  iconBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(0,0,0,0.3)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  
  statusPill: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(234, 179, 8, 0.3)' },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#eab308', marginRight: 8 },
  statusText: { color: '#eab308', fontSize: 12, fontWeight: '800', letterSpacing: 1 },

  // Center Scanner
  centerArea: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  
  reticleContainer: { width: 280, height: 280, position: 'relative' },
  corner: { position: 'absolute', width: 24, height: 24, borderColor: '#FFF', borderWidth: 3 },
  tl: { top: 0, left: 0, borderRightWidth: 0, borderBottomWidth: 0, borderTopLeftRadius: 4 },
  tr: { top: 0, right: 0, borderLeftWidth: 0, borderBottomWidth: 0, borderTopRightRadius: 4 },
  bl: { bottom: 0, left: 0, borderRightWidth: 0, borderTopWidth: 0, borderBottomLeftRadius: 4 },
  br: { bottom: 0, right: 0, borderLeftWidth: 0, borderTopWidth: 0, borderBottomRightRadius: 4 },
  crosshair: { position: 'absolute', top: '50%', left: '50%', width: 10, height: 10, marginLeft: -5, marginTop: -5, borderWidth: 1, borderColor: 'rgba(255,255,255,0.5)' },

  laserContainer: { position: 'absolute', top: '50%', marginTop: -140, height: 280, width: 280, overflow: 'hidden' },
  laserLine: { width: '100%', height: 2, shadowColor: '#eab308', shadowOpacity: 1, shadowRadius: 10, elevation: 5 },

  hintBox: { marginTop: 40, backgroundColor: 'rgba(0,0,0,0.4)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 100 },
  hintText: { color: '#FFF', fontSize: 14, fontWeight: '600', letterSpacing: 0.5 },

  // Bottom Controls
  bottomGradient: { height: 180, justifyContent: 'flex-end', paddingBottom: 20 },
  bottomBar: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingHorizontal: 20 },
  
  secondaryBtn: { width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' },
  
  shutterOuter: { width: 84, height: 84, borderRadius: 42, borderWidth: 4, borderColor: '#FFF', alignItems: 'center', justifyContent: 'center' },
  shutterInner: { width: 70, height: 70, borderRadius: 35, backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center' },
  shutterCore: { width: 62, height: 62, borderRadius: 31, backgroundColor: '#eab308', borderWidth: 2, borderColor: '#dca107' },

  modeText: { color: '#eab308', textAlign: 'center', fontSize: 10, fontWeight: '800', letterSpacing: 2, position: 'absolute', bottom: 10, width: '100%', opacity: 0.8 },
});
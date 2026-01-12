import { BlurView } from "expo-blur";
import { CameraView, useCameraPermissions } from 'expo-camera';
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from 'expo-router';
import {
  Image as ImageIcon,
  RotateCcw,
  Scan,
  X,
  Zap,
  ZapOff
} from "lucide-react-native";
import { useEffect, useState } from 'react';
import {
  Dimensions,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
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

const { width, height } = Dimensions.get('window');

// --- Components ---

const HUDCorner = ({ className, style }: { className?: string, style?: any }) => (
  <View 
    className={`absolute w-6 h-6 border-white/40 ${className}`} 
    style={[style, { borderTopWidth: 2, borderLeftWidth: 2 }]} 
  />
);

const ScannerLaser = () => {
    // We wrap the animated transform in a parent view to avoid layout conflicts
    const translateY = useSharedValue(0);
    
    useEffect(() => {
        translateY.value = withRepeat(
            withSequence(
                withTiming(300, { duration: 2000, easing: Easing.linear }),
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
        <View className="absolute top-[20%] left-10 right-10 h-[350px] overflow-hidden">
             <Animated.View 
                style={[animatedStyle]} 
                className="w-full h-[2px] bg-yellow-500/80 shadow-[0_0_15px_rgba(234,179,8,0.8)]" 
            />
        </View>
    );
};

export default function CaptureScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<'back' | 'front'>('back');
  const [flash, setFlash] = useState<'on' | 'off'>('off');
  
  // Shutter Animation State
  const shutterScale = useSharedValue(1);

  useEffect(() => {
    if (!permission) {
        requestPermission();
    }
  }, []);

  const toggleCamera = () => {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  };

  const toggleFlash = () => {
    setFlash(current => (current === 'off' ? 'on' : 'off'));
  };

  const takePicture = () => {
    // 1. Trigger haptic visual (Scale down then up)
    shutterScale.value = withSequence(
        withSpring(0.8),
        withSpring(1)
    );

    console.log("Snap!");
    
    // 2. Navigate to AI Engine after brief delay
    setTimeout(() => {
        router.push('/engine');
    }, 500);
  };

  // Animated Style for Shutter Button
  const shutterAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: shutterScale.value }]
  }));

  if (!permission) return <View className="flex-1 bg-black" />;

  if (!permission.granted) {
    return (
      <View className="flex-1 bg-black justify-center items-center px-6">
        <Text className="text-white text-center mb-4">Camera access required for analysis.</Text>
        <Pressable onPress={requestPermission} className="bg-yellow-500 px-6 py-3 rounded-full">
            <Text className="font-bold text-black">Grant Access</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-black">
      {/* LAYER 1: The Camera View (Background) */}
      <CameraView 
        style={StyleSheet.absoluteFill} 
        facing={facing}
        enableTorch={flash === 'on'}
      />

      {/* LAYER 2: The HUD Overlay (Foreground) 
          pointerEvents="box-none" ensures clicks pass through empty areas to the camera 
      */}
      <View style={StyleSheet.absoluteFill} className="z-10" pointerEvents="box-none">
            
            {/* Top Gradient */}
            <LinearGradient colors={['rgba(0,0,0,0.6)', 'transparent']} className="absolute top-0 left-0 right-0 h-32" />
            
            {/* --- Header Controls --- */}
            <View style={{ paddingTop: insets.top + 10 }} className="px-6 flex-row justify-between items-start">
                <Pressable 
                    onPress={() => router.back()}
                    className="w-10 h-10 rounded-full bg-black/40 border border-white/10 items-center justify-center backdrop-blur-md"
                >
                    <X size={20} color="white" />
                </Pressable>

                <BlurView intensity={20} className="px-4 py-1.5 rounded-full border border-yellow-500/30 overflow-hidden flex-row items-center space-x-2 bg-black/30">
                    <View className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-pulse" />
                    <Text className="text-yellow-500 text-[10px] font-bold uppercase tracking-widest">AI Vision Active</Text>
                </BlurView>

                <Pressable 
                    onPress={toggleFlash}
                    className="w-10 h-10 rounded-full bg-black/40 border border-white/10 items-center justify-center backdrop-blur-md"
                >
                    {flash === 'on' ? <Zap size={20} color="#eab308" /> : <ZapOff size={20} color="white" />}
                </Pressable>
            </View>

            {/* --- Central Scanner --- */}
            <View className="flex-1 justify-center items-center" pointerEvents="none">
                {/* Laser Line */}
                <ScannerLaser />

                {/* Focus Bracket */}
                <View className="w-[280px] h-[350px] relative opacity-80">
                    <HUDCorner className="top-0 left-0 border-t-yellow-500 border-l-yellow-500" />
                    <HUDCorner className="top-0 right-0 rotate-90" />
                    <HUDCorner className="bottom-0 left-0 -rotate-90" />
                    <HUDCorner className="bottom-0 right-0 rotate-180 border-t-yellow-500 border-l-yellow-500" />
                    
                    <View className="absolute inset-0 justify-center items-center opacity-30">
                        <Scan size={40} color="white" strokeWidth={1} />
                    </View>

                    {/* Data Tags */}
                    <View className="absolute right-[-40] top-10 space-y-2">
                        <View className="bg-black/40 px-2 py-1 rounded border-l-2 border-green-500">
                             <Text className="text-green-500 text-[8px] font-mono">ISO 800</Text>
                        </View>
                        <View className="bg-black/40 px-2 py-1 rounded border-l-2 border-yellow-500">
                             <Text className="text-yellow-500 text-[8px] font-mono">f/1.8</Text>
                        </View>
                    </View>
                </View>
                
                <Text className="text-white/60 text-xs font-medium mt-8 tracking-widest bg-black/20 px-4 py-1 rounded-full overflow-hidden">
                    Align object within frame
                </Text>
            </View>

            {/* --- Bottom Controls --- */}
            <View className="pb-10 pt-6 px-8 relative">
                {/* Background Gradient for Controls */}
                <LinearGradient 
                    colors={['transparent', 'rgba(0,0,0,0.8)', 'black']} 
                    className="absolute inset-0"
                />

                <View className="flex-row justify-between items-center">
                    {/* Gallery Button */}
                    <Pressable className="w-12 h-12 rounded-2xl bg-zinc-900/50 border border-white/10 items-center justify-center overflow-hidden">
                        <ImageIcon size={20} color="white" />
                    </Pressable>

                    {/* Shutter Button */}
                    <TouchableOpacity 
                        onPress={takePicture}
                        activeOpacity={1} // We handle animation manually
                    >
                        <View className="w-20 h-20 rounded-full border-4 border-white/20 items-center justify-center">
                             <Animated.View 
                                style={shutterAnimatedStyle}
                                className="w-16 h-16 rounded-full bg-white items-center justify-center border-4 border-black"
                             >
                                 <View className="w-14 h-14 rounded-full bg-yellow-500 border-2 border-black/10" />
                             </Animated.View>
                        </View>
                    </TouchableOpacity>

                    {/* Flip Camera */}
                    <Pressable 
                        onPress={toggleCamera}
                        className="w-12 h-12 rounded-2xl bg-zinc-900/50 border border-white/10 items-center justify-center"
                    >
                        <RotateCcw size={20} color="white" />
                    </Pressable>
                </View>
            </View>
      </View>
    </View>
  );
}
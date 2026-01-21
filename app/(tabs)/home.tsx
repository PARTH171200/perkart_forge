import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
  Activity,
  ArrowUpRight,
  Bell,
  Building2,
  Camera,
  Car,
  Cpu,
  Factory,
  Leaf,
  MoreHorizontal,
  Scan,
  Zap
} from "lucide-react-native";
import React, { useEffect } from "react";
import {
  Dimensions,
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  View
} from "react-native";
import Animated, {
  Easing,
  FadeInDown,
  FadeInRight,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Defs, Path, Pattern, Rect } from "react-native-svg";
import { getUserDetails } from "../services/api";

const { width } = Dimensions.get('window');
// const [userName, setUserName] = React.useState<string>("Loading...");

// --- 1. VISUAL ASSETS ---

const GridBackground = () => (
  <View className="absolute inset-0 z-0">
    <LinearGradient colors={['#000000', '#0a0a0a', '#101015']} style={{ flex: 1 }} />
    <Svg height="100%" width="100%" style={{ opacity: 0.15 }}>
      <Defs>
        <Pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <Path d="M 40 0 L 0 0 0 40" fill="none" stroke="#eab308" strokeWidth="0.5" />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#grid)" />
    </Svg>
    <LinearGradient
      colors={['#000', 'transparent', '#000']}
      style={{ position: 'absolute', inset: 0 }}
      locations={[0, 0.5, 1]}
    />
  </View>
);

const HUDCorner = ({ className, color = "border-yellow-500/50" }: { className?: string, color?: string }) => (
  <View className={`absolute w-4 h-4 ${color} ${className}`} style={{ borderTopWidth: 2, borderLeftWidth: 2 }} />
);

// --- 2. SUB-COMPONENTS ---

// The "Lens" Scanner Animation
const ScannerOverlay = () => {
  const scanY = useSharedValue(0);

  useEffect(() => {
    scanY.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2500, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: 0 }) // Reset instantly
      ),
      -1,
      false
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    top: interpolate(scanY.value, [0, 1], [0, 280]), // Adjust based on card height
    opacity: interpolate(scanY.value, [0, 0.1, 0.9, 1], [0, 1, 1, 0]),
  }));

  return (
    <Animated.View style={[animatedStyle, { position: 'absolute', left: 0, right: 0, zIndex: 20 }]}>
      <LinearGradient
        colors={['transparent', 'rgba(234, 179, 8, 0.6)', 'transparent']}
        style={{ height: 2 }}
      />
      <LinearGradient
        colors={['transparent', 'rgba(234, 179, 8, 0.2)', 'transparent']}
        style={{ height: 40, marginTop: -40 }}
      />
    </Animated.View>
  );
};

// Category "Data Chip"
const SectorChip = ({ item, index, onPress }: any) => {
  return (
    <Animated.View 
      entering={FadeInRight.delay(300 + (index * 100)).springify()}
      className="mr-4"
    >
      <Pressable 
        onPress={() => {
            Haptics.selectionAsync();
            onPress();
        }}
        className="w-28 h-32 rounded-2xl overflow-hidden active:opacity-90"
      >
        <BlurView intensity={20} tint="dark" className="flex-1 p-3 justify-between border border-white/10 bg-zinc-900/50">
            {/* Header Icon */}
            <View className="flex-row justify-between items-start">
                <View className="w-8 h-8 rounded-lg items-center justify-center bg-zinc-800/80">
                    <item.icon size={16} color={item.color} />
                </View>
                <View className="w-1.5 h-1.5 rounded-full bg-zinc-700" />
            </View>
            
            {/* Text Info */}
            <View>
                <Text className="text-zinc-500 text-[10px] font-mono mb-1">SEC-{index + 1}0</Text>
                <Text className="text-white font-semibold text-xs leading-4">{item.name}</Text>
            </View>

            {/* Decorative Bar */}
            <View className="h-1 w-full bg-zinc-800 rounded-full overflow-hidden mt-2">
                <View className="h-full w-[40%] bg-zinc-600" style={{ backgroundColor: item.color }} />
            </View>
        </BlurView>
      </Pressable>
    </Animated.View>
  );
};

// --- 3. MAIN SCREEN ---

export default function Home() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const TAB_BAR_HEIGHT = 85; 
  const [userName, setUserName] = React.useState<string>("Loading...");
  useEffect(() => {
    const loadUser = async () => {
      try {
        const user = await getUserDetails();
        setUserName(user.name); // must match backend field
      } catch (err) {
        console.log("User fetch failed:", err);
      }
    };

    loadUser();
  }, []);

  // Pulse animation for the FAB
  const pulseScale = useSharedValue(1);
  useEffect(() => {
    pulseScale.value = withRepeat(
      withSequence(withTiming(1.1, { duration: 1000 }), withTiming(1, { duration: 1000 })),
      -1, true
    );
  }, []);
  const fabStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulseScale.value }] }));

  const categories = [
    { name: "Infrastructure", icon: Building2, color: "#3b82f6", path: "/category/infrastructure" },
    { name: "Industrial", icon: Factory, color: "#a855f7", path: "/category/industrial" },
    { name: "Transport", icon: Car, color: "#22c55e", path: "/category/transport" },
    { name: "Environment", icon: Leaf, color: "#f97316", path: "/category/environment" },
    { name: "Energy", icon: Zap, color: "#eab308", path: "/category/energy" }
  ];

  return (
    <View className="flex-1 bg-black">
      <StatusBar barStyle="light-content" />
      <GridBackground />

      {/* Main Content */}
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: TAB_BAR_HEIGHT + 100 }}
        className="z-10"
      >
        
        {/* --- 1. COMMAND BAR (Header) --- */}
        <Animated.View 
          entering={FadeInDown.delay(100).springify()}
          style={{ paddingTop: insets.top + 10 }} 
          className="px-6 flex-row justify-between items-center mb-8"
        >
          <View className="flex-row items-center space-x-3">
             {/* Profile Avatar */}
            <View className="w-11 h-11 rounded-xl overflow-hidden border border-yellow-500/30 p-0.5">
               <Image 
                 source={{ uri: 'https://github.com/shadcn.png' }} 
                 className="w-full h-full rounded-[10px] bg-zinc-800"
               />
            </View>
            <View>
              <Text className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest">Operator</Text>
              {/* <Text className="text-white text-lg font-bold">Webora Admin</Text>
               */}
               <Text className="text-white text-lg font-bold">
                {userName}
              </Text>
            </View>
          </View>
          
          <View className="flex-row space-x-3">
             <View className="h-10 px-3 rounded-full bg-zinc-900/80 border border-zinc-800 items-center justify-center flex-row space-x-2">
                 <View className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                 <Text className="text-zinc-400 text-xs font-mono">ONLINE</Text>
             </View>
             <Pressable 
                onPress={() => router.push('/notifications')}
                className="w-10 h-10 rounded-full bg-zinc-900/80 border border-zinc-800 items-center justify-center"
             >
                <Bell size={18} color="white" />
                <View className="absolute top-2.5 right-3 w-1.5 h-1.5 bg-yellow-500 rounded-full" />
             </Pressable>
          </View>
        </Animated.View>

        {/* --- 2. MAIN VIEWFINDER (Hero) --- */}
        <Animated.View entering={FadeInDown.delay(200).springify()} className="px-5 mb-10">
          <View className="relative w-full aspect-[4/3] rounded-[32px] overflow-hidden bg-zinc-900 border border-white/10 shadow-2xl shadow-black">
            
            {/* Background Image */}
            <Image 
              source={require("../../assets/images/hero.jpg")} 
              className="absolute w-full h-full opacity-60"
              resizeMode="cover"
            />
            
            {/* Scanning Laser Animation */}
            <ScannerOverlay />

            {/* Gradient Overlay */}
            <LinearGradient
              colors={['rgba(0,0,0,0.1)', 'rgba(0,0,0,0.8)', '#000']}
              locations={[0, 0.6, 1]}
              className="absolute inset-0"
            />

            {/* HUD Elements */}
            <View className="absolute top-5 left-5 right-5 flex-row justify-between items-center">
                <View className="bg-black/40 px-3 py-1 rounded-full border border-white/10 backdrop-blur-md">
                   <Text className="text-yellow-500 text-[10px] font-mono">LIDAR: ACTIVE</Text>
                </View>
                <Scan size={20} color="rgba(255,255,255,0.7)" />
            </View>

            {/* Hero Text & Button */}
            <View className="absolute bottom-0 w-full p-6">
              <View className="flex-row items-center space-x-2 mb-2">
                 <Cpu size={14} color="#eab308" />
                 <Text className="text-yellow-500 text-[10px] font-bold tracking-[3px] uppercase">
                    Detection System
                 </Text>
              </View>
              
              <Text className="text-white text-3xl font-light leading-tight mb-6">
                Start a new <Text className="font-bold">analysis scan.</Text>
              </Text>

              <Pressable onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  router.push("/capture");
              }}>
                <BlurView intensity={30} tint="light" className="rounded-2xl border border-white/20 overflow-hidden">
                    <LinearGradient
                        colors={['rgba(255,255,255,0.15)', 'rgba(255,255,255,0.05)']}
                        className="px-5 py-4 flex-row items-center justify-between"
                    >
                        <View>
                            <Text className="text-white font-bold text-base">Initialize Scanner</Text>
                            <Text className="text-zinc-300 text-xs">AI Detection Ready</Text>
                        </View>
                        <View className="w-10 h-10 bg-yellow-500 rounded-xl items-center justify-center">
                            <ArrowUpRight size={22} color="black" />
                        </View>
                    </LinearGradient>
                </BlurView>
              </Pressable>
            </View>

            {/* Tech Corners */}
            <HUDCorner className="top-4 left-4 border-t border-l" />
            <HUDCorner className="top-4 right-4 border-t border-r rotate-90" />
            <HUDCorner className="bottom-4 left-4 border-b border-l -rotate-90" />
            <HUDCorner className="bottom-4 right-4 border-b border-r rotate-180" />
          </View>
        </Animated.View>

        {/* --- 3. SECTOR GRID (Categories) --- */}
        <View className="mb-8">
          <View className="px-6 flex-row justify-between items-center mb-5">
            <Text className="text-zinc-400 text-xs font-bold uppercase tracking-widest">Active Sectors</Text>
            <MoreHorizontal size={20} color="#52525b" />
          </View>
          
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false} 
            contentContainerStyle={{ paddingHorizontal: 24 }}
            className="overflow-visible"
          >
            {categories.map((item, idx) => (
              <SectorChip 
                key={idx} 
                item={item} 
                index={idx} 
                onPress={() => router.push(item.path as any)} 
              />
            ))}
          </ScrollView>
        </View>

        {/* --- 4. SYSTEM STATUS (Recent Logs) --- */}
        <Animated.View entering={FadeInDown.delay(500)} className="px-6">
           <Text className="text-zinc-400 text-xs font-bold uppercase tracking-widest mb-4">System Activity</Text>
           
           <View className="w-full bg-zinc-900/30 border border-zinc-800 rounded-[24px] p-5">
                {/* Header of Card */}
                <View className="flex-row justify-between items-center mb-4">
                    <View className="flex-row items-center space-x-2">
                        <Activity size={16} color="#eab308" />
                        <Text className="text-white font-semibold text-sm">Real-time Feed</Text>
                    </View>
                    <View className="px-2 py-1 bg-zinc-800 rounded-md">
                         <Text className="text-zinc-400 text-[10px] font-mono">IDLE</Text>
                    </View>
                </View>

                {/* Content */}
                <View className="flex-row items-center space-x-4">
                    <View className="w-12 h-12 rounded-full border-2 border-zinc-800 items-center justify-center border-dashed">
                         <View className="w-2 h-2 rounded-full bg-zinc-600" />
                    </View>
                    <View>
                        <Text className="text-zinc-300 font-medium text-sm">No anomalies detected</Text>
                        <Text className="text-zinc-500 text-xs">System is running normally.</Text>
                    </View>
                </View>
           </View>
        </Animated.View>

      </ScrollView>

      {/* --- 5. FLOATING SCAN BUTTON (FAB) --- */}
      <Animated.View 
        style={[fabStyle, { bottom: TAB_BAR_HEIGHT + 24 }]}
        className="absolute right-6 z-50"
      >
        <Pressable 
            onPress={() => {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                router.push("/capture");
            }}
            className="w-16 h-16 rounded-full bg-yellow-500 items-center justify-center shadow-2xl shadow-yellow-500/40 border-2 border-white/20"
        >
            <Camera size={28} color="#000" strokeWidth={2} />
        </Pressable>
      </Animated.View>

    </View>
  );
}
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
  ArrowUpRight,
  Bell,
  Building2,
  Camera,
  Car,
  Factory,
  Headphones,
  MoreHorizontal,
  Scan
} from "lucide-react-native";
import { useEffect } from "react";
import { Dimensions, Image, Pressable, ScrollView, Text, View } from "react-native";
import Animated, {
  FadeInDown,
  FadeInRight,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width } = Dimensions.get('window');

// Technical "HUD" Corner Component
const HUDCorner = ({ className, color = "border-white/20" }: { className?: string, color?: string }) => (
  <View className={`absolute w-3 h-3 ${color} ${className}`} 
    style={{ borderTopWidth: 1, borderLeftWidth: 1 }} 
  />
);

export default function Home() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  
  // Adjusted Bottom Padding to account for your Tab Bar (approx 80px)
  const TAB_BAR_HEIGHT = 85; 

  const pulseScale = useSharedValue(1);
  useEffect(() => {
    pulseScale.value = withRepeat(
      withSequence(
        withTiming(1.05, { duration: 1500 }),
        withTiming(1, { duration: 1500 })
      ),
      -1,
      true
    );
  }, []);

  const animatedCameraStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  // UPDATED: Added 'path' to each category to enable navigation
  const categories = [
    { 
      name: "Infrastructure", 
      icon: Building2, 
      color: "#3b82f6", 
      path: "/category/infrastructure" 
    },
    { 
      name: "Industrial", 
      icon: Factory, 
      color: "#a855f7", 
      path: "/category/industrial" // Ensure you create app/category/industrial.tsx
    },
    { 
      name: "Transport", 
      icon: Car, 
      color: "#22c55e", 
      path: "/category/transport" // Ensure you create app/transport.tsx
    },
    {
      name: "Environment", 
      icon: Factory, 
      color: "#f97316",
      path: "/category/environment" // Ensure you create app/category/environment.tsx
    },
    {
      name: "Energy", 
      icon: Scan, 
      color: "#eab308",
      path: "/category/energy" // Ensure you create app/category/energy.tsx
    }
  ];

  return (
    <View className="flex-1 bg-black">
      {/* 1. Background Atmosphere */}
      <View className="absolute inset-0 z-0">
        <LinearGradient
          colors={['#000000', '#121212', '#000000']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="flex-1"
        />
        {/* Adjusted blurs to be less intrusive */}
        <View className="absolute top-[-100] right-[-100] w-[300] h-[300] bg-yellow-600/10 rounded-full blur-[80px]" />
        <View className="absolute bottom-[100] left-[-50] w-[250] h-[250] bg-blue-900/10 rounded-full blur-[60px]" />
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        // Increased padding to ensure content scrolls above the floating buttons
        contentContainerStyle={{ paddingBottom: TAB_BAR_HEIGHT + 100 }}
        className="z-10"
      >
        {/* --- Header Section --- */}
        <Animated.View 
          entering={FadeInDown.delay(100).springify()}
          style={{ paddingTop: insets.top + 10 }} 
          className="px-6 flex-row justify-between items-center mb-6"
        >
          <View className="flex-row items-center space-x-3">
            <View className="w-10 h-10 rounded-xl overflow-hidden border border-white/10">
               <LinearGradient colors={['#3f3f46', '#27272a']} className="w-full h-full items-center justify-center">
                 <Text className="text-white font-bold text-sm">WA</Text>
               </LinearGradient>
            </View>
            <View>
              <Text className="text-zinc-500 text-[10px] uppercase tracking-widest font-semibold">Welcome Back</Text>
              <Text className="text-white text-base font-bold">Webora Admin</Text>
            </View>
          </View>
          
          <View className="flex-row space-x-3">
             {/* Support Button moved to header for cleaner UI */}
            <Pressable className="w-10 h-10 rounded-full bg-zinc-900/80 border border-zinc-800 items-center justify-center">
                <Headphones size={18} color="#eab308" />
            </Pressable>
            <Pressable 
    onPress={() => router.push('/notifications')}
    className="w-10 h-10 rounded-full bg-zinc-900/80 border border-zinc-800 items-center justify-center"
>
    <Bell size={18} color="white" />
    <View className="absolute top-2 right-2.5 w-1.5 h-1.5 bg-red-500 rounded-full" />
</Pressable>
          </View>
        </Animated.View>

        {/* --- Hero Section --- */}
        <Animated.View entering={FadeInDown.delay(200).springify()} className="px-5 mb-8">
          {/* Holographic Card */}
          <View className="h-[360px] w-full rounded-[32px] overflow-hidden border border-white/10 relative shadow-2xl bg-zinc-900">
            <Image 
              source={require("../../assets/images/hero.jpg")} 
              className="absolute w-full h-full"
              style={{ opacity: 0.8 }} 
              resizeMode="cover"
            />
            
            {/* Improved Gradient for text readability */}
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.6)', 'rgba(0,0,0,0.95)']}
              locations={[0, 0.5, 1]}
              className="absolute inset-0"
            />

            {/* Top HUD Elements */}
            <View className="absolute top-5 left-5 right-5 flex-row justify-between items-start">
                <BlurView intensity={20} className="overflow-hidden rounded-full border border-white/10">
                    <View className="px-3 py-1.5 bg-black/30 flex-row items-center space-x-2">
                        <View className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                        <Text className="text-white/90 text-[10px] font-bold tracking-widest uppercase">System Online</Text>
                    </View>
                </BlurView>
                <Scan size={20} color="rgba(255,255,255,0.6)" />
            </View>

            {/* Main Action Area */}
            <View className="absolute bottom-0 w-full p-6">
              <Text className="text-yellow-500 text-[10px] font-bold tracking-[4px] uppercase mb-2">
                Ai Detection
              </Text>
              <Text className="text-white text-3xl font-light leading-tight mb-6">
                What did you{"\n"}<Text className="font-bold">detect today?</Text>
              </Text>

              {/* The Primary Button */}
              <Pressable 
                onPress={() => router.push("/capture")}
                className="active:opacity-90"
              >
                <BlurView intensity={40} tint="light" className="overflow-hidden rounded-2xl border border-white/20">
                    <LinearGradient
                        colors={['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.05)']}
                        className="px-6 py-4 flex-row items-center justify-between"
                    >
                        <View>
                            <Text className="text-white font-semibold text-lg">Initiate Scan</Text>
                            <Text className="text-zinc-300 text-xs">Capture anomalies instantly</Text>
                        </View>
                        <View className="w-10 h-10 bg-yellow-500 rounded-full items-center justify-center shadow-lg shadow-yellow-500/20">
                            <ArrowUpRight size={20} color="black" strokeWidth={2.5} />
                        </View>
                    </LinearGradient>
                </BlurView>
              </Pressable>
            </View>
            
            {/* Corners */}
            <HUDCorner className="top-4 left-4 border-t border-l" />
            <HUDCorner className="top-4 right-4 border-t border-r rotate-90" />
            <HUDCorner className="bottom-4 left-4 border-b border-l -rotate-90" />
            <HUDCorner className="bottom-4 right-4 border-b border-r rotate-180" />
          </View>
        </Animated.View>

        {/* --- Categories (Updated with Navigation) --- */}
        <View className="px-6 mb-8">
          <View className="flex-row justify-between items-center mb-5">
            <Text className="text-zinc-400 text-xs font-bold uppercase tracking-widest">Active Sectors</Text>
            <MoreHorizontal size={20} color="#52525b" />
          </View>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="overflow-visible">
            {categories.map((item, idx) => (
              <Animated.View 
                key={idx}
                entering={FadeInRight.delay(300 + (idx * 100)).springify()}
                className="mr-3"
              >
                <Pressable 
                  // UPDATED: Navigate to the specific path
                  onPress={() => router.push(item.path as any)} 
                  className="w-32 h-28 bg-zinc-900 rounded-2xl border border-zinc-800 items-center justify-center p-3 relative overflow-hidden active:bg-zinc-800"
                >
                  <View className="w-10 h-10 rounded-full items-center justify-center mb-3" style={{ backgroundColor: `${item.color}15` }}>
                    <item.icon size={20} color={item.color} />
                  </View>
                  <Text 
                    className="text-zinc-300 font-medium text-xs text-center"
                    numberOfLines={1}
                    adjustsFontSizeToFit
                  >
                    {item.name}
                  </Text>
                </Pressable>
              </Animated.View>
            ))}
          </ScrollView>
        </View>

        {/* --- Recent Logs --- */}
        <Animated.View entering={FadeInDown.delay(500)} className="px-6">
           <Text className="text-zinc-400 text-xs font-bold uppercase tracking-widest mb-4">Recent Activity</Text>
           
           <View className="w-full bg-zinc-900/40 border border-dashed border-zinc-800 rounded-[24px] h-32 flex-row items-center justify-center space-x-3">
                <Scan size={20} color="#52525b" />
                <Text className="text-zinc-600 font-medium text-sm">No detection logs found</Text>
           </View>
        </Animated.View>

      </ScrollView>

      {/* --- Floating Action Button (FAB) --- */}
      <Animated.View 
        entering={FadeInDown.delay(800).springify()}
        style={[
            animatedCameraStyle,
            { bottom: TAB_BAR_HEIGHT + 20 }
        ]}
        className="absolute right-6 z-50"
      >
        <Pressable 
            onPress={() => router.push("/capture")}
            className="w-14 h-14 rounded-2xl bg-yellow-500 items-center justify-center shadow-lg shadow-yellow-500/20 border border-white/10"
        >
            <Camera size={24} color="black" strokeWidth={2} />
        </Pressable>
      </Animated.View>

    </View>
  );
}
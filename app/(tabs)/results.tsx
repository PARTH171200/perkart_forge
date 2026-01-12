import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from 'expo-router';
import {
  AlertTriangle,
  ArrowLeft,
  Cpu,
  FileText,
  Share2,
  TrendingUp
} from "lucide-react-native";
import React, { useEffect, useState } from 'react';
import {
  Dimensions,
  Image,
  Pressable,
  ScrollView,
  Share,
  Text,
  View
} from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  FadeInUp,
  Layout,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width } = Dimensions.get('window');

// --- Mock Data ---
const detectedSystem = {
    name: 'Overhead Power Grid',
    efficiency: 68,
    risk: 'High',
    issues: [
        'Weather vulnerability',
        'High maintenance frequency',
        'Safety hazard (Public)'
    ]
};

const alternatives = [
    {
        name: 'Subterranean Conduit',
        country: 'Netherlands',
        status: 'Proven',
        description: 'Weather-immune distribution reducing outages by 94%.',
        roi: '+12%',
        image: 'https://images.unsplash.com/photo-1619767886558-efdc259cde1a?q=80&w=400&auto=format&fit=crop'
    },
    {
        name: 'Smart Grid Mesh',
        country: 'Germany',
        status: 'Pilot',
        description: 'AI-driven load balancing and automated fault rerouting.',
        roi: '+28%',
        image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=400&auto=format&fit=crop'
    }
];

const tabs = [
    { id: 'overview', label: 'Analysis' },
    { id: 'alternatives', label: 'Solutions' },
    { id: 'opportunity', label: 'Report' }
];

// --- Components ---

const ScannerLine = () => {
    const translateY = useSharedValue(0);
    
    useEffect(() => {
        translateY.value = withRepeat(
            withSequence(
                withTiming(200, { duration: 2000, easing: Easing.linear }),
                withTiming(0, { duration: 0 }) // Reset instantly
            ),
            -1,
            false
        );
    }, []);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: translateY.value }]
    }));

    return (
        <Animated.View style={[animatedStyle]} className="absolute top-0 left-0 right-0 h-[2px] bg-yellow-500 z-20 shadow-[0_0_15px_rgba(234,179,8,0.8)]" />
    );
};

export default function ResultsScreen() {
  const [activeTab, setActiveTab] = useState('overview');
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const handleShare = async () => {
    try {
      await Share.share({
        message: 'Check out this analysis from Visual Forge!',
      });
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <View className="flex-1 bg-black">
      {/* Background */}
      <View className="absolute inset-0 z-0">
        <LinearGradient
          colors={['#000000', '#1c1917', '#000000']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="flex-1"
        />
        <View className="absolute top-[-100] right-[-100] w-[400] h-[400] bg-blue-900/10 rounded-full blur-[100px]" />
      </View>

      {/* --- Header --- */}
      <View style={{ paddingTop: insets.top + 10 }} className="px-6 pb-4 z-10">
        <View className="flex-row items-center justify-between mb-6">
            <Pressable onPress={() => router.back()} className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 items-center justify-center">
                <ArrowLeft size={20} color="white" />
            </Pressable>
            <Text className="text-white text-base font-bold uppercase tracking-widest">System Scan</Text>
            <Pressable onPress={handleShare} className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 items-center justify-center">
                <Share2 size={18} color="white" />
            </Pressable>
        </View>

        {/* Custom Tabs */}
        <View className="flex-row bg-zinc-900/50 p-1 rounded-2xl border border-white/5">
            {tabs.map((tab) => (
                <Pressable
                    key={tab.id}
                    onPress={() => setActiveTab(tab.id)}
                    className={`flex-1 py-3 rounded-xl items-center justify-center ${activeTab === tab.id ? 'bg-zinc-800 shadow-sm' : ''}`}
                >
                    <Text className={`text-xs font-bold ${activeTab === tab.id ? 'text-white' : 'text-zinc-500'}`}>
                        {tab.label}
                    </Text>
                </Pressable>
            ))}
        </View>
      </View>

      <ScrollView 
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {/* --- Image Scanner Section --- */}
        <Animated.View entering={FadeInDown.springify()} className="px-6 mb-8 mt-2">
            <View className="h-64 w-full rounded-[32px] overflow-hidden border border-zinc-800 relative bg-zinc-900">
                <Image 
                    source={{ uri: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?q=80&w=600&auto=format&fit=crop' }} 
                    className="w-full h-full"
                    style={{ resizeMode: 'cover', opacity: 0.8 }}
                />
                
                {/* Overlay UI */}
                <LinearGradient colors={['transparent', 'rgba(0,0,0,0.8)']} className="absolute inset-0" />
                
                <ScannerLine />

                <View className="absolute bottom-5 left-5 right-5 flex-row justify-between items-end">
                    <View>
                        <View className="flex-row items-center space-x-2 mb-1">
                            <View className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                            <Text className="text-red-500 text-[10px] font-bold uppercase tracking-widest">Detection Confirmed</Text>
                        </View>
                        <Text className="text-white text-xl font-bold">{detectedSystem.name}</Text>
                    </View>
                    <View className="bg-zinc-900/80 p-2 rounded-xl border border-white/10 backdrop-blur-md">
                        <Cpu size={24} color="#eab308" />
                    </View>
                </View>
            </View>
        </Animated.View>

        {/* --- Content Views --- */}
        <Animated.View layout={Layout.springify()} className="px-6">
            
            {activeTab === 'overview' && (
                <Animated.View entering={FadeInUp.springify()}>
                    {/* Metrics Grid */}
                    <View className="flex-row space-x-4 mb-6">
                        <View className="flex-1 bg-zinc-900/50 p-5 rounded-[24px] border border-zinc-800">
                            <Text className="text-zinc-500 text-[10px] font-bold uppercase mb-2">Efficiency</Text>
                            <View className="flex-row items-end">
                                <Text className="text-yellow-500 text-3xl font-bold">{detectedSystem.efficiency}</Text>
                                <Text className="text-yellow-500/50 text-sm font-bold mb-1">%</Text>
                            </View>
                            <View className="h-1 bg-zinc-800 rounded-full mt-3 overflow-hidden">
                                <View style={{ width: `${detectedSystem.efficiency}%` }} className="h-full bg-yellow-500" />
                            </View>
                        </View>

                        <View className="flex-1 bg-zinc-900/50 p-5 rounded-[24px] border border-zinc-800">
                            <Text className="text-zinc-500 text-[10px] font-bold uppercase mb-2">Risk Level</Text>
                            <Text className="text-red-500 text-3xl font-bold">{detectedSystem.risk}</Text>
                            <View className="mt-3 flex-row space-x-1">
                                <View className="h-1 w-4 bg-red-500 rounded-full" />
                                <View className="h-1 w-4 bg-red-500 rounded-full" />
                                <View className="h-1 w-4 bg-red-500 rounded-full" />
                                <View className="h-1 w-4 bg-zinc-800 rounded-full" />
                            </View>
                        </View>
                    </View>

                    {/* Diagnostics List */}
                    <View className="bg-zinc-900/30 rounded-[28px] border border-white/5 overflow-hidden">
                        <View className="px-6 py-4 border-b border-white/5 bg-zinc-900/50">
                            <Text className="text-white font-bold text-sm">System Diagnostics</Text>
                        </View>
                        <View className="p-6 space-y-4">
                            {detectedSystem.issues.map((issue, idx) => (
                                <View key={idx} className="flex-row items-center space-x-3">
                                    <View className="bg-red-500/10 p-1.5 rounded-full">
                                        <AlertTriangle size={14} color="#ef4444" />
                                    </View>
                                    <Text className="text-zinc-300 text-sm">{issue}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                </Animated.View>
            )}

            {activeTab === 'alternatives' && (
                <Animated.View entering={FadeInUp.springify()} className="space-y-4">
                    {alternatives.map((alt, idx) => (
                        <View key={idx} className="bg-zinc-900 rounded-[28px] overflow-hidden border border-zinc-800">
                             <View className="h-32 w-full relative">
                                <Image source={{ uri: alt.image }} className="w-full h-full absolute" style={{ resizeMode: 'cover', opacity: 0.6 }} />
                                <LinearGradient colors={['transparent', '#18181b']} className="absolute inset-0" />
                                <View className="absolute bottom-3 left-4 flex-row items-center space-x-2">
                                    <View className="bg-green-500/20 px-2 py-0.5 rounded border border-green-500/30">
                                        <Text className="text-green-500 text-[10px] font-bold uppercase">{alt.status}</Text>
                                    </View>
                                    <Text className="text-white font-bold">{alt.country}</Text>
                                </View>
                             </View>
                             
                             <View className="p-5 bg-[#18181b]">
                                <View className="flex-row justify-between items-start mb-2">
                                    <Text className="text-white text-lg font-bold">{alt.name}</Text>
                                    <Text className="text-green-400 font-bold">{alt.roi}</Text>
                                </View>
                                <Text className="text-zinc-400 text-sm leading-5">{alt.description}</Text>
                             </View>
                        </View>
                    ))}
                </Animated.View>
            )}

            {activeTab === 'opportunity' && (
                <Animated.View entering={FadeInUp.springify()}>
                    <View className="bg-gradient-to-br from-yellow-500/10 to-transparent p-6 rounded-[32px] border border-yellow-500/20 mb-6 relative overflow-hidden">
                        <View className="absolute right-[-20] top-[-20] w-32 h-32 bg-yellow-500/10 rounded-full blur-2xl" />
                        
                        <View className="flex-row items-center space-x-2 mb-4">
                            <TrendingUp size={20} color="#eab308" />
                            <Text className="text-yellow-500 font-bold uppercase tracking-widest text-xs">Market Intelligence</Text>
                        </View>
                        
                        <Text className="text-white text-3xl font-bold mb-2">$2.5T</Text>
                        <Text className="text-zinc-400 text-sm mb-6">Global infrastructure modernization market size by 2030.</Text>

                        <View className="bg-black/20 p-4 rounded-xl border border-white/5 mb-4">
                            <Text className="text-zinc-300 text-xs leading-5">
                                "Upgrading to subterranean conduits offers a projected <Text className="text-white font-bold">300% ROI</Text> over a 20-year lifecycle due to reduced maintenance."
                            </Text>
                        </View>
                    </View>

                    <Pressable className="w-full py-4 bg-yellow-500 rounded-2xl flex-row items-center justify-center space-x-2 shadow-lg shadow-yellow-500/20 active:bg-yellow-600">
                        <FileText size={20} color="black" />
                        <Text className="text-black font-bold text-base">Generate PDF Report</Text>
                    </Pressable>
                </Animated.View>
            )}

        </Animated.View>
      </ScrollView>
    </View>
  );
}
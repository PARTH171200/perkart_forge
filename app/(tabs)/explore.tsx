import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from 'expo-router';
import {
  AlertCircle,
  ArrowUpRight,
  FileText,
  Globe,
  Map as MapIcon,
  TrendingUp,
  Unlock
} from "lucide-react-native";
import React, { useState } from 'react';
import {
  Dimensions,
  Image,
  Pressable,
  ScrollView,
  Text,
  View
} from 'react-native';
import Animated, {
  FadeInDown,
  FadeInRight,
  FadeOut,
  Layout
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width } = Dimensions.get('window');

// --- Mock Data ---
const trendingItems = [
  {
    id: 1,
    title: 'Hydrogen Fuel Matrix',
    subtitle: 'Zero-Emission Heavy Transport',
    category: 'Energy',
    country: 'South Korea',
    image: 'https://images.unsplash.com/photo-1619767886558-efdc259cde1a?q=80&w=600&auto=format&fit=crop',
    stats: '+128% Growth'
  },
  {
    id: 2,
    title: 'Vertical Sky-Farms',
    subtitle: 'Autonomous Urban Agriculture',
    category: 'AgriTech',
    country: 'Singapore',
    image: 'https://images.unsplash.com/photo-1558444479-c8482933074c?q=80&w=600&auto=format&fit=crop',
    stats: 'Scalable'
  }
];

const expiredPatents = [
  { 
      id: 'US-8821-EXP',
      title: 'Solar Photovoltaic Layer', 
      year: '2003', 
      sector: 'Energy',
      desc: 'Method for increasing light absorption in thin-film cells.'
  },
  { 
      id: 'EP-9910-PUB',
      title: 'Nanofiltration Membrane', 
      year: '2005', 
      sector: 'Environment',
      desc: 'Low-pressure reverse osmosis composite for water purification.'
  },
];

const gaps = [
  { 
      sector: 'Urban Transport', 
      gap: 'Last-Mile Micro-Mobility', 
      priority: 'High',
      color: '#ef4444' // Red
  },
  { 
      sector: 'Waste Mgmt', 
      gap: 'Polymer Sorting Efficiency', 
      priority: 'Medium',
      color: '#eab308' // Yellow
  },
];

// --- Components ---

// 1. The "Blueprint" Background for Patents
const GridBackground = () => (
    <View className="absolute inset-0 opacity-10">
        <View className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
        {/* React Native doesn't support CSS grid simply, so we use a simple dashed border trick or image. 
            Here we simulate a grid with lines for the "Blueprint" look */}
        <View className="flex-1 border-r border-white/20 ml-10" />
        <View className="absolute top-10 left-0 right-0 h-[1px] bg-white/20" />
    </View>
);

export default function ExploreScreen() {
  const [activeFilter, setActiveFilter] = useState('trending');
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const filters = [
    { id: 'trending', label: 'Trending', icon: TrendingUp },
    { id: 'patents', label: 'Patents', icon: FileText },
    { id: 'gaps', label: 'Gaps', icon: AlertCircle },
    { id: 'heatmap', label: 'Heatmap', icon: MapIcon }
  ];

  return (
    <View className="flex-1 bg-black">
      {/* Background Atmosphere */}
      <View className="absolute inset-0 z-0">
        <LinearGradient
          colors={['#000000', '#09090b', '#000000']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="flex-1"
        />
        <View className="absolute top-[-50] left-[-50] w-[400] h-[400] bg-indigo-900/10 rounded-full blur-[100px]" />
        <View className="absolute bottom-[-50] right-[-50] w-[400] h-[400] bg-yellow-900/10 rounded-full blur-[100px]" />
      </View>

      {/* --- Header --- */}
      <View style={{ paddingTop: insets.top + 10 }} className="px-6 pb-2 z-10">
        <Animated.View entering={FadeInDown.duration(600)}>
            <View className="flex-row items-center space-x-2 mb-1">
                <Globe size={16} color="#eab308" />
                <Text className="text-yellow-500 text-[10px] font-bold uppercase tracking-[3px]">Global Discovery</Text>
            </View>
            <Text className="text-white text-4xl font-bold mb-6">Explore</Text>
        </Animated.View>
        
        {/* Custom Segmented Control */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          className="flex-row mb-2 overflow-visible"
          contentContainerStyle={{ paddingRight: 20 }}
        >
          {filters.map((filter, index) => (
            <Animated.View key={filter.id} entering={FadeInRight.delay(index * 100).springify()}>
                <Pressable
                onPress={() => setActiveFilter(filter.id)}
                className={`mr-3 px-4 py-3 rounded-2xl flex-row items-center space-x-2 border transition-all ${
                    activeFilter === filter.id 
                    ? 'bg-zinc-800 border-yellow-500/50' 
                    : 'bg-zinc-900/50 border-zinc-800'
                }`}
                >
                <filter.icon size={16} color={activeFilter === filter.id ? "#eab308" : "#71717a"} />
                <Text className={`text-sm font-semibold ${
                    activeFilter === filter.id ? 'text-white' : 'text-zinc-500'
                }`}>
                    {filter.label}
                </Text>
                </Pressable>
            </Animated.View>
          ))}
        </ScrollView>
      </View>

      <ScrollView 
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 120, paddingTop: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View layout={Layout.springify()}>
            
            {/* --- TRENDING VIEW --- */}
            {activeFilter === 'trending' && (
            <Animated.View entering={FadeInDown.springify()} exiting={FadeOut}>
                <View className="flex-row justify-between items-end mb-6">
                    <Text className="text-zinc-400 text-xs font-bold uppercase tracking-widest">Viral Innovations</Text>
                    <Text className="text-zinc-600 text-[10px]">Live Feed • Global</Text>
                </View>

                {trendingItems.map((item, index) => (
                <Pressable 
                    key={index}
                    onPress={() => router.push('/results')}
                    className="mb-8"
                >
                    <View className="h-[280px] w-full rounded-[32px] overflow-hidden bg-zinc-900 border border-white/10 relative shadow-2xl">
                        <Image source={{ uri: item.image }} className="absolute w-full h-full" style={{ resizeMode: 'cover' }} />
                        <LinearGradient 
                            colors={['transparent', 'rgba(0,0,0,0.8)', 'black']} 
                            className="absolute inset-0"
                            locations={[0.4, 0.8, 1]}
                        />
                        
                        {/* Floating Glass Badge */}
                        <View className="absolute top-4 right-4">
                            <BlurView intensity={30} tint="dark" className="px-3 py-1.5 rounded-full overflow-hidden border border-white/10 flex-row items-center space-x-1">
                                <TrendingUp size={12} color="#eab308" />
                                <Text className="text-white text-[10px] font-bold">{item.stats}</Text>
                            </BlurView>
                        </View>

                        <View className="absolute bottom-0 w-full p-6">
                            <View className="flex-row items-center mb-2 space-x-2">
                                <View className="bg-yellow-500 px-2 py-0.5 rounded-md">
                                    <Text className="text-black text-[10px] font-bold uppercase">{item.category}</Text>
                                </View>
                                <Text className="text-zinc-400 text-xs font-medium">{item.country}</Text>
                            </View>
                            <Text className="text-white text-2xl font-bold leading-tight mb-1">{item.title}</Text>
                            <Text className="text-zinc-400 text-sm">{item.subtitle}</Text>
                        </View>
                    </View>
                </Pressable>
                ))}
            </Animated.View>
            )}

            {/* --- PATENTS VIEW (Blueprints) --- */}
            {activeFilter === 'patents' && (
            <Animated.View entering={FadeInDown.springify()} exiting={FadeOut} className="space-y-4">
                <View className="bg-blue-900/10 border border-blue-500/20 p-4 rounded-2xl mb-2 flex-row items-start space-x-3">
                    <Unlock size={20} color="#60a5fa" />
                    <View className="flex-1">
                        <Text className="text-blue-400 font-bold text-sm mb-1">Public Domain Access</Text>
                        <Text className="text-blue-500/60 text-xs leading-4">These technologies have expired patents and are now available for commercial adaptation.</Text>
                    </View>
                </View>

                {expiredPatents.map((patent, index) => (
                <View key={index} className="bg-zinc-900 rounded-xl border border-zinc-800 relative overflow-hidden group">
                    {/* Decorative Grid Lines */}
                    <View className="absolute top-0 right-10 w-[1px] h-full bg-white/5" />
                    <View className="absolute top-10 left-0 w-full h-[1px] bg-white/5" />

                    <View className="p-5">
                        <View className="flex-row justify-between items-start mb-4">
                            <View className="bg-zinc-800 px-2 py-1 rounded border border-zinc-700">
                                <Text className="text-zinc-400 text-[10px] font-mono">{patent.id}</Text>
                            </View>
                            <Text className="text-zinc-600 text-[10px] font-mono">EXP: {patent.year}</Text>
                        </View>
                        
                        <Text className="text-white font-mono text-lg mb-2">{patent.title}</Text>
                        <Text className="text-zinc-500 text-xs mb-4 leading-5">{patent.desc}</Text>
                        
                        <Pressable className="flex-row items-center justify-end space-x-1">
                            <Text className="text-yellow-500 text-xs font-bold uppercase tracking-wider">Access Blueprint</Text>
                            <ArrowUpRight size={14} color="#eab308" />
                        </Pressable>
                    </View>
                </View>
                ))}
            </Animated.View>
            )}

            {/* --- GAPS VIEW (Mission Briefs) --- */}
            {activeFilter === 'gaps' && (
            <Animated.View entering={FadeInDown.springify()} exiting={FadeOut}>
                 <Text className="text-zinc-400 text-xs font-bold uppercase tracking-widest mb-6">Market Opportunities</Text>
                {gaps.map((gap, index) => (
                <View key={index} className="bg-zinc-900 p-6 rounded-[24px] border border-zinc-800 mb-4 relative overflow-hidden">
                    {/* Status Bar Indicator */}
                    <View className="absolute left-0 top-0 bottom-0 w-1.5" style={{ backgroundColor: gap.color }} />
                    
                    <View className="flex-row justify-between items-start mb-2 pl-2">
                        <Text className="text-zinc-400 text-xs uppercase tracking-wider font-bold">{gap.sector}</Text>
                        <View className="px-2 py-1 rounded-md bg-zinc-800 border border-zinc-700">
                            <Text style={{ color: gap.color }} className="text-[10px] font-bold uppercase">{gap.priority} Priority</Text>
                        </View>
                    </View>
                    
                    <Text className="text-white text-xl font-medium pl-2 mb-4 w-3/4">{gap.gap}</Text>
                    
                    <Pressable className="bg-zinc-800 py-3 rounded-xl items-center border border-zinc-700 active:bg-zinc-700 ml-2">
                        <Text className="text-white text-sm font-semibold">Generate Solutions</Text>
                    </Pressable>
                </View>
                ))}
            </Animated.View>
            )}

            {/* --- HEATMAP VIEW (Holographic) --- */}
            {activeFilter === 'heatmap' && (
            <Animated.View entering={FadeInDown.springify()} exiting={FadeOut} className="space-y-6">
                {/* Simulated Holographic Map */}
                <View className="h-64 bg-zinc-900 rounded-[32px] overflow-hidden border border-zinc-800 relative items-center justify-center">
                    <Image 
                        source={{ uri: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=800&auto=format&fit=crop' }} 
                        className="absolute w-full h-full opacity-60" 
                    />
                    <LinearGradient colors={['rgba(0,0,0,0.2)', '#000000']} className="absolute inset-0" />
                    
                    {/* HUD Overlay */}
                    <View className="absolute inset-0 items-center justify-center">
                        <View className="w-40 h-40 rounded-full border border-yellow-500/30 items-center justify-center">
                             <View className="w-32 h-32 rounded-full border border-white/10 items-center justify-center animate-spin">
                                 <View className="w-2 h-2 bg-yellow-500 rounded-full absolute top-0" />
                             </View>
                        </View>
                        <View className="absolute bg-black/60 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10">
                            <Text className="text-white text-xs font-bold text-center">Global Density</Text>
                            <Text className="text-yellow-500 text-[10px] text-center tracking-widest">LIVE DATA</Text>
                        </View>
                    </View>
                </View>

                <View>
                    <Text className="text-white font-bold mb-4 text-lg">Top Innovation Hubs</Text>
                    {[
                        { c: 'Silicon Valley', p: '2.8M', col: '#3b82f6', i: 'USA' },
                        { c: 'Shenzhen', p: '2.1M', col: '#ef4444', i: 'CHN' },
                        { c: 'Tokyo', p: '1.5M', col: '#a855f7', i: 'JPN' }
                    ].map((hub, i) => (
                        <View key={i} className="flex-row justify-between items-center bg-zinc-900/40 p-4 rounded-2xl mb-2 border border-white/5">
                            <View className="flex-row items-center space-x-4">
                                <View className="w-10 h-10 rounded-full bg-zinc-800 items-center justify-center border border-zinc-700">
                                    <Text className="text-zinc-500 text-[10px] font-bold">{hub.i}</Text>
                                </View>
                                <View>
                                    <Text className="text-white font-bold">{hub.c}</Text>
                                    <View className="h-1 w-20 bg-zinc-800 rounded-full mt-1 overflow-hidden">
                                        <View style={{ width: `${80 - (i*20)}%`, backgroundColor: hub.col }} className="h-full" />
                                    </View>
                                </View>
                            </View>
                            <Text className="text-zinc-400 text-xs font-mono">{hub.p} patents</Text>
                        </View>
                    ))}
                </View>
            </Animated.View>
            )}

        </Animated.View>
      </ScrollView>
    </View>
  );
}
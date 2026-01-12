import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from 'expo-router';
import {
    AlertOctagon,
    ArrowLeft,
    ArrowUpRight,
    Container,
    Factory,
    MapPin,
    MoreHorizontal,
    TrendingUp,
    Wrench
} from "lucide-react-native";
import React, { useState } from 'react';
import {
    Image,
    Pressable,
    ScrollView,
    Text,
    View
} from 'react-native';
import Animated, {
    FadeInDown,
    FadeInRight,
    Layout
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// --- Mock Data ---
const sectorStats = [
    { label: "Production", value: "92.5%", icon: TrendingUp, color: "#22c55e" },
    { label: "Supply Chain", value: "Delayed", icon: Container, color: "#ef4444" },
    { label: "Maintenance", value: "14 Req", icon: Wrench, color: "#eab308" },
    { label: "Safety Incidents", value: "0", icon: AlertOctagon, color: "#3b82f6" },
];

const projects = [
    {
        id: "IND-4420",
        title: "Automated Assembly Line",
        location: "Sector 7 Plant",
        status: "Operational",
        date: "30m ago",
        image: "https://images.unsplash.com/photo-1565514020176-db793540e2f8?q=80&w=400&auto=format&fit=crop",
        type: "Automation"
    },
    {
        id: "MFG-1102",
        title: "Steel Refinery Unit",
        location: "East Industrial Zone",
        status: "Warning",
        date: "2h ago",
        image: "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?q=80&w=400&auto=format&fit=crop",
        type: "Heavy Industry"
    },
    {
        id: "LOG-9931",
        title: "Cargo Distribution Hub",
        location: "Port Authority",
        status: "Critical",
        date: "6h ago",
        image: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?q=80&w=400&auto=format&fit=crop",
        type: "Logistics"
    }
];

export default function IndustrialScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState('All');

  const ProjectCard = ({ item, index }: { item: typeof projects[0], index: number }) => (
    <Animated.View 
        entering={FadeInDown.delay(index * 100).springify()}
        layout={Layout.springify()}
        className="mb-4"
    >
        <Pressable 
            onPress={() => router.push('/results')}
            className="bg-zinc-900 border border-zinc-800 rounded-[24px] overflow-hidden flex-row"
        >
            {/* Image Section */}
            <View className="w-32 h-36 relative">
                <Image 
                    source={{ uri: item.image }} 
                    className="w-full h-full"
                    style={{ resizeMode: 'cover' }}
                />
                <LinearGradient 
                    colors={['transparent', 'rgba(0,0,0,0.6)']} 
                    className="absolute inset-0" 
                />
                <View className="absolute bottom-2 left-2 bg-black/60 px-2 py-1 rounded border border-white/10 backdrop-blur-md">
                    <Text className="text-[10px] text-white font-mono">{item.id}</Text>
                </View>
            </View>

            {/* Content Section */}
            <View className="flex-1 p-4 justify-between">
                <View>
                    <View className="flex-row justify-between items-start mb-1">
                        <Text className="text-white font-bold text-base w-[80%]" numberOfLines={1}>{item.title}</Text>
                        <View className={`w-2 h-2 rounded-full ${
                            item.status === 'Critical' ? 'bg-red-500' :
                            item.status === 'Warning' ? 'bg-yellow-500' : 'bg-green-500'
                        }`} />
                    </View>
                    
                    <View className="flex-row items-center space-x-1 mb-3">
                        <MapPin size={12} color="#71717a" />
                        <Text className="text-zinc-500 text-xs">{item.location}</Text>
                    </View>

                    {/* Mini Stats inside card */}
                    <View className="flex-row space-x-2">
                        <View className="bg-zinc-800 px-2 py-1.5 rounded-lg border border-zinc-700">
                            <Text className="text-zinc-400 text-[10px]">Type</Text>
                            <Text className="text-white text-xs font-bold">{item.type}</Text>
                        </View>
                        <View className="bg-zinc-800 px-2 py-1.5 rounded-lg border border-zinc-700">
                            <Text className="text-zinc-400 text-[10px]">Updated</Text>
                            <Text className="text-white text-xs font-bold">{item.date}</Text>
                        </View>
                    </View>
                </View>

                <View className="self-end">
                    <ArrowUpRight size={16} color="#52525b" />
                </View>
            </View>
        </Pressable>
    </Animated.View>
  );

  return (
    <View className="flex-1 bg-black">
      {/* Background Ambience (Purple Tint for Industrial) */}
      <View className="absolute inset-0 z-0">
        <LinearGradient
          colors={['#000000', '#18181b', '#000000']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="flex-1"
        />
        <View className="absolute top-0 right-0 w-[400] h-[400] bg-purple-900/10 rounded-full blur-[100px]" />
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* --- Header --- */}
        <View style={{ paddingTop: insets.top + 10 }} className="px-6 pb-6">
            <View className="flex-row justify-between items-center mb-6">
                <Pressable onPress={() => router.back()} className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 items-center justify-center">
                    <ArrowLeft size={20} color="white" />
                </Pressable>
                <Pressable className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 items-center justify-center">
                    <MoreHorizontal size={20} color="white" />
                </Pressable>
            </View>

            <Animated.View entering={FadeInDown.duration(600)}>
                <View className="flex-row items-center space-x-3 mb-2">
                    <View className="w-10 h-10 rounded-xl bg-purple-500/10 items-center justify-center border border-purple-500/20">
                        <Factory size={20} color="#a855f7" />
                    </View>
                    <Text className="text-purple-500 text-xs font-bold uppercase tracking-[3px]">Sector View</Text>
                </View>
                <Text className="text-white text-4xl font-bold">Industrial</Text>
                <Text className="text-zinc-500 mt-2 max-w-[300px]">
                    Analysis of manufacturing efficiency, safety protocols, and automation.
                </Text>
            </Animated.View>
        </View>

        {/* --- Stats Grid --- */}
        <View className="px-6 mb-8">
            <View className="flex-row flex-wrap justify-between gap-y-3">
                {sectorStats.map((stat, index) => (
                    <Animated.View 
                        key={index} 
                        entering={FadeInRight.delay(index * 100).springify()}
                        className="w-[48%] bg-zinc-900/50 p-4 rounded-2xl border border-white/5"
                    >
                        <View className="flex-row justify-between items-start mb-2">
                            <stat.icon size={18} color={stat.color} />
                            {index === 1 && <View className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />}
                        </View>
                        <Text className="text-2xl font-bold text-white mb-1">{stat.value}</Text>
                        <Text className="text-zinc-500 text-[10px] font-bold uppercase">{stat.label}</Text>
                    </Animated.View>
                ))}
            </View>
        </View>

        {/* --- Recent Projects --- */}
        <View className="px-6">
            <View className="flex-row justify-between items-center mb-6">
                <Text className="text-zinc-400 text-xs font-bold uppercase tracking-widest">Live Feed</Text>
                
                {/* Simple Pill Filter */}
                <View className="flex-row space-x-2 bg-zinc-900 p-1 rounded-lg border border-zinc-800">
                    {['All', 'Safety', 'Logistics'].map((f) => (
                        <Pressable 
                            key={f} 
                            onPress={() => setFilter(f)}
                            className={`px-3 py-1 rounded-md ${filter === f ? 'bg-zinc-800' : ''}`}
                        >
                            <Text className={`text-[10px] font-bold ${filter === f ? 'text-white' : 'text-zinc-500'}`}>
                                {f}
                            </Text>
                        </Pressable>
                    ))}
                </View>
            </View>

            {projects.map((item, index) => (
                <ProjectCard key={index} item={item} index={index} />
            ))}
        </View>

      </ScrollView>
    </View>
  );
}
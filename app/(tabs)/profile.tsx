import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from 'expo-router';
import {
  BarChart3,
  Bell,
  ChevronRight,
  CreditCard,
  Crown,
  HelpCircle,
  LogOut,
  Settings,
  ShieldCheck,
  User,
  Zap
} from "lucide-react-native";
import React from 'react';
import {
  Dimensions,
  Image,
  Pressable,
  ScrollView,
  Text,
  View
} from 'react-native';
import Animated, {
  FadeInDown
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width } = Dimensions.get('window');

// --- Mock Data ---
const userProfile = {
    name: "Alex Stratham",
    email: "alex.stratham@webora.com",
    role: "Senior Architect",
    memberSince: "2024",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400&auto=format&fit=crop"
};

const stats = [
    { label: "Scans", value: "1,204", icon: Zap, color: "#eab308" },
    { label: "Reports", value: "84", icon: BarChart3, color: "#3b82f6" },
    { label: "Efficiency", value: "94%", icon: ShieldCheck, color: "#22c55e" },
];

const menuGroups = [
    {
        title: "Account",
        items: [
            { icon: User, label: "Personal Information", path: "/personal" },
            { icon: CreditCard, label: "Subscription Plan", path: "/plans", badge: "PRO" },
        ]
    },
    {
        title: "Preferences",
        items: [
            { icon: Bell, label: "Notifications", path: "/notifications" },
            { icon: Settings, label: "App Settings", path: "/settings" },
        ]
    },
    {
        title: "Support",
        items: [
            { icon: HelpCircle, label: "Help Center", path: "/help" },
        ]
    }
];

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-black">
      {/* Background Ambience */}
      <View className="absolute inset-0 z-0">
        <LinearGradient
          colors={['#000000', '#18181b', '#000000']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="flex-1"
        />
        <View className="absolute top-0 left-0 w-[400] h-[400] bg-blue-900/10 rounded-full blur-[120px]" />
        <View className="absolute bottom-0 right-0 w-[300] h-[300] bg-yellow-600/5 rounded-full blur-[100px]" />
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        {/* --- Header & Identity Card --- */}
        <Animated.View 
            entering={FadeInDown.duration(600)} 
            style={{ paddingTop: insets.top + 20 }} 
            className="px-6 mb-8"
        >
            <View className="flex-row justify-between items-center mb-6">
                <Text className="text-white text-3xl font-bold">Profile</Text>
                <Pressable className="bg-zinc-900/50 p-2.5 rounded-full border border-white/5">
                    <Settings size={20} color="#a1a1aa" />
                </Pressable>
            </View>

            {/* The Identity Card */}
            <View className="w-full bg-zinc-900 rounded-[32px] overflow-hidden border border-white/10 relative">
                {/* Decorative Background inside card */}
                <View className="absolute inset-0 bg-zinc-900">
                     <View className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/10 rounded-full blur-2xl -mr-10 -mt-10" />
                     <View className="absolute bottom-0 left-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl -ml-10 -mb-10" />
                </View>

                <View className="p-6 flex-row items-center">
                    <View className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-white/10 shadow-lg shadow-black/50">
                        <Image 
                            source={{ uri: userProfile.avatar }} 
                            className="w-full h-full" 
                        />
                    </View>
                    <View className="ml-5 flex-1">
                        <View className="flex-row items-center mb-1">
                            <Text className="text-white text-xl font-bold mr-2">{userProfile.name}</Text>
                            <View className="bg-yellow-500/20 px-2 py-0.5 rounded border border-yellow-500/30">
                                <Text className="text-yellow-500 text-[10px] font-bold uppercase tracking-wide">PRO</Text>
                            </View>
                        </View>
                        <Text className="text-zinc-400 text-sm mb-2">{userProfile.role}</Text>
                        <Text className="text-zinc-600 text-xs">ID: 8821-X • Member since {userProfile.memberSince}</Text>
                    </View>
                </View>

                {/* Subscription Status Bar */}
                <Pressable onPress={() => router.push('/plans')} className="bg-black/20 border-t border-white/5 px-6 py-4 flex-row justify-between items-center active:bg-black/40">
                    <View className="flex-row items-center space-x-2">
                        <Crown size={16} color="#eab308" />
                        <Text className="text-zinc-300 text-xs font-medium">Premium Plan Active</Text>
                    </View>
                    <Text className="text-yellow-500 text-xs font-bold">Manage</Text>
                </Pressable>
            </View>
        </Animated.View>

        {/* --- Performance Matrix (Stats) --- */}
        <Animated.View entering={FadeInDown.delay(100).springify()} className="px-6 mb-8">
            <Text className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-4">Performance</Text>
            <View className="flex-row justify-between space-x-3">
                {stats.map((stat, index) => (
                    <View key={index} className="flex-1 bg-zinc-900/50 border border-white/5 rounded-2xl p-4 items-center">
                        <View className="mb-2 p-2 rounded-full bg-white/5">
                            <stat.icon size={18} color={stat.color} />
                        </View>
                        <Text className="text-white text-lg font-bold mb-0.5">{stat.value}</Text>
                        <Text className="text-zinc-500 text-[10px] font-medium uppercase">{stat.label}</Text>
                    </View>
                ))}
            </View>
        </Animated.View>

        {/* --- Settings Menu --- */}
        <View className="px-6">
            {menuGroups.map((group, groupIndex) => (
                <Animated.View 
                    key={groupIndex} 
                    entering={FadeInDown.delay(200 + (groupIndex * 100)).springify()}
                    className="mb-8"
                >
                    <Text className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-4 ml-1">{group.title}</Text>
                    <View className="bg-zinc-900/40 rounded-[24px] overflow-hidden border border-white/5">
                        {group.items.map((item, itemIndex) => (
                            <View key={itemIndex}>
                                <Pressable 
                                    onPress={() => router.push(item.path as any)}
                                    className={`flex-row items-center justify-between p-5 active:bg-white/5`}
                                >
                                    <View className="flex-row items-center space-x-4">
                                        <View className="w-9 h-9 rounded-full bg-zinc-800 items-center justify-center border border-zinc-700">
                                            <item.icon size={18} color="#d4d4d8" />
                                        </View>
                                        <Text className="text-zinc-200 text-sm font-medium">{item.label}</Text>
                                    </View>
                                    
                                    <View className="flex-row items-center space-x-2">
                                        {item.badge && (
                                            <View className="bg-yellow-500/10 px-2 py-1 rounded border border-yellow-500/20">
                                                <Text className="text-yellow-500 text-[10px] font-bold">{item.badge}</Text>
                                            </View>
                                        )}
                                        <ChevronRight size={16} color="#52525b" />
                                    </View>
                                </Pressable>
                                {itemIndex < group.items.length - 1 && (
                                    <View className="h-[1px] bg-white/5 ml-16" />
                                )}
                            </View>
                        ))}
                    </View>
                </Animated.View>
            ))}
        </View>

        {/* --- Logout & Version --- */}
        <Animated.View entering={FadeInDown.delay(600)} className="px-6 mt-4 pb-10">
            <Pressable 
                onPress={() => router.replace('/auth/login')}
                className="flex-row items-center justify-center space-x-2 py-4 rounded-2xl border border-red-500/20 bg-red-500/5 active:bg-red-500/10 mb-6"
            >
                <LogOut size={18} color="#ef4444" />
                <Text className="text-red-500 font-semibold text-sm">Log Out</Text>
            </Pressable>
            
            <Text className="text-zinc-700 text-[10px] text-center font-mono">
                Visual Forge v2.1.0 (Build 8821)
            </Text>
        </Animated.View>

      </ScrollView>
    </View>
  );
}
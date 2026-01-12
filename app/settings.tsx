import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from 'expo-router';
import {
    ArrowLeft,
    Bell,
    ChevronRight,
    Cloud,
    Database,
    FileText,
    Fingerprint,
    Moon, // <--- FIXED IMPORT (was Vibration)
    Shield,
    Smartphone,
    Trash2,
    Vibrate
} from "lucide-react-native";
import React, { useState } from 'react';
import {
    Alert,
    Dimensions,
    Pressable,
    ScrollView,
    Switch,
    Text,
    View
} from 'react-native';
import Animated, {
    FadeInDown,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width } = Dimensions.get('window');

// --- Reusable Setting Item ---
const SettingItem = ({ 
    icon: Icon, 
    label, 
    type = 'link', 
    value = false, 
    onToggle, 
    onPress,
    color = '#a1a1aa'
}: any) => (
    <Pressable 
        onPress={type === 'link' ? onPress : onToggle}
        className="flex-row items-center justify-between py-4 px-4 active:bg-white/5 rounded-xl"
    >
        <View className="flex-row items-center space-x-4">
            <View className="w-8 h-8 rounded-full bg-zinc-800 items-center justify-center border border-zinc-700">
                <Icon size={16} color={color} />
            </View>
            <Text className="text-zinc-200 text-sm font-medium">{label}</Text>
        </View>

        {type === 'toggle' ? (
            <Switch
                trackColor={{ false: "#3f3f46", true: "#eab308" }}
                thumbColor={value ? "#ffffff" : "#f4f3f4"}
                ios_backgroundColor="#3f3f46"
                onValueChange={onToggle}
                value={value}
                style={{ transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }] }} 
            />
        ) : (
            <ChevronRight size={16} color="#52525b" />
        )}
    </Pressable>
);

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // --- State for Toggles ---
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [haptics, setHaptics] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [biometrics, setBiometrics] = useState(false);
  const [cloudSync, setCloudSync] = useState(true);

  const handleDeleteAccount = () => {
    Alert.alert(
        "Delete Account",
        "This action is irreversible. Are you sure you want to delete your account and all data?",
        [
            { text: "Cancel", style: "cancel" },
            { text: "Delete", style: "destructive", onPress: () => console.log("Account deleted") }
        ]
    );
  };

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
        <View className="absolute top-0 left-0 w-[400] h-[400] bg-zinc-800/10 rounded-full blur-[100px]" />
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* --- Header --- */}
        <View style={{ paddingTop: insets.top + 10 }} className="px-6 pb-6">
            <View className="flex-row items-center mb-6">
                <Pressable 
                    onPress={() => router.back()} 
                    className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 items-center justify-center mr-4"
                >
                    <ArrowLeft size={20} color="white" />
                </Pressable>
                <Text className="text-white text-2xl font-bold">Settings</Text>
            </View>
        </View>

        {/* --- General Section --- */}
        <Animated.View entering={FadeInDown.delay(100).springify()} className="px-6 mb-8">
            <Text className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-3 ml-2">General</Text>
            <View className="bg-zinc-900/40 rounded-[24px] overflow-hidden border border-zinc-800">
                <SettingItem 
                    icon={Moon} 
                    label="Dark Mode" 
                    type="toggle" 
                    value={isDarkMode} 
                    onToggle={() => setIsDarkMode(!isDarkMode)} 
                />
                <View className="h-[1px] bg-zinc-800 mx-16" />
                <SettingItem 
                    icon={Bell} 
                    label="Push Notifications" 
                    type="toggle" 
                    value={notifications} 
                    onToggle={() => setNotifications(!notifications)} 
                    color="#3b82f6"
                />
                <View className="h-[1px] bg-zinc-800 mx-16" />
                <SettingItem 
                    icon={Vibrate} // <--- FIXED USAGE
                    label="Haptic Feedback" 
                    type="toggle" 
                    value={haptics} 
                    onToggle={() => setHaptics(!haptics)} 
                />
            </View>
        </Animated.View>

        {/* --- Security Section --- */}
        <Animated.View entering={FadeInDown.delay(200).springify()} className="px-6 mb-8">
            <Text className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-3 ml-2">Security</Text>
            <View className="bg-zinc-900/40 rounded-[24px] overflow-hidden border border-zinc-800">
                <SettingItem 
                    icon={Fingerprint} 
                    label="Biometric Login" 
                    type="toggle" 
                    value={biometrics} 
                    onToggle={() => setBiometrics(!biometrics)} 
                    color="#eab308"
                />
                <View className="h-[1px] bg-zinc-800 mx-16" />
                <SettingItem 
                    icon={Shield} 
                    label="Change Password" 
                    onPress={() => console.log('Change Password')}
                />
                <View className="h-[1px] bg-zinc-800 mx-16" />
                <SettingItem 
                    icon={Smartphone} 
                    label="Two-Factor Authentication" 
                    onPress={() => console.log('2FA')}
                />
            </View>
        </Animated.View>

        {/* --- Data Section --- */}
        <Animated.View entering={FadeInDown.delay(300).springify()} className="px-6 mb-8">
            <Text className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-3 ml-2">Data & Storage</Text>
            <View className="bg-zinc-900/40 rounded-[24px] overflow-hidden border border-zinc-800">
                <SettingItem 
                    icon={Cloud} 
                    label="Cloud Sync" 
                    type="toggle" 
                    value={cloudSync} 
                    onToggle={() => setCloudSync(!cloudSync)} 
                    color="#22c55e"
                />
                <View className="h-[1px] bg-zinc-800 mx-16" />
                <SettingItem 
                    icon={Database} 
                    label="Clear Cache" 
                    onPress={() => Alert.alert('Success', 'Cache cleared successfully.')}
                />
                <View className="h-[1px] bg-zinc-800 mx-16" />
                <SettingItem 
                    icon={FileText} 
                    label="Export All Data" 
                    onPress={() => console.log('Export Data')}
                />
            </View>
        </Animated.View>

        {/* --- Danger Zone --- */}
        <Animated.View entering={FadeInDown.delay(400).springify()} className="px-6 mb-8">
            <Text className="text-red-500/80 text-xs font-bold uppercase tracking-widest mb-3 ml-2">Danger Zone</Text>
            <Pressable 
                onPress={handleDeleteAccount}
                className="bg-red-500/10 border border-red-500/20 rounded-[24px] p-4 flex-row items-center justify-between active:bg-red-500/20"
            >
                <View className="flex-row items-center space-x-4">
                    <View className="w-8 h-8 rounded-full bg-red-500/20 items-center justify-center border border-red-500/30">
                        <Trash2 size={16} color="#ef4444" />
                    </View>
                    <Text className="text-red-500 font-bold">Delete Account</Text>
                </View>
                <ChevronRight size={16} color="#ef4444" />
            </Pressable>
        </Animated.View>

        {/* --- Footer --- */}
        <View className="items-center pb-8">
            <Text className="text-zinc-600 text-[10px] font-mono">Visual Forge v2.1.0 (Build 8821)</Text>
            <Text className="text-zinc-700 text-[10px] mt-1">© 2026 Webora Solutions</Text>
        </View>

      </ScrollView>
    </View>
  );
}
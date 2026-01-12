import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from 'expo-router';
import {
    AlertTriangle,
    ArrowLeft, // <--- FIXED IMPORT
    Bell,
    CheckCheck,
    CheckCircle2,
    FileText,
    MessageSquare,
    Zap
} from "lucide-react-native";
import { useState } from 'react';
import {
    Dimensions,
    Pressable,
    SectionList,
    Text,
    View
} from 'react-native';
import Animated, {
    FadeInDown,
    FadeInRight,
    Layout
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width } = Dimensions.get('window');

// --- Mock Data ---
const DATA = [
    {
        title: "New Arrivals",
        data: [
            {
                id: '1',
                type: 'critical',
                title: 'High Risk Detected',
                message: 'Sector 4 scanning identified a critical structural anomaly.',
                time: '2m ago',
                read: false,
                icon: AlertTriangle,
                color: '#ef4444' // Red
            },
            {
                id: '2',
                type: 'insight',
                title: 'Analysis Complete',
                message: 'Your scan for "Overhead Wiring" is ready to view.',
                time: '15m ago',
                read: false,
                icon: Zap,
                color: '#eab308' // Yellow
            }
        ]
    },
    {
        title: "Earlier Logs",
        data: [
            {
                id: '3',
                type: 'success',
                title: 'Plan Upgraded',
                message: 'Your account has been successfully upgraded to Premium.',
                time: '2h ago',
                read: true,
                icon: CheckCircle2,
                color: '#22c55e' // Green
            },
            {
                id: '4',
                type: 'system',
                title: 'System Update',
                message: 'Visual Forge v2.4 includes improved night vision support.',
                time: '1d ago',
                read: true,
                icon: FileText,
                color: '#3b82f6' // Blue
            },
            {
                id: '5',
                type: 'message',
                title: 'Support Ticket',
                message: 'Re: Inquiry about API access keys.',
                time: '2d ago',
                read: true,
                icon: MessageSquare,
                color: '#a1a1aa' // Zinc
            }
        ]
    }
];

export default function NotificationsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [notifications, setNotifications] = useState(DATA);

  const markAllRead = () => {
    // Logic to update state would go here
    console.log("Marking all as read");
  };

  const renderItem = ({ item, index }: any) => (
    <Animated.View 
        entering={FadeInDown.delay(index * 100).springify()}
        layout={Layout.springify()}
        className="mb-3 px-6"
    >
        <Pressable 
            className={`p-4 rounded-[24px] border flex-row items-start space-x-4 ${
                item.read 
                ? 'bg-zinc-900/40 border-zinc-800/50' 
                : 'bg-zinc-900 border-white/10 shadow-lg shadow-black/40'
            }`}
        >
            {/* Icon Container */}
            <View className={`w-10 h-10 rounded-full items-center justify-center border ${
                item.read ? 'bg-zinc-800 border-zinc-700' : `bg-[${item.color}]/10 border-[${item.color}]/20`
            }`} style={{ backgroundColor: item.read ? '#27272a' : `${item.color}15`, borderColor: item.read ? '#3f3f46' : `${item.color}30` }}>
                <item.icon size={18} color={item.read ? "#71717a" : item.color} />
            </View>

            <View className="flex-1">
                <View className="flex-row justify-between items-start mb-1">
                    <Text className={`text-sm font-bold ${item.read ? 'text-zinc-400' : 'text-white'}`}>
                        {item.title}
                    </Text>
                    {/* Time Stamp */}
                    <View className="flex-row items-center space-x-1">
                        {!item.read && <View className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-pulse mr-1" />}
                        <Text className="text-[10px] text-zinc-500 font-medium">{item.time}</Text>
                    </View>
                </View>
                
                <Text className="text-zinc-500 text-xs leading-5" numberOfLines={2}>
                    {item.message}
                </Text>
            </View>
        </Pressable>
    </Animated.View>
  );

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
        <View className="absolute top-0 right-0 w-[400] h-[400] bg-blue-900/5 rounded-full blur-[100px]" />
      </View>

      {/* --- Header --- */}
      <View style={{ paddingTop: insets.top + 10 }} className="px-6 pb-6">
        <View className="flex-row justify-between items-center mb-6">
            <Pressable 
                onPress={() => router.back()} 
                className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 items-center justify-center"
            >
                <ArrowLeft size={20} color="white" />
            </Pressable>
            
            <Pressable 
                onPress={markAllRead}
                className="flex-row items-center space-x-2 bg-zinc-900 px-3 py-2 rounded-full border border-zinc-800"
            >
                {/* FIXED ICON USAGE */}
                <CheckCheck size={14} color="#71717a" />
                <Text className="text-zinc-400 text-xs font-bold">Mark Read</Text>
            </Pressable>
        </View>

        <Animated.View entering={FadeInDown.duration(600)}>
            <View className="flex-row items-center space-x-2 mb-2">
                <Bell size={16} color="#eab308" />
                <Text className="text-yellow-500 text-xs font-bold uppercase tracking-[3px]">System Logs</Text>
            </View>
            <Text className="text-white text-3xl font-bold">Notifications</Text>
        </Animated.View>
      </View>

      {/* --- Notification Feed --- */}
      <SectionList
        sections={notifications}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        renderSectionHeader={({ section: { title } }) => (
            <Animated.View entering={FadeInRight.delay(200)} className="px-6 py-4 bg-black/50 backdrop-blur-sm">
                <Text className="text-zinc-500 text-xs font-bold uppercase tracking-widest">
                    {title}
                </Text>
            </Animated.View>
        )}
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        stickySectionHeadersEnabled={false} 
        ListEmptyComponent={
            <View className="items-center justify-center pt-20 opacity-50">
                <View className="bg-zinc-900 p-6 rounded-3xl mb-4 border border-zinc-800 border-dashed">
                    <Bell size={40} color="#3f3f46" />
                </View>
                <Text className="text-zinc-500 text-sm font-medium">No new alerts</Text>
            </View>
        }
      />
    </View>
  );
}
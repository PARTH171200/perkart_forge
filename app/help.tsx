import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from 'expo-router';
import {
    ArrowLeft,
    ChevronDown,
    ExternalLink,
    FileText,
    LifeBuoy,
    Mail,
    MessageCircle,
    Search,
    Zap
} from "lucide-react-native";
import React, { useState } from 'react';
import {
    Dimensions,
    LayoutAnimation,
    Platform,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    UIManager,
    View
} from 'react-native';
import Animated, {
    FadeInDown,
    FadeInUp,
    Layout
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

const { width } = Dimensions.get('window');

// --- Mock Data ---
const FAQS = [
    {
        question: "How does the AI analysis work?",
        answer: "Visual Forge uses a proprietary multi-modal neural network. It breaks down images into vector segments, identifies infrastructure patterns against a global database, and cross-references them with safety regulations."
    },
    {
        question: "Is my data secure?",
        answer: "Yes. All uploaded imagery is encrypted using AES-256 before transmission. We are SOC-2 compliant and do not share raw data with third parties without explicit consent."
    },
    {
        question: "Can I export reports to PDF?",
        answer: "Premium and Corporate plans include one-click PDF generation. These reports are white-labeled and suitable for investor presentations."
    },
    {
        question: "How do I upgrade my plan?",
        answer: "Navigate to Profile > Subscription Status. Changes are applied immediately, and billing is prorated for the remainder of the cycle."
    }
];

// --- Components ---

const QuickAction = ({ icon: Icon, label, sub, color, delay }: any) => (
    <Animated.View 
        entering={FadeInDown.delay(delay).springify()} 
        className="flex-1"
    >
        <Pressable className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-2xl active:bg-zinc-800/80">
            <View className={`w-10 h-10 rounded-full items-center justify-center mb-3 bg-[${color}]/10`} style={{ backgroundColor: `${color}15` }}>
                <Icon size={20} color={color} />
            </View>
            <Text className="text-white font-bold text-sm mb-1">{label}</Text>
            <Text className="text-zinc-500 text-[10px] leading-3">{sub}</Text>
        </Pressable>
    </Animated.View>
);

const FAQItem = ({ item, index }: any) => {
    const [isOpen, setIsOpen] = useState(false);
    
    return (
        <Animated.View 
            layout={Layout.springify()} 
            entering={FadeInUp.delay(300 + (index * 100))}
            className="mb-3 bg-zinc-900/40 border border-zinc-800 rounded-2xl overflow-hidden"
        >
            <Pressable 
                onPress={() => {
                    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                    setIsOpen(!isOpen);
                }}
                className="p-5 flex-row justify-between items-center active:bg-white/5"
            >
                <Text className={`text-sm font-medium pr-4 ${isOpen ? 'text-yellow-500' : 'text-zinc-200'}`}>
                    {item.question}
                </Text>
                <View className={`transform ${isOpen ? 'rotate-180' : 'rotate-0'}`}>
                    <ChevronDown size={16} color={isOpen ? "#eab308" : "#71717a"} />
                </View>
            </Pressable>
            
            {isOpen && (
                <View className="px-5 pb-5 pt-0">
                    <View className="h-[1px] bg-white/5 w-full mb-3" />
                    <Text className="text-zinc-400 text-sm leading-6">
                        {item.answer}
                    </Text>
                </View>
            )}
        </Animated.View>
    );
};

export default function SupportScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState('');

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
        <View className="absolute top-0 left-0 w-[400] h-[400] bg-cyan-900/10 rounded-full blur-[100px]" />
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* --- Header --- */}
        <View style={{ paddingTop: insets.top + 10 }} className="px-6 pb-6">
            <View className="flex-row justify-between items-start mb-6">
                <Pressable 
                    onPress={() => router.back()} 
                    className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 items-center justify-center"
                >
                    <ArrowLeft size={20} color="white" />
                </Pressable>

                {/* System Status Pill */}
                <View className="bg-zinc-900/80 px-3 py-1.5 rounded-full border border-zinc-800 flex-row items-center space-x-2">
                    <View className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                    <Text className="text-zinc-400 text-[10px] font-bold uppercase">Systems Operational</Text>
                </View>
            </View>

            <Animated.View entering={FadeInDown.duration(600)}>
                <View className="flex-row items-center space-x-2 mb-2">
                    <LifeBuoy size={20} color="#06b6d4" />
                    <Text className="text-cyan-500 text-xs font-bold uppercase tracking-[3px]">Help Center</Text>
                </View>
                <Text className="text-white text-3xl font-bold mb-2">How can we assist?</Text>
                <Text className="text-zinc-500 text-sm">Search the knowledge base or contact support.</Text>
            </Animated.View>
        </View>

        {/* --- Search Bar --- */}
        <Animated.View entering={FadeInDown.delay(100).springify()} className="px-6 mb-8">
            <BlurView intensity={20} className="rounded-2xl overflow-hidden border border-white/10 bg-zinc-900/50 flex-row items-center px-4 py-3.5">
                <Search size={18} color="#71717a" />
                <TextInput
                    placeholder="Describe your issue..."
                    placeholderTextColor="#52525b"
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    className="flex-1 ml-3 text-white text-base"
                />
            </BlurView>
        </Animated.View>

        {/* --- Quick Actions Grid --- */}
        <View className="px-6 mb-10">
            <Text className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-4">Quick Access</Text>
            <View className="flex-row space-x-3">
                <QuickAction 
                    icon={MessageCircle} 
                    label="Live Chat" 
                    sub="Wait time: < 2m" 
                    color="#eab308" 
                    delay={100} 
                />
                <QuickAction 
                    icon={Mail} 
                    label="Email Us" 
                    sub="Response: 24h" 
                    color="#a855f7" 
                    delay={200} 
                />
                <QuickAction 
                    icon={FileText} 
                    label="Docs" 
                    sub="User Manuals" 
                    color="#3b82f6" 
                    delay={300} 
                />
            </View>
        </View>

        {/* --- FAQ Section --- */}
        <View className="px-6">
            <Text className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-4">Common Questions</Text>
            {FAQS.map((item, index) => (
                <FAQItem key={index} item={item} index={index} />
            ))}
        </View>

        {/* --- Footer --- */}
        <Animated.View entering={FadeInUp.delay(600)} className="px-6 mt-10 mb-4">
            <View className="bg-gradient-to-r from-zinc-900 to-zinc-900/50 p-6 rounded-[24px] border border-zinc-800 items-center">
                <View className="w-12 h-12 rounded-full bg-cyan-500/10 items-center justify-center mb-3">
                    <Zap size={24} color="#06b6d4" />
                </View>
                <Text className="text-white font-bold text-lg mb-1">Still need help?</Text>
                <Text className="text-zinc-500 text-center text-xs mb-4 px-4">
                    Our engineering team is available 24/7 for critical infrastructure support issues.
                </Text>
                <Pressable className="bg-white px-6 py-3 rounded-xl flex-row items-center space-x-2">
                    <Text className="text-black font-bold text-sm">Contact Priority Support</Text>
                    <ExternalLink size={14} color="black" />
                </Pressable>
            </View>
        </Animated.View>

      </ScrollView>
    </View>
  );
}
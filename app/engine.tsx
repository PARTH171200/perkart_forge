import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from 'expo-router';
import {
    ArrowRight,
    CheckCircle2,
    Command,
    Cpu,
    Database,
    Sparkles,
    Wifi
} from "lucide-react-native";
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Image,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    Text,
    TextInput,
    View
} from 'react-native';
import Animated, {
    Easing,
    FadeInDown,
    FadeInUp,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming,
    ZoomIn
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// --- Components ---

const LoadingStep = ({ label, delay, completed }: { label: string, delay: number, completed: boolean }) => {
    return (
        <Animated.View 
            entering={FadeInDown.delay(delay).springify()} 
            className="flex-row items-center space-x-3 mb-2"
        >
            {completed ? (
                <CheckCircle2 size={16} color="#eab308" />
            ) : (
                <ActivityIndicator size="small" color="#52525b" />
            )}
            <Text className={`text-xs font-mono ${completed ? 'text-zinc-300' : 'text-zinc-600'}`}>
                {label}
            </Text>
        </Animated.View>
    )
}

export default function EngineScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [prompt, setPrompt] = useState('');
  const [uploadComplete, setUploadComplete] = useState(false);
  
  // Animation Values
  const spinValue = useSharedValue(0);
  const progressWidth = useSharedValue(0);

  useEffect(() => {
    // 1. Rotate the AI Core
    spinValue.value = withRepeat(
        withTiming(360, { duration: 8000, easing: Easing.linear }),
        -1,
        false
    );

    // 2. Simulate Upload Progress
    progressWidth.value = withTiming(100, { duration: 2500, easing: Easing.out(Easing.exp) });

    setTimeout(() => {
        setUploadComplete(true);
    }, 2600);

  }, []);

  const animatedSpin = useAnimatedStyle(() => ({
    transform: [{ rotate: `${spinValue.value}deg` }]
  }));

  const animatedProgress = useAnimatedStyle(() => ({
    width: `${progressWidth.value}%`
  }));

  const handleAnalyze = () => {
    router.push('/chatanalysis');
  };

  return (
    <View className="flex-1 bg-black">
      {/* Background Matrix */}
      <View className="absolute inset-0 z-0">
        <LinearGradient
            colors={['#000000', '#18181b', '#000000']}
            className="flex-1"
        />
        {/* Animated Orbs */}
        <View className="absolute top-[-10%] left-[-20%] w-[500] h-[500] bg-blue-900/20 rounded-full blur-[120px]" />
        <View className="absolute bottom-[-10%] right-[-20%] w-[500] h-[500] bg-yellow-600/10 rounded-full blur-[120px]" />
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <View style={{ paddingTop: insets.top + 20 }} className="flex-1 px-6">
            
            {/* --- Header --- */}
            <View className="flex-row justify-between items-center mb-6">
                <Text className="text-zinc-500 text-xs font-bold uppercase tracking-widest">Neural Engine v2.4</Text>
                <View className="flex-row items-center space-x-2 bg-zinc-900 px-3 py-1 rounded-full border border-zinc-800">
                    <Wifi size={12} color={uploadComplete ? "#22c55e" : "#eab308"} />
                    <Text className="text-zinc-400 text-[10px] font-bold">
                        {uploadComplete ? "CONNECTED" : "UPLOADING"}
                    </Text>
                </View>
            </View>

            {/* --- Central Visualization --- */}
            <View className="items-center justify-center flex-1">
                
                {/* The "Core" Ring Container */}
                <View className="w-64 h-64 relative items-center justify-center mb-8">
                    {/* Rotating Rings */}
                    <Animated.View style={[animatedSpin]} className="absolute inset-0 border border-zinc-800 rounded-full border-dashed opacity-50" />
                    <Animated.View style={[animatedSpin, { transform: [{ rotate: '-45deg' }] }]} className="absolute inset-4 border border-zinc-800 rounded-full border-dashed opacity-30" />
                    
                    {/* Central Image Preview */}
                    <Animated.View entering={ZoomIn.springify()} className="w-40 h-40 rounded-[32px] overflow-hidden border-2 border-white/10 relative shadow-2xl shadow-yellow-500/20">
                        <Image 
                            source={{ uri: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?q=80&w=400&auto=format&fit=crop' }} 
                            className="w-full h-full opacity-80"
                        />
                        {/* Scanning Overlay */}
                        {!uploadComplete && (
                            <View className="absolute inset-0 bg-black/40 items-center justify-center backdrop-blur-sm">
                                <ActivityIndicator size="large" color="#eab308" />
                            </View>
                        )}
                        {uploadComplete && (
                            <View className="absolute bottom-3 right-3 bg-green-500 rounded-full p-1">
                                <CheckCircle2 size={12} color="black" />
                            </View>
                        )}
                    </Animated.View>
                </View>

                {/* Progress Bar (MOVED OUTSIDE & MADE STATIC) */}
                <View className="w-full max-w-[280px] mb-8">
                    <View className="flex-row justify-between mb-2">
                        <Text className="text-zinc-500 text-[10px] font-mono">ENCRYPTION</Text>
                        <Text className="text-yellow-500 text-[10px] font-mono">{uploadComplete ? '100%' : '...45%'}</Text>
                    </View>
                    <View className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                        <Animated.View style={animatedProgress} className="h-full bg-yellow-500" />
                    </View>
                </View>

                {/* --- Terminal Logs --- */}
                <View className="w-full max-w-[320px] mb-8 pl-4 border-l-2 border-zinc-800 self-center">
                    <LoadingStep label="Compressing image data..." delay={100} completed={true} />
                    <LoadingStep label="Establishing secure uplink..." delay={800} completed={true} />
                    <LoadingStep label="Identifying infrastructure..." delay={1500} completed={uploadComplete} />
                </View>

            </View>

            {/* --- Prompt Input --- */}
            <Animated.View entering={FadeInUp.delay(500).springify()} className="mb-4">
                <BlurView intensity={20} className="rounded-[24px] overflow-hidden border border-white/10 bg-zinc-900/50">
                    <View className="p-4">
                        <View className="flex-row items-center space-x-2 mb-3">
                            <Sparkles size={16} color="#eab308" />
                            <Text className="text-zinc-300 text-xs font-bold uppercase tracking-wide">Add Context</Text>
                        </View>
                        <TextInput
                            value={prompt}
                            onChangeText={setPrompt}
                            placeholder="e.g. 'Is this wiring safe for heavy rain?'"
                            placeholderTextColor="#52525b"
                            multiline
                            className="text-white text-base h-16 font-medium"
                            style={{ textAlignVertical: 'top' }}
                        />
                    </View>
                    {/* Bottom Toolbar of Input */}
                    <View className="bg-white/5 px-4 py-3 flex-row justify-between items-center">
                         <View className="flex-row space-x-3">
                            <Pressable><Command size={18} color="#71717a" /></Pressable>
                            <Pressable><Database size={18} color="#71717a" /></Pressable>
                         </View>
                         <Text className="text-zinc-600 text-[10px]">AI-MODEL-01</Text>
                    </View>
                </BlurView>
            </Animated.View>

            {/* --- Action Button --- */}
            <Animated.View entering={FadeInUp.delay(700).springify()} className="mb-6">
                <Pressable 
                    onPress={handleAnalyze}
                    disabled={!uploadComplete}
                    className={`w-full py-4 rounded-2xl flex-row items-center justify-center space-x-2 ${
                        uploadComplete ? 'bg-yellow-500 shadow-lg shadow-yellow-500/20' : 'bg-zinc-800 opacity-50'
                    }`}
                >
                    <Cpu size={20} color={uploadComplete ? "black" : "#52525b"} />
                    <Text className={`font-bold text-lg ${uploadComplete ? "text-black" : "text-zinc-500"}`}>
                        {uploadComplete ? "Initialize Analysis" : "Processing..."}
                    </Text>
                    {uploadComplete && <ArrowRight size={20} color="black" strokeWidth={2.5} />}
                </Pressable>
            </Animated.View>

        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
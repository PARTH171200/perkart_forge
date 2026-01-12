import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from 'expo-router';
import {
    ArrowLeft,
    Bot,
    Copy,
    MoreHorizontal,
    Paperclip,
    Send,
    ThumbsDown,
    ThumbsUp,
    User
} from "lucide-react-native";
import { useEffect, useRef, useState } from 'react';
import {
    Dimensions,
    Image,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    SafeAreaView,
    ScrollView,
    Text,
    TextInput,
    View
} from 'react-native';
import Animated, {
    FadeInUp,
    Layout
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width } = Dimensions.get('window');

// --- Mock AI Response Data ---
const MOCK_AI_RESPONSE = `Based on the visual data, this is an **Overhead Power Distribution Unit** with evident wear on the insulator coatings.

### **Key Issues Detected:**
1.  **Insulator Degradation:** The ceramic discs show signs of flashover damage.
2.  **Vegetation Encroachment:** Tree branches are within the 2-meter safety clearance zone.

### **Recommended Solutions:**
* **Immediate:** Schedule vegetation trimming (Sector 4).
* **Upgrade:** Replace ceramic insulators with **Polymer Composite** alternatives to reduce weight and improve hydrophobicity.

I have also found 3 similar case studies from *Germany* and *South Korea* regarding subterranean conversion for this voltage class. Would you like to see the cost-benefit analysis?`;

// --- Components ---

const ChatBubble = ({ isAi, content, imageUri }: { isAi: boolean, content: string, imageUri?: string }) => {
    return (
        <Animated.View 
            entering={FadeInUp.springify()} 
            layout={Layout.springify()}
            className={`flex-row mb-6 ${isAi ? 'justify-start' : 'justify-end'}`}
        >
            {isAi && (
                <View className="w-8 h-8 rounded-full bg-yellow-500 items-center justify-center mr-3 mt-1 shadow-lg shadow-yellow-500/20">
                    <Bot size={18} color="black" />
                </View>
            )}

            <View className={`max-w-[85%] rounded-2xl p-4 ${
                isAi ? 'bg-zinc-900 border border-zinc-800' : 'bg-[#eab308] border border-yellow-600'
            }`}>
                {/* Image Attachment (User Side) */}
                {imageUri && (
                    <View className="mb-3 rounded-xl overflow-hidden border border-black/10">
                        <Image 
                            source={{ uri: imageUri }} 
                            className="w-full h-48"
                            style={{ resizeMode: 'cover' }}
                        />
                    </View>
                )}

                {/* Text Content */}
                <Text className={`text-sm leading-6 ${isAi ? 'text-zinc-300' : 'text-black font-medium'}`}>
                    {/* Simple formatting for bold text */}
                    {content.split('**').map((part, index) => (
                        index % 2 === 1 ? <Text key={index} className="font-bold text-white">{part}</Text> : part
                    ))}
                </Text>

                {/* AI Footer Actions */}
                {isAi && (
                    <View className="flex-row items-center space-x-4 mt-4 pt-3 border-t border-white/5">
                        <Pressable><Copy size={14} color="#71717a" /></Pressable>
                        <Pressable><ThumbsUp size={14} color="#71717a" /></Pressable>
                        <Pressable><ThumbsDown size={14} color="#71717a" /></Pressable>
                        <View className="flex-1" />
                        <Text className="text-zinc-600 text-[10px]">AI-MODEL-V2</Text>
                    </View>
                )}
            </View>

            {!isAi && (
                <View className="w-8 h-8 rounded-full bg-zinc-800 items-center justify-center ml-3 mt-1 border border-zinc-700">
                    <User size={18} color="#d4d4d8" />
                </View>
            )}
        </Animated.View>
    );
};

export default function ChatAnalysisScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef<ScrollView>(null);
  
  const [messages, setMessages] = useState<any[]>([
    { 
        id: 1, 
        isAi: false, 
        text: "Analyze this infrastructure and check for safety compliance. What are the best modern alternatives?", 
        image: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?q=80&w=400&auto=format&fit=crop' 
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(true);
  const [streamedText, setStreamedText] = useState('');

  // Simulate AI Streaming Response
  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
        setStreamedText(MOCK_AI_RESPONSE.slice(0, i));
        i++;
        if (i > MOCK_AI_RESPONSE.length) {
            clearInterval(interval);
            setIsTyping(false);
            // Add final message to state properly
            setMessages(prev => [...prev, { id: 2, isAi: true, text: MOCK_AI_RESPONSE }]);
            setStreamedText(''); // Clear stream buffer
        }
        // Auto-scroll to bottom
        scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 15); // Speed of typing

    return () => clearInterval(interval);
  }, []);

  const handleSend = () => {
    if (!inputText.trim()) return;
    
    const newMsg = { id: Date.now(), isAi: false, text: inputText };
    setMessages(prev => [...prev, newMsg]);
    setInputText('');
    
    // Simulate AI Reply delay
    setTimeout(() => {
        setIsTyping(true);
        // Reset streaming logic here for real API...
    }, 1000);
  };

  return (
    <View className="flex-1 bg-black">
      {/* Background Ambience */}
      <View className="absolute inset-0 z-0">
        <LinearGradient
            colors={['#000000', '#18181b', '#000000']}
            className="flex-1"
        />
      </View>

      <SafeAreaView className="flex-1">
        {/* --- Header --- */}
        <View className="px-4 py-3 border-b border-white/5 flex-row items-center justify-between bg-black/80">
            <Pressable onPress={() => router.back()} className="p-2 rounded-full bg-zinc-900">
                <ArrowLeft size={20} color="white" />
            </Pressable>
            
            <View className="items-center">
                <View className="flex-row items-center space-x-2">
                    <Text className="text-white font-bold text-base">Visual Forge AI</Text>
                    <View className="bg-green-500/20 px-1.5 py-0.5 rounded border border-green-500/30">
                        <Text className="text-green-500 text-[8px] font-bold">ONLINE</Text>
                    </View>
                </View>
                <Text className="text-zinc-500 text-[10px]">Engineering Model 2.4</Text>
            </View>

            <Pressable className="p-2">
                <MoreHorizontal size={20} color="white" />
            </Pressable>
        </View>

        {/* --- Chat Area --- */}
        <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : undefined} 
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
            className="flex-1"
        >
            <ScrollView 
                ref={scrollViewRef}
                className="flex-1 px-4 pt-4"
                contentContainerStyle={{ paddingBottom: 20 }}
            >
                {/* Render History */}
                {messages.map((msg) => (
                    // Don't render the AI message if we are currently streaming it (to avoid duplicate)
                    (msg.id === 2 && isTyping) ? null : (
                        <ChatBubble 
                            key={msg.id} 
                            isAi={msg.isAi} 
                            content={msg.text} 
                            imageUri={msg.image} 
                        />
                    )
                ))}

                {/* Render Active Stream */}
                {isTyping && (
                    <ChatBubble 
                        isAi={true} 
                        content={streamedText + " ▍"} // Blinking cursor effect
                        imageUri={undefined}
                    />
                )}
            </ScrollView>

            {/* --- Input Area --- */}
            <View className="px-4 pb-2 pt-2 bg-black/90 border-t border-white/5">
                {/* Suggestions / Tools */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3 flex-row space-x-2">
                    {['Generate Report', 'Find Suppliers', 'Safety Standards'].map((chip, i) => (
                        <Pressable key={i} className="bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-full">
                            <Text className="text-zinc-400 text-xs">{chip}</Text>
                        </Pressable>
                    ))}
                </ScrollView>

                {/* Text Field Bar */}
                <View className="flex-row items-end space-x-2">
                    <Pressable className="bg-zinc-900 p-3 rounded-full border border-zinc-800 mb-1">
                        <Paperclip size={20} color="#a1a1aa" />
                    </Pressable>
                    
                    <View className="flex-1 bg-zinc-900 border border-zinc-800 rounded-[24px] px-4 py-3 min-h-[50px] flex-row items-center">
                        <TextInput
                            value={inputText}
                            onChangeText={setInputText}
                            placeholder="Ask follow-up questions..."
                            placeholderTextColor="#52525b"
                            multiline
                            className="flex-1 text-white text-base max-h-24"
                        />
                    </View>

                    <Pressable 
                        onPress={handleSend}
                        className={`p-3 rounded-full mb-1 ${inputText.length > 0 ? 'bg-yellow-500' : 'bg-zinc-800'}`}
                    >
                        <Send size={20} color={inputText.length > 0 ? 'black' : '#52525b'} />
                    </Pressable>
                </View>
                <Text className="text-zinc-700 text-[10px] text-center mt-2 pb-2">
                    AI can make mistakes. Verify engineering data.
                </Text>
            </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
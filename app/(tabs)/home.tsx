import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Dimensions, Image, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context"; // Adjust path as needed

const { width } = Dimensions.get('window');

export default function Home() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const categories = [
    { name: "Infrastructure", icon: "office-building", color: "rgba(59, 130, 246, 0.15)" },
    { name: "Industrial", icon: "cog", color: "rgba(168, 85, 247, 0.15)" },
    { name: "Transport", icon: "car", color: "rgba(34, 197, 94, 0.15)" },
  ];

  return (
    <View className="flex-1 bg-black">
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 180 }}
      >
        {/* Header */}
        <View style={{ paddingTop: insets.top + 10 }} className="px-6 flex-row justify-between items-center">
          <View className="w-12 h-12 rounded-full overflow-hidden bg-zinc-800 border border-zinc-700">
             <Image source={require("../../assets/images/logo.png")} className="w-full h-full" />
          </View>
          <Pressable className="bg-zinc-900 w-11 h-11 rounded-full items-center justify-center border border-zinc-800">
            <Ionicons name="notifications-outline" size={22} color="#71717a" />
          </Pressable>
        </View>

        {/* Welcome Text */}
        <View className="px-6 mt-8">
          <Text className="text-white text-[28px] font-bold leading-tight">
            What problem did you{"\n"}notice today?
          </Text>
          <Text className="text-zinc-500 mt-2 text-base">
            Capture it and discover global solutions
          </Text>
        </View>

        {/* Hero Card */}
        <View className="px-4 mt-8">
          <View className="rounded-[32px] overflow-hidden bg-zinc-900 h-56 relative shadow-2xl">
            <Image 
              source={require("../../assets/images/hero.jpg")} 
              className="absolute w-full h-full"
              style={{ opacity: 0.7 }}
            />
            {/* Subtle Gradient Overlay */}
            <View className="absolute inset-0 bg-black/40 items-center justify-end pb-5 px-5">
              <Text className="text-zinc-300 mb-4 text-sm font-medium">Turn observations into opportunities</Text>
              <Pressable 
                onPress={() => router.push("/capture")} 
                className="bg-[#eab308] w-full py-4 rounded-full items-center active:opacity-80"
              >
                <Text className="text-black font-bold text-base">Capture / Upload Image</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Quick Categories */}
        <View className="px-6 mt-10">
          <Text className="text-white text-xl font-bold mb-5">Quick Categories</Text>
          <View className="flex-row justify-between">
            {categories.map((item, idx) => (
              <Pressable 
                key={idx} 
                style={{ backgroundColor: item.color }}
                className="w-[30%] aspect-square rounded-[24px] items-center justify-center border border-white/5"
              >
                <MaterialCommunityIcons name={item.icon as any} size={32} color="white" />
                <Text className="text-white text-[11px] mt-2 font-semibold">{item.name}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Recent Analyses - Added to match design */}
        <View className="px-6 mt-10">
          <View className="flex-row justify-between items-center mb-5">
            <Text className="text-white text-xl font-bold">Recent Analyses</Text>
            <Pressable><Text className="text-[#eab308] font-medium">View All</Text></Pressable>
          </View>
          
          <View className="bg-zinc-900/50 border border-zinc-800 rounded-[24px] py-10 items-center">
            <View className="bg-zinc-800 p-4 rounded-full mb-3">
               <Ionicons name="image-outline" size={32} color="#3f3f46" />
            </View>
            <Text className="text-zinc-400 font-medium">No analysis yet?</Text>
            <Text className="text-zinc-600 text-sm">Capture your first insight.</Text>
          </View>
        </View>
      </ScrollView>

      {/* --- Floating Elements --- */}
      
      {/* 1. The Camera Button (matches image exactly) */}
      <Pressable 
        style={{ bottom: insets.bottom + 100 }}
        className="absolute right-6 w-16 h-16 rounded-full bg-[#eab308] items-center justify-center z-50 shadow-2xl"
      >
        <MaterialCommunityIcons name="camera" size={30} color="black" />
      </Pressable>

      {/* 2. Talk with Us (matches image exactly) */}
      <Pressable 
        style={{ bottom: insets.bottom + 45 }} 
        className="absolute right-6 bg-[#18181b] pl-3 pr-5 py-3 rounded-2xl flex-row items-center border border-zinc-800 shadow-lg"
      >
        <MaterialCommunityIcons name="headset" size={20} color="#eab308" />
        <Text className="text-white ml-2 font-semibold text-sm">Talk with Us</Text>
      </Pressable>

      
    </View>
  );
}
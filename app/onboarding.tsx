import { useRouter } from "expo-router";
import { useState } from "react";
import { Image, Pressable, Text, View } from "react-native";

const screens = [
  {
    title: "Turn What You See Into What’s Next",
    subtitle:
      "Upload or capture real-world problems. Discover global innovations instantly.",
    image: require("../assets/onboarding/onboard1.jpg"),
  },
  {
    title: "AI Meets Global Innovation",
    subtitle: "Powered by advanced intelligence",
    features: [
      "Image understanding",
      "Global patents & research",
      "Investor-ready insights",
    ],
    image: require("../assets/onboarding/onboard2.jpg"),
  },
  {
    title: "Ready to Discover?",
    subtitle: "Start your innovation journey today",
    image: require("../assets/onboarding/onboard3.jpg"),
  },
];

export default function Onboarding() {
  const [current, setCurrent] = useState(0);
  const router = useRouter();

  const isLast = current === screens.length - 1;

  return (
    <View className="flex-1 bg-black px-6">
      {/* Skip */}
      {!isLast && (
        <Pressable
          onPress={() => router.replace("/auth")}
          className="absolute top-12 right-6 z-10"
        >
          <Text className="text-gray-400">Skip</Text>
        </Pressable>
      )}

      {/* Content */}
      <View className="flex-1 justify-center items-center">
        <View className="w-full h-80 mb-8 rounded-3xl overflow-hidden">
          <Image
            source={screens[current].image}   
            style={{ width: "100%", height: "100%" }}
            resizeMode="cover"
          />
        </View>

        <Text className="text-white text-3xl font-bold text-center mb-4">
          {screens[current].title}
        </Text>

        {screens[current].features ? (
          <View className="space-y-3 mt-4">
            <Text className="text-gray-400 text-center mb-4">
              {screens[current].subtitle}
            </Text>

            {screens[current].features.map((f, i) => (
              <View key={i} className="flex-row items-center space-x-3">
                <View className="w-2 h-2 rounded-full bg-yellow-500" />
                <Text className="text-gray-300">{f}</Text>
              </View>
            ))}
          </View>
        ) : (
          <Text className="text-gray-400 text-center text-lg">
            {screens[current].subtitle}
          </Text>
        )}
      </View>

      {/* Bottom */}
      <View className="pb-12">
        {/* Dots */}
        <View className="flex-row justify-center space-x-2 mb-6">
          {screens.map((_, i) => (
            <View
              key={i}
              className={`h-2 rounded-full ${
                i === current ? "w-8 bg-yellow-500" : "w-2 bg-gray-700"
              }`}
            />
          ))}
        </View>

        {/* Buttons */}
        {!isLast ? (
          <Pressable
            onPress={() => setCurrent((c) => c + 1)}
            className="bg-yellow-500 py-4 rounded-full"
          >
            <Text className="text-black text-lg font-semibold text-center">
              Next
            </Text>
          </Pressable>
        ) : (
          <View className="space-y-3">
            <Pressable
              onPress={() => router.replace("/auth")}
              className="bg-yellow-500 py-4 rounded-full"
            >
              <Text className="text-black text-lg font-semibold text-center">
                Get Started
              </Text>
            </Pressable>

            <Pressable
              onPress={() => router.replace("/home")}
              className="border border-gray-700 py-4 rounded-full"
            >
              <Text className="text-gray-300 text-center">
                Continue as Guest
              </Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

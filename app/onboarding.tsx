import React, { useRef, useState } from "react";
import {
  Dimensions,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
  Image,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import Animated, {
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  SharedValue,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

// Simple Data
interface Step {
  title: string;
  desc: string;
}

const STEPS: Step[] = [
  {
    title: "Capture\nReality.",
    desc: "Turn your physical world into intelligent digital data.",
  },
  {
    title: "Analyze\nDeeply.",
    desc: "Discover hidden risks and insights in real-time.",
  },
  {
    title: "Build\nBetter.",
    desc: "Innovate with confidence and precision.",
  },
];

export default function Onboarding() {
  const router = useRouter();
  const scrollX = useSharedValue(0);
  const listRef = useRef<any>(null);
  const [activeTab, setActiveTab] = useState(0);

  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      scrollX.value = e.contentOffset.x;
    },
  });

  const next = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (activeTab < STEPS.length - 1) {
      listRef.current.scrollToIndex({ index: activeTab + 1 });
    } else {
      router.replace("/auth");
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Subtle Background Glow */}
      <View style={StyleSheet.absoluteFill}>
        <View style={styles.bgGlow} />
      </View>

      <SafeAreaView style={{ flex: 1 }}>
        {/* Top Branding */}
        <View style={styles.header}>
          <View style={styles.brand}>
            <Image source={require("../assets/images/logo.jpg")} style={styles.logo} />
            <Text style={styles.brandTitle}>PERKART</Text>
          </View>
          <Pressable onPress={() => router.replace("/auth")}>
            <Text style={styles.skip}>Skip</Text>
          </Pressable>
        </View>

        {/* Content Slides */}
        <Animated.FlatList
          ref={listRef}
          data={STEPS}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={onScroll}
          scrollEventThrottle={16}
          onMomentumScrollEnd={(e) => 
            setActiveTab(Math.round(e.nativeEvent.contentOffset.x / width))
          }
          renderItem={({ item, index }) => (
            <Slide item={item} index={index} scrollX={scrollX} />
          )}
        />

        {/* Bottom Controls */}
        <View style={styles.footer}>
          <View style={styles.pagination}>
            {STEPS.map((_, i) => (
              <Dot key={i} index={i} scrollX={scrollX} />
            ))}
          </View>

          <Pressable style={styles.btn} onPress={next}>
            <Text style={styles.btnText}>
              {activeTab === STEPS.length - 1 ? "Get Started" : "Continue"}
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

/* --- Small Components --- */

const Slide = ({ item, index, scrollX }: { item: Step, index: number, scrollX: SharedValue<number> }) => {
  const animatedStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      scrollX.value,
      [(index - 0.6) * width, index * width, (index + 0.6) * width],
      [0, 1, 0]
    );
    return { opacity };
  });

  return (
    <View style={styles.slide}>
      <Animated.View style={[styles.slideContent, animatedStyle]}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.desc}>{item.desc}</Text>
      </Animated.View>
    </View>
  );
};

const Dot = ({ index, scrollX }: { index: number, scrollX: SharedValue<number> }) => {
  const style = useAnimatedStyle(() => {
    const isActive = interpolate(
      scrollX.value,
      [(index - 1) * width, index * width, (index + 1) * width],
      [0.2, 1, 0.2],
      "clamp"
    );
    const dotWidth = interpolate(
      scrollX.value,
      [(index - 1) * width, index * width, (index + 1) * width],
      [8, 24, 8],
      "clamp"
    );
    return { opacity: isActive, width: dotWidth };
  });
  return <Animated.View style={[styles.dot, style]} />;
};

/* --- Styles --- */

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  
  bgGlow: {
    position: "absolute",
    top: -150,
    width: width * 1.5,
    height: width * 1.5,
    borderRadius: 999,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    alignSelf: "center",
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 24,
  },

  brand: { flexDirection: "row", alignItems: "center", gap: 10 },
  logo: { width: 30, height: 30, borderRadius: 6 },
  brandTitle: { color: "#FFF", fontSize: 16, fontWeight: "900", letterSpacing: 3 },
  skip: { color: "#555", fontSize: 14, fontWeight: "600" },

  slide: { width, justifyContent: "center", padding: 40 },
  slideContent: { marginTop: -60 },
  title: {
    color: "#FFF",
    fontSize: 62,
    fontWeight: "800",
    letterSpacing: -2,
    lineHeight: 62,
  },
  desc: {
    color: "#888",
    fontSize: 20,
    marginTop: 20,
    lineHeight: 28,
    fontWeight: "400",
  },

  footer: { padding: 24, paddingBottom: 40 },
  pagination: { flexDirection: "row", gap: 8, marginBottom: 32, justifyContent: "flex-start" },
  dot: { height: 4, borderRadius: 2, backgroundColor: "#FFF" },

  btn: {
    backgroundColor: "#FFF",
    height: 64,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  btnText: { color: "#000", fontSize: 18, fontWeight: "700" },
});
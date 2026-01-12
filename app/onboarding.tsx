import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Animated,
  FlatList,
  Image,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  ViewToken,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context"; // Highly recommended, or use View with paddingTop

// --- Data ---
const screens = [
  {
    id: "1",
    title: "Turn What You See\nInto What’s Next",
    subtitle: "Upload real-world problems. Discover global innovations instantly.",
    image: require("../assets/onboarding/onboard1.jpg"),
  },
  {
    id: "2",
    title: "AI Meets Global\nInnovation",
    subtitle: "Powered by advanced intelligence.",
    features: ["Image Understanding", "Global Patents", "Investor Insights"],
    image: require("../assets/onboarding/onboard2.jpg"),
  },
  {
    id: "3",
    title: "Ready to\nDiscover?",
    subtitle: "Start your innovation journey today.",
    image: require("../assets/onboarding/onboard3.jpg"),
  },
];

export default function Onboarding() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const [currentIndex, setCurrentIndex] = useState(0);
  
  const scrollX = useRef(new Animated.Value(0)).current;
  const slidesRef = useRef<FlatList>(null);

  const viewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (viewableItems && viewableItems.length > 0 && viewableItems[0].index !== null) {
      setCurrentIndex(viewableItems[0].index);
    }
  }).current;

  const viewConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  const scrollToNext = () => {
    if (currentIndex < screens.length - 1) {
      slidesRef.current?.scrollToIndex({ index: currentIndex + 1 });
    } else {
      router.replace("/auth");
    }
  };

  // --- Render Items ---

  const renderItem = ({ item }: { item: typeof screens[0] }) => {
    return (
      <View style={{ width, height }}>
        {/* 1. Background Image (Absolute) */}
        <View style={StyleSheet.absoluteFill}>
            <Image
                source={item.image}
                style={{ width: '100%', height: '100%' }}
                resizeMode="cover"
            />
            {/* Dark Gradient Overlay - Stronger at bottom */}
            <LinearGradient
                colors={["transparent", "rgba(0,0,0,0.5)", "#000000"]}
                locations={[0, 0.5, 1]}
                style={StyleSheet.absoluteFill}
            />
        </View>

        {/* 2. Content Area (Flex Column) */}
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.contentContainer}>
                
                {/* Top Spacer - Pushes text down, but lets it float */}
                <View style={{ flex: 1 }} /> 

                {/* Text Block */}
                <View style={styles.textWrapper}>
                    <Text style={styles.title}>{item.title}</Text>
                    <Text style={styles.subtitle}>{item.subtitle}</Text>
                    
                    {/* Features (Slide 2) */}
                    {item.features && (
                    <View style={styles.featureContainer}>
                        {item.features.map((f, i) => (
                        <View key={i} style={styles.featureChip}>
                            <View style={styles.featureDot} />
                            <Text style={styles.featureText}>{f}</Text>
                        </View>
                        ))}
                    </View>
                    )}
                </View>

                {/* Bottom Spacer - CRITICAL FIX */}
                {/* This invisible box forces the text to STOP before it hits the buttons. 
                    It matches the height of the bottom control panel (approx 180-200px) */}
                <View style={{ height: 220 }} />
            </View>
        </SafeAreaView>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Main Slider */}
      <FlatList
        ref={slidesRef}
        data={screens}
        renderItem={renderItem}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false }
        )}
        onViewableItemsChanged={viewableItemsChanged}
        viewabilityConfig={viewConfig}
        keyExtractor={(item) => item.id}
      />

      {/* --- FLOATING UI ELEMENTS --- */}

      {/* Skip Button (Top Right) */}
      {currentIndex < screens.length - 1 && (
        <SafeAreaView style={styles.skipContainer}>
            <Pressable
            onPress={() => router.replace("/auth")}
            style={styles.skipButton}
            >
            <Text style={styles.skipText}>SKIP</Text>
            </Pressable>
        </SafeAreaView>
      )}

      {/* Bottom Controls (Absolute Positioned) */}
      <View style={styles.bottomControls}>
        
        {/* Paginator */}
        <View style={styles.paginator}>
          {screens.map((_, i) => {
            const inputRange = [(i - 1) * width, i * width, (i + 1) * width];
            const dotWidth = scrollX.interpolate({
              inputRange,
              outputRange: [8, 24, 8],
              extrapolate: "clamp",
            });
            const opacity = scrollX.interpolate({
              inputRange,
              outputRange: [0.3, 1, 0.3],
              extrapolate: "clamp",
            });
            return (
              <Animated.View
                key={i}
                style={[styles.dot, { width: dotWidth, opacity }]}
              />
            );
          })}
        </View>

        {/* Buttons */}
        <Pressable
            onPress={scrollToNext}
            style={({ pressed }) => [
            styles.primaryButton,
            pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
            ]}
        >
            <Text style={styles.primaryButtonText}>
            {currentIndex === screens.length - 1 ? "Get Started" : "Continue"}
            </Text>
        </Pressable>

        {/* Guest Button */}
        {currentIndex === screens.length - 1 ? (
            <Pressable
            onPress={() => router.replace("/home")}
            style={styles.ghostButton}
            >
            <Text style={styles.ghostButtonText}>Continue as Guest</Text>
            </Pressable>
        ) : (
             <View style={{ height: 44, marginTop: 12 }} />
        )}
      </View>
    </View>
  );
}

// --- STYLES ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  safeArea: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'flex-end', // Ensures content starts from bottom up
  },
  // Text Styles
  textWrapper: {
    marginBottom: 20, // Small gap between text and the "Bottom Spacer"
  },
  title: {
    color: "#FFFFFF",
    fontSize: 32, // Reduced from 36 to prevent overflow
    fontWeight: "800",
    lineHeight: 40,
    marginBottom: 12,
    letterSpacing: -0.5,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    color: "#E5E7EB", // Lighter gray for better visibility on dark bg
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "500",
  },
  // Feature Chips
  featureContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 16,
    gap: 8,
  },
  featureChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  featureDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FACC15', // Yellow-400
    marginRight: 6,
  },
  featureText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  },
  // Skip Button
  skipContainer: {
    position: 'absolute',
    top: 0,
    right: 0,
    zIndex: 10,
  },
  skipButton: {
    marginTop: Platform.OS === 'android' ? 40 : 10,
    marginRight: 24,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  skipText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  // Bottom Controls Container
  bottomControls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    height: 220, // Matches the spacer height
    justifyContent: 'flex-end', // Aligns buttons to bottom
    // We do NOT put a background color here to keep it transparent
  },
  paginator: {
    flexDirection: 'row',
    height: 10,
    marginBottom: 20,
  },
  dot: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FACC15',
    marginRight: 8,
  },
  primaryButton: {
    backgroundColor: '#FACC15', // Yellow
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FACC15',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  primaryButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  ghostButton: {
    marginTop: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  ghostButtonText: {
    color: '#9CA3AF',
    fontSize: 15,
    fontWeight: '600',
  },
});
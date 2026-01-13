import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Dimensions,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
  ViewToken
} from "react-native";
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Defs, Path, Pattern, Rect } from "react-native-svg";

const { width, height } = Dimensions.get("window");

// --- CONFIG ---
const CARD_WIDTH = width * 0.85; 
const CARD_HEIGHT = height * 0.55; 

// --- DATA ---
const ONBOARDING_DATA = [
  {
    key: "scan",
    label: "PHASE 01 // INPUT",
    title: "CAPTURE\nREALITY",
    subtitle: "VISUAL DECONSTRUCTION",
    description: "Aim camera. AI strips object to raw geometry & physics data.",
    accent: "#00F0FF", // Neon Cyan
    icon: "◉",
  },
  {
    key: "analyze",
    label: "PHASE 02 // PROCESS",
    title: "GLOBAL\nINTEL",
    subtitle: "PATENT MATCHING",
    description: "Cross-referencing 50M+ patents to find market gaps.",
    accent: "#FF003C", // Neon Red
    icon: "◈",
  },
  {
    key: "forge",
    label: "PHASE 03 // OUTPUT",
    title: "FORGE\nPRODUCT",
    subtitle: "GENERATION COMPLETE",
    description: "Blueprints, BOMs, and pitch decks created instantly.",
    accent: "#FACC15", // Neon Yellow
    icon: "▣",
  },
];

// --- COMPONENTS ---

// 1. Rotating Nebula Background
const RotatingNebula = ({ accent }: { accent: string }) => {
  const rotation = useSharedValue(0);

  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, { duration: 8000, easing: Easing.linear }),
      -1,
      false
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <Animated.View style={[styles.nebulaContainer, animatedStyle]}>
      <LinearGradient
        colors={[accent, 'transparent']}
        style={{ width: width, height: width, borderRadius: width / 2, opacity: 0.4 }}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
    </Animated.View>
  );
};

// 2. Animated Scanner Line
const ScannerLine = ({ accent }: { accent: string }) => {
  const positionY = useSharedValue(0);
  
  useEffect(() => {
    positionY.value = withRepeat(
      withSequence(
        withTiming(CARD_HEIGHT, { duration: 2000, easing: Easing.linear }),
        withTiming(0, { duration: 0 }) 
      ),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: positionY.value }]
  }));

  return (
    <Animated.View style={[styles.scannerLine, { backgroundColor: accent, shadowColor: accent }, animatedStyle]}>
        <LinearGradient 
            colors={['transparent', accent, 'transparent']} 
            start={{x: 0, y: 0}} end={{x: 1, y: 0}}
            style={{flex: 1}} 
        />
    </Animated.View>
  );
}

// 3. The HoloCard
const HoloCard = ({ item, index, scrollX }: { item: typeof ONBOARDING_DATA[0], index: number, scrollX: any }) => {
  const animatedStyle = useAnimatedStyle(() => {
    const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
    const scale = interpolate(scrollX.value, inputRange, [0.85, 1, 0.85], Extrapolation.CLAMP);
    const rotateY = interpolate(scrollX.value, inputRange, [15, 0, -15], Extrapolation.CLAMP);
    const opacity = interpolate(scrollX.value, inputRange, [0.5, 1, 0.5], Extrapolation.CLAMP);
    
    return {
      transform: [{ perspective: 1000 }, { scale }, { rotateY: `${rotateY}deg` }],
      opacity
    };
  });

  return (
    <View style={{ width, alignItems: "center", justifyContent: "center" }}>
      <Animated.View style={[styles.cardContainer, animatedStyle]}>
        {/* Background Glow */}
        <RotatingNebula accent={item.accent} />
        
        {/* Glass Surface */}
        <BlurView intensity={Platform.OS === 'ios' ? 40 : 100} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.6)' }]} />

        {/* Scanner Animation */}
        <ScannerLine accent={item.accent} />

        {/* Content */}
        <View style={styles.cardContent}>
            {/* Top Badge */}
            <View style={[styles.badge, { borderColor: item.accent }]}>
                <Text style={[styles.badgeText, { color: item.accent }]}>{item.label}</Text>
            </View>

            {/* Icon */}
            <Text style={[styles.cardIcon, { color: item.accent, textShadowColor: item.accent }]}>
                {item.icon}
            </Text>

            {/* Titles */}
            <View>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={[styles.subtitle, { color: item.accent }]}>{item.subtitle}</Text>
            </View>

            {/* Description */}
            <Text style={styles.description}>{item.description}</Text>
        </View>

        {/* Borders */}
        <View style={[styles.borderBox, { borderColor: item.accent }]} />
        {/* Corner Accents */}
        <View style={[styles.corner, styles.cornerTL, { borderTopColor: item.accent, borderLeftColor: item.accent }]} />
        <View style={[styles.corner, styles.cornerBR, { borderBottomColor: item.accent, borderRightColor: item.accent }]} />
      </Animated.View>
    </View>
  );
};

export default function Onboarding() {
  const router = useRouter();
  const scrollX = useSharedValue(0);
  // FIX: Explicitly type the ref to Animated.FlatList to avoid TS errors
  const flatListRef = useRef<Animated.FlatList<any>>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  // FIX: Use the Reanimated handler, NOT Animated.event
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollX.value = event.contentOffset.x;
  });

  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (viewableItems.length > 0 && viewableItems[0].index !== null) {
      setCurrentIndex(viewableItems[0].index);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }).current;

  const handleNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (currentIndex < ONBOARDING_DATA.length - 1) {
      // FIX: Access the internal flatlist ref if needed, or cast it
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
    } else {
      router.replace("/auth");
    }
  };

  const currentAccent = ONBOARDING_DATA[currentIndex].accent;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      {/* 1. Global Background Grid */}
      <View style={styles.bgGrid}>
        <LinearGradient colors={['#050510', '#000']} style={StyleSheet.absoluteFill} />
        <Svg height="100%" width="100%" style={{ opacity: 0.3 }}>
          <Defs>
            <Pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <Path d="M 40 0 L 0 0 0 40" fill="none" stroke={currentAccent} strokeWidth="0.5" />
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#grid)" />
        </Svg>
        <LinearGradient 
            colors={['#000', 'transparent', '#000']} 
            style={StyleSheet.absoluteFill} 
        />
      </View>

      <SafeAreaView style={{ flex: 1 }}>
        
        {/* 2. Header */}
        <View style={styles.header}>
            <Text style={styles.brand}>PERKART<Text style={{fontWeight:'300', color:'#888'}}>FORGE</Text></Text>
            <Pressable onPress={() => router.replace('/auth')}>
                <Text style={styles.skip}>SKIP &gt;</Text>
            </Pressable>
        </View>

        {/* 3. Main Carousel (FIXED) */}
        <Animated.FlatList
            ref={flatListRef}
            data={ONBOARDING_DATA}
            renderItem={({ item, index }) => <HoloCard item={item} index={index} scrollX={scrollX} />}
            keyExtractor={(item) => item.key}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            // FIX: Using the correct Reanimated scroll handler
            onScroll={onScroll} 
            onViewableItemsChanged={onViewableItemsChanged}
            viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
            scrollEventThrottle={16}
        />

        {/* 4. FOOTER */}
        <View style={styles.footer}>
            
            {/* Paginator */}
            <View style={styles.paginator}>
                {ONBOARDING_DATA.map((_, i) => (
                    <View 
                        key={i} 
                        style={[
                            styles.dot, 
                            { 
                                backgroundColor: i === currentIndex ? currentAccent : '#333',
                                width: i === currentIndex ? 30 : 6
                            }
                        ]} 
                    />
                ))}
            </View>

            {/* THE BIG BUTTON */}
            <Pressable 
                onPress={handleNext} 
                style={({pressed}) => [
                    styles.primaryBtn, 
                    { backgroundColor: currentAccent, shadowColor: currentAccent },
                    pressed && { transform: [{scale: 0.98}] }
                ]}
            >
                <Text style={styles.btnText}>
                    {currentIndex === ONBOARDING_DATA.length - 1 ? "INITIALIZE SYSTEM" : "NEXT PHASE"}
                </Text>
            </Pressable>
        </View>

      </SafeAreaView>
    </View>
  );
}

// --- STYLES ---

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  bgGrid: {
    ...StyleSheet.absoluteFillObject,
  },
  
  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 10,
    height: 60,
  },
  brand: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 1,
  },
  skip: {
    color: '#666',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },

  // Card
  cardContainer: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 30,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContent: {
    flex: 1,
    padding: 30,
    justifyContent: 'space-between',
    width: '100%',
    zIndex: 10,
  },
  nebulaContainer: {
    position: 'absolute',
    top: -100,
    left: -100,
  },
  scannerLine: {
      position: 'absolute',
      width: '100%',
      height: 2,
      shadowOffset: {width:0, height:0},
      shadowOpacity: 1,
      shadowRadius: 10,
      opacity: 0.7,
  },

  // Card Internal UI
  badge: {
    borderWidth: 1,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
  },
  cardIcon: {
      fontSize: 40,
      textAlign: 'right',
      marginTop: -40,
      textShadowRadius: 20,
  },
  title: {
      color: '#FFF',
      fontSize: 46,
      fontWeight: '900',
      lineHeight: 46,
      letterSpacing: -1,
      marginBottom: 10,
  },
  subtitle: {
      fontSize: 14,
      fontWeight: '700',
      letterSpacing: 3,
      textTransform: 'uppercase',
  },
  description: {
      color: '#CCC',
      fontSize: 16,
      lineHeight: 24,
      maxWidth: '90%',
  },

  // Borders
  borderBox: {
      ...StyleSheet.absoluteFillObject,
      borderRadius: 30,
      borderWidth: 1,
      opacity: 0.3,
  },
  corner: {
      position: 'absolute',
      width: 30,
      height: 30,
      borderWidth: 0,
  },
  cornerTL: { top: 0, left: 0, borderTopWidth: 4, borderLeftWidth: 4, borderTopLeftRadius: 30 },
  cornerBR: { bottom: 0, right: 0, borderBottomWidth: 4, borderRightWidth: 4, borderBottomRightRadius: 30 },

  // Footer
  footer: {
      height: 140, // Fixed height ensures space for the button
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 24,
      paddingBottom: 20,
  },
  paginator: {
      flexDirection: 'row',
      marginBottom: 20,
      height: 6,
      alignItems: 'center',
      gap: 6,
  },
  dot: {
      height: 6,
      borderRadius: 3,
  },
  primaryBtn: {
      width: '100%',
      height: 60,
      borderRadius: 16,
      justifyContent: 'center',
      alignItems: 'center',
      shadowOffset: {width: 0, height: 4},
      shadowOpacity: 0.5,
      shadowRadius: 12,
  },
  btnText: {
      color: '#000',
      fontSize: 16,
      fontWeight: '900',
      letterSpacing: 1,
  },
});
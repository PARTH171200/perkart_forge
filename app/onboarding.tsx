import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Dimensions,
  Image,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  FadeIn,
  interpolate,
  SharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

const { width, height } = Dimensions.get("window");

interface Step {
  label: string;
  title: string;
  titleAccent: string;
  desc: string;
  detail: string;
}

const STEPS: Step[] = [
  {
    label: "01 — Capture",
    title: "Turn Reality",
    titleAccent: "Into Data.",
    desc: "Perkart helps individuals and organisations build stronger ideas by learning from existing knowledge, discoveries, and innovations.",
    detail: "Scan · Digitize · Connect",
  },
  {
    label: "02 — Analyse",
    title: "A New Way to",
    titleAccent: "Innovate.",
    desc: "Perkart centralises past research, experiments, and outcomes into a searchable knowledge and risk database — see what has already been tried, failed, or succeeded.",
    detail: "Risk · Insight · Signal",
  },
  {
    label: "03 — Build",
    title: "Smarter Ideas,",
    titleAccent: "Less Harm.",
    desc: "By revealing past mistakes and proven successes, Perkart helps avoid costly repeated experiments while reducing unnecessary testing on animals and humans.",
    detail: "Forge · Pulse · Launch",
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
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (activeTab < STEPS.length - 1) {
      listRef.current.scrollToIndex({ index: activeTab + 1 });
    } else {
      router.replace("/auth");
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Ambient radial glow — top center */}
      <View style={styles.ambientTop} pointerEvents="none" />
      {/* Second dimmer glow — lower */}
      <View style={styles.ambientBottom} pointerEvents="none" />

      <SafeAreaView style={{ flex: 1 }}>

        {/* ── HEADER ── */}
        <Animated.View
          entering={FadeIn.duration(600)}
          style={styles.header}
        >
          <View style={styles.brand}>
            <View style={styles.logoWrap}>
              <Image
                source={require("../assets/images/logo.png")}
                style={styles.logo}
              />
            </View>
            <Text style={styles.brandTitle}>PERKART</Text>
          </View>

          <Pressable
            onPress={() => router.replace("/auth")}
            style={styles.skipBtn}
            hitSlop={12}
          >
            <Text style={styles.skip}>Skip</Text>
          </Pressable>
        </Animated.View>

        {/* ── SLIDES ── */}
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
          keyExtractor={(_, i) => String(i)}
        />

        {/* ── FOOTER ── */}
        <View style={styles.footer}>
          {/* Step label + pagination combined */}
          <View style={styles.paginationRow}>
            <Text style={styles.stepCounter}>
              {String(activeTab + 1).padStart(2, "0")}{" "}
              <Text style={styles.stepCounterTotal}>/ {STEPS.length}</Text>
            </Text>

            <View style={styles.dots}>
              {STEPS.map((_, i) => (
                <Dot key={i} index={i} scrollX={scrollX} />
              ))}
            </View>
          </View>

          {/* CTA Button */}
          <Pressable style={styles.btn} onPress={next}>
            <Text style={styles.btnText}>
              {activeTab === STEPS.length - 1 ? "Get Started" : "Continue"}
            </Text>
            <View style={styles.btnArrow}>
              <Text style={styles.btnArrowText}>→</Text>
            </View>
          </Pressable>
        </View>

      </SafeAreaView>
    </View>
  );
}

/* ─── Slide ─────────────────────────────────────────────────────────────── */

const Slide = ({
  item,
  index,
  scrollX,
}: {
  item: Step;
  index: number;
  scrollX: SharedValue<number>;
}) => {
  const contentStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      scrollX.value,
      [(index - 0.55) * width, index * width, (index + 0.55) * width],
      [0, 1, 0]
    );
    const translateY = interpolate(
      scrollX.value,
      [(index - 0.5) * width, index * width, (index + 0.5) * width],
      [16, 0, 16]
    );
    return { opacity, transform: [{ translateY }] };
  });

  return (
    <View style={styles.slide}>
      <Animated.View style={[styles.slideContent, contentStyle]}>
        {/* Step label */}
        <View style={styles.labelRow}>
          <View style={styles.labelDot} />
          <Text style={styles.slideLabel}>{item.label}</Text>
        </View>

        {/* Big headline — two lines, second line in dim white */}
        <Text style={styles.titleLine1}>{item.title}</Text>
        <Text style={styles.titleLine2}>{item.titleAccent}</Text>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Body copy */}
        <Text style={styles.desc}>{item.desc}</Text>

        {/* Keyword pills */}
        <View style={styles.pills}>
          {item.detail.split(" · ").map((kw) => (
            <View key={kw} style={styles.pill}>
              <Text style={styles.pillText}>{kw}</Text>
            </View>
          ))}
        </View>
      </Animated.View>
    </View>
  );
};

/* ─── Dot ────────────────────────────────────────────────────────────────── */

const Dot = ({
  index,
  scrollX,
}: {
  index: number;
  scrollX: SharedValue<number>;
}) => {
  const style = useAnimatedStyle(() => {
    const dotWidth = interpolate(
      scrollX.value,
      [(index - 1) * width, index * width, (index + 1) * width],
      [5, 20, 5],
      "clamp"
    );
    const opacity = interpolate(
      scrollX.value,
      [(index - 1) * width, index * width, (index + 1) * width],
      [0.25, 1, 0.25],
      "clamp"
    );
    return { width: dotWidth, opacity };
  });
  return <Animated.View style={[styles.dot, style]} />;
};

/* ─── Styles ─────────────────────────────────────────────────────────────── */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#080808",
  },

  ambientTop: {
    position: "absolute",
    top: -height * 0.15,
    alignSelf: "center",
    width: width * 1.2,
    height: width * 1.2,
    borderRadius: width * 0.6,
    backgroundColor: "rgba(255,255,255,0.032)",
  },

  ambientBottom: {
    position: "absolute",
    bottom: height * 0.1,
    alignSelf: "center",
    width: width * 0.7,
    height: width * 0.7,
    borderRadius: width * 0.35,
    backgroundColor: "rgba(255,255,255,0.012)",
  },

  // ── Header
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 26,
    paddingTop: 8,
    paddingBottom: 12,
  },

  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  logoWrap: {
    width: 32,
    height: 32,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    overflow: "hidden",
    backgroundColor: "rgba(255,255,255,0.06)",
  },

  logo: {
    width: 32,
    height: 32,
  },

  brandTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: 3.5,
  },

  skipBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  skip: {
    color: "rgba(255,255,255,0.35)",
    fontSize: 13,
    fontWeight: "500",
    letterSpacing: 0.2,
  },

  // ── Slide
  slide: {
    width,
    justifyContent: "center",
    paddingHorizontal: 28,
  },

  slideContent: {
    marginTop: -40,
  },

  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 22,
  },

  labelDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: "rgba(255,255,255,0.4)",
  },

  slideLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "rgba(255,255,255,0.35)",
    letterSpacing: 1.6,
    textTransform: "uppercase",
  },

  titleLine1: {
    color: "rgba(255,255,255,0.55)",
    fontSize: 52,
    fontWeight: "700",
    letterSpacing: -1.5,
    lineHeight: 56,
  },

  titleLine2: {
    color: "#FFFFFF",
    fontSize: 52,
    fontWeight: "700",
    letterSpacing: -1.5,
    lineHeight: 56,
    marginBottom: 2,
  },

  divider: {
    width: 40,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.12)",
    marginTop: 28,
    marginBottom: 22,
  },

  desc: {
    color: "rgba(255,255,255,0.42)",
    fontSize: 17,
    lineHeight: 26,
    fontWeight: "400",
    letterSpacing: 0.1,
    maxWidth: "88%",
  },

  pills: {
    flexDirection: "row",
    gap: 8,
    marginTop: 28,
    flexWrap: "wrap",
  },

  pill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  pillText: {
    fontSize: 12,
    color: "rgba(255,255,255,0.3)",
    fontWeight: "500",
    letterSpacing: 0.8,
  },

  // ── Footer
  footer: {
    paddingHorizontal: 26,
    paddingBottom: 10,
    paddingTop: 12,
    gap: 24,
  },

  paginationRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  stepCounter: {
    fontSize: 22,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: -0.5,
  },

  stepCounterTotal: {
    fontSize: 22,
    fontWeight: "700",
    color: "rgba(255,255,255,0.2)",
  },

  dots: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
  },

  dot: {
    height: 3,
    borderRadius: 2,
    backgroundColor: "#FFFFFF",
  },

  btn: {
    height: 60,
    borderRadius: 17,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  btnText: {
    color: "#080808",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.1,
  },

  btnArrow: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: "rgba(0,0,0,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },

  btnArrowText: {
    fontSize: 14,
    color: "#080808",
    fontWeight: "700",
  },
});
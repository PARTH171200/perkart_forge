import { useRouter } from "expo-router";
import { ArrowLeft, AlertTriangle } from "lucide-react-native";
import React from "react";
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  Dimensions,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

export default function DisclaimerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.ambientGlow} />

      {/* Header */}
      <View style={[styles.headerRow, { paddingTop: insets.top + 10 }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={20} color="#FFF" />
        </Pressable>
        <Text style={styles.headerTitle}>Disclaimer</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: 60 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <Animated.View entering={FadeInDown.duration(600)} style={styles.heroSection}>
          <View style={styles.iconCircle}>
            <AlertTriangle size={32} color="#FFF" />
          </View>
          <Text style={styles.heroLabel}>LEGAL CENTER · PART II</Text>
          <Text style={styles.heroTitle}>Disclaimer</Text>
          <Text style={styles.heroCaption}>
            Please review the limitations of liability and warranties associated with using Perkart.
          </Text>
          <Text style={styles.heroSubtitle}>Effective Date: March 19, 2026</Text>
        </Animated.View>

        {/* Alert Banner */}
        <Animated.View
          entering={FadeInDown.delay(100).duration(600)}
          style={styles.alertBanner}
        >
          <AlertTriangle size={16} color="#FBBF24" style={{ flexShrink: 0, marginTop: 1 }} />
          <Text style={styles.alertText}>
            Platform outputs are for informational purposes only and do not constitute
            professional legal, financial, engineering, or medical advice. Always seek
            independent expert guidance before acting on any analysis.
          </Text>
        </Animated.View>

        {/* Sections */}
        <Animated.View
          entering={FadeInDown.duration(700).delay(150)}
          style={styles.content}
        >
          <Section number="01" title="Purpose of Platform">
            <BodyText>
              Perkart provides AI-driven analyses and insights derived from user-provided
              images and public/third-party sources. Outputs are for informational purposes,
              to aid discovery and decision support; they are not a substitute for
              independent professional advice.
            </BodyText>
          </Section>

          <Section number="02" title="No Warranties">
            <BodyText>
              We provide the platform "as is" and "as available". To the fullest extent
              permitted by law, Perkart disclaims all warranties — express, implied, or
              statutory — including accuracy, completeness, merchantability, fitness for a
              particular purpose, non-infringement, and uninterrupted availability.
            </BodyText>
            <BodyText style={{ marginTop: 10 }}>
              We do not guarantee that results will be error-free or that the service will
              meet your specific requirements.
            </BodyText>
          </Section>

          <Section number="03" title="Limitation of Liability">
            <BodyText>
              To the maximum extent permitted by law, Perkart shall not be liable for
              indirect, incidental, special, consequential, exemplary, or punitive damages;
              or any loss of profits, revenues, data, or business; arising out of or related
              to use of the platform.
            </BodyText>
            <BodyText style={{ marginTop: 10 }}>
              Perkart's aggregate liability for direct damages shall not exceed the amounts
              paid by you to Perkart in the twelve (12) months preceding the event giving
              rise to liability, or INR 10,000, whichever is higher.
            </BodyText>
          </Section>

          <Section number="04" title="Third-Party Content & Links">
            <BodyText>
              The platform may reference or link to third-party content, patents, research,
              deployments, or sites. Perkart does not endorse or control such content and
              is not responsible for its availability, accuracy, legality, or policies.
            </BodyText>
          </Section>

          <Section number="05" title="Changes to Disclaimer">
            <BodyText>
              We may revise this Disclaimer periodically; continued use indicates acceptance
              of the revised terms.
            </BodyText>
          </Section>

          <Text style={styles.footer}>© 2026 Perkart. All rights reserved.</Text>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

function Section({
  number,
  title,
  children,
}: {
  number: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionNumber}>
          <Text style={styles.sectionNumberText}>{number}</Text>
        </View>
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}

function BodyText({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: any;
}) {
  return <Text style={[styles.bodyText, style]}>{children}</Text>;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },

  ambientGlow: {
    position: "absolute",
    top: -150,
    alignSelf: "center",
    width: width,
    height: 400,
    backgroundColor: "rgba(251,191,36,0.03)",
    borderRadius: 200,
  },

  headerRow: {
    paddingHorizontal: 24,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    height: 60,
  },

  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#111",
    alignItems: "center",
    justifyContent: "center",
  },

  headerTitle: { color: "#FFF", fontSize: 16, fontWeight: "700" },

  heroSection: {
    alignItems: "center",
    marginTop: 36,
    marginBottom: 10,
    paddingHorizontal: 24,
  },

  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: "#92400E",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },

  heroLabel: {
    color: "#555",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2,
    textTransform: "uppercase",
    marginBottom: 6,
  },

  heroTitle: {
    fontSize: 28,
    color: "#FFF",
    fontWeight: "800",
    letterSpacing: -0.5,
  },

  heroCaption: {
    color: "#555",
    fontSize: 12,
    fontWeight: "500",
    marginTop: 6,
    textAlign: "center",
    paddingHorizontal: 20,
    lineHeight: 18,
  },

  heroSubtitle: {
    color: "#444",
    fontSize: 13,
    fontWeight: "600",
    marginTop: 4,
  },

  alertBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginHorizontal: 24,
    marginTop: 20,
    marginBottom: 4,
    padding: 16,
    borderRadius: 16,
    backgroundColor: "rgba(251,191,36,0.06)",
    borderWidth: 1,
    borderColor: "rgba(251,191,36,0.15)",
  },

  alertText: {
    flex: 1,
    color: "#FBBF24",
    fontSize: 13,
    lineHeight: 20,
    fontWeight: "500",
  },

  content: { paddingHorizontal: 24, marginTop: 20 },

  section: {
    backgroundColor: "#0A0A0A",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#151515",
    marginBottom: 16,
    overflow: "hidden",
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#151515",
  },

  sectionNumber: {
    width: 32,
    height: 28,
    borderRadius: 8,
    backgroundColor: "rgba(251,191,36,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },

  sectionNumberText: {
    color: "#FBBF24",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.5,
  },

  sectionTitle: {
    color: "#FFF",
    fontSize: 15,
    fontWeight: "700",
    flex: 1,
  },

  sectionBody: { padding: 18 },

  bodyText: {
    color: "#888",
    fontSize: 14,
    lineHeight: 22,
    fontWeight: "500",
  },

  footer: {
    color: "#333",
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
    marginTop: 8,
    marginBottom: 20,
  },
});
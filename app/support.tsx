import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import {
  ArrowLeft,
  HelpCircle,
  Mail,
  MessageCircle,
  Bug,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  Twitter,
  Instagram,
  Linkedin,
  ExternalLink,
} from "lucide-react-native";
import React, { useState } from "react";
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  Dimensions,
  Linking,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

const FAQS = [
  {
    q: "How do I upgrade my plan?",
    a: "Go to Profile → Subscription Plans and choose the plan that fits your needs. Payments are processed securely via our payment gateway.",
  },
  {
    q: "How do I reset my password?",
    a: "On the login screen, tap 'Forgot Password' and enter your registered email. You'll receive a reset link within a few minutes.",
  },
  {
    q: "Can I delete my account?",
    a: "Yes. Go to Settings → Account → Delete Account. This action is irreversible and all your data will be permanently removed as per our Privacy Policy.",
  },
  {
    q: "Why is my image analysis taking too long?",
    a: "Processing time depends on image size and server load. If it takes more than 2 minutes, try re-uploading or contact support.",
  },
  {
    q: "How do I cancel my subscription?",
    a: "You can cancel anytime from Profile → Subscription Plans → Manage Subscription. Access continues until the end of your billing period.",
  },
  {
    q: "Is my data safe?",
    a: "Yes. We use encryption in transit, access controls, and follow strict security practices. Read our Privacy Policy for full details.",
  },
];

export default function SupportScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const toggleFaq = (i: number) => {
    Haptics.selectionAsync();
    setOpenFaq(openFaq === i ? null : i);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.ambientGlow} />

      {/* Header */}
      <View style={[styles.headerRow, { paddingTop: insets.top + 10 }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={20} color="#FFF" />
        </Pressable>
        <Text style={styles.headerTitle}>Help & Support</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: 60 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <Animated.View entering={FadeInDown.duration(600)} style={styles.heroSection}>
          <View style={styles.iconCircle}>
            <HelpCircle size={32} color="#FFF" />
          </View>
          <Text style={styles.heroTitle}>How can we help?</Text>
          <Text style={styles.heroSubtitle}>We're here for you — reach out anytime.</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(700).delay(100)} style={styles.content}>

          {/* Contact Options */}
          <Text style={styles.sectionLabel}>CONTACT US</Text>
          <View style={styles.contactGrid}>
            <ContactCard
              icon={Mail}
              title="Email Support"
              subtitle="support@perkart.in"
              onPress={() => Linking.openURL("mailto:support@perkart.in")}
            />
            <ContactCard
              icon={MessageCircle}
              title="WhatsApp"
              subtitle="Chat with us"
              onPress={() => Linking.openURL("https://wa.me/919999999999")}
            />
          </View>

          {/* Quick Actions */}
          <Text style={[styles.sectionLabel, { marginTop: 28 }]}>QUICK ACTIONS</Text>
          <View style={styles.menuContainer}>
            <ActionItem
              icon={Bug}
              label="Report a Bug"
              desc="Found something broken? Let us know."
              onPress={() =>
                Linking.openURL(
                  "mailto:support@perkart.in?subject=Bug Report&body=Describe the issue here..."
                )
              }
            />
            <ActionItem
              icon={Lightbulb}
              label="Feature Request"
              desc="Have an idea? We'd love to hear it."
              onPress={() =>
                Linking.openURL(
                  "mailto:support@perkart.in?subject=Feature Request&body=Describe your idea here..."
                )
              }
              isLast
            />
          </View>

          {/* FAQ */}
          <Text style={[styles.sectionLabel, { marginTop: 28 }]}>FREQUENTLY ASKED</Text>
          <View style={styles.faqContainer}>
            {FAQS.map((faq, i) => (
              <View key={i} style={[styles.faqItem, i === FAQS.length - 1 && { borderBottomWidth: 0 }]}>
                <Pressable style={styles.faqQuestion} onPress={() => toggleFaq(i)}>
                  <Text style={styles.faqQuestionText}>{faq.q}</Text>
                  {openFaq === i
                    ? <ChevronUp size={16} color="#7000FF" />
                    : <ChevronDown size={16} color="#444" />
                  }
                </Pressable>
                {openFaq === i && (
                  <Text style={styles.faqAnswer}>{faq.a}</Text>
                )}
              </View>
            ))}
          </View>

          {/* Community / Social */}
          <Text style={[styles.sectionLabel, { marginTop: 28 }]}>COMMUNITY</Text>
          <View style={styles.socialRow}>
            <SocialBtn
              icon={Twitter}
              label="Twitter"
              onPress={() => Linking.openURL("https://twitter.com/perkart")}
            />
            <SocialBtn
              icon={Instagram}
              label="Instagram"
              onPress={() => Linking.openURL("https://instagram.com/perkart")}
            />
            <SocialBtn
              icon={Linkedin}
              label="LinkedIn"
              onPress={() => Linking.openURL("https://linkedin.com/company/perkart")}
            />
          </View>

          <Text style={styles.footerText}>
            Our support team typically responds within 24 hours on business days.
          </Text>

        </Animated.View>
      </ScrollView>
    </View>
  );
}

function ContactCard({ icon: Icon, title, subtitle, onPress }: {
  icon: any; title: string; subtitle: string; onPress: () => void;
}) {
  return (
    <Pressable style={styles.contactCard} onPress={() => { Haptics.selectionAsync(); onPress(); }}>
      <View style={styles.contactIconBox}>
        <Icon size={22} color="#7000FF" />
      </View>
      <Text style={styles.contactTitle}>{title}</Text>
      <Text style={styles.contactSubtitle}>{subtitle}</Text>
      <View style={styles.contactArrow}>
        <ExternalLink size={12} color="#555" />
      </View>
    </Pressable>
  );
}

function ActionItem({ icon: Icon, label, desc, onPress, isLast }: {
  icon: any; label: string; desc: string; onPress: () => void; isLast?: boolean;
}) {
  return (
    <Pressable
      style={[styles.actionItem, isLast && { borderBottomWidth: 0 }]}
      onPress={() => { Haptics.selectionAsync(); onPress(); }}
    >
      <View style={styles.actionIconBox}>
        <Icon size={18} color="#FFF" />
      </View>
      <View style={styles.actionText}>
        <Text style={styles.actionLabel}>{label}</Text>
        <Text style={styles.actionDesc}>{desc}</Text>
      </View>
      <ExternalLink size={14} color="#333" />
    </Pressable>
  );
}

function SocialBtn({ icon: Icon, label, onPress }: {
  icon: any; label: string; onPress: () => void;
}) {
  return (
    <Pressable style={styles.socialBtn} onPress={() => { Haptics.selectionAsync(); onPress(); }}>
      <Icon size={20} color="#FFF" />
      <Text style={styles.socialLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  ambientGlow: {
    position: "absolute", top: -150, alignSelf: "center",
    width: width, height: 400,
    backgroundColor: "rgba(112,0,255,0.04)", borderRadius: 200,
  },

  headerRow: {
    paddingHorizontal: 24, flexDirection: "row",
    justifyContent: "space-between", alignItems: "center", height: 60,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: "#111", alignItems: "center", justifyContent: "center",
  },
  headerTitle: { color: "#FFF", fontSize: 16, fontWeight: "700" },

  heroSection: { alignItems: "center", marginTop: 36, marginBottom: 10, paddingHorizontal: 24 },
  iconCircle: {
    width: 72, height: 72, borderRadius: 24,
    backgroundColor: "#7000FF", alignItems: "center", justifyContent: "center",
    marginBottom: 16,
  },
  heroTitle: { fontSize: 28, color: "#FFF", fontWeight: "800", letterSpacing: -0.5 },
  heroSubtitle: { color: "#444", fontSize: 14, fontWeight: "600", marginTop: 6 },

  content: { paddingHorizontal: 24, marginTop: 24 },

  sectionLabel: {
    color: "#333", fontSize: 10, fontWeight: "900",
    letterSpacing: 2, marginBottom: 12,
  },

  // Contact Cards
  contactGrid: { flexDirection: "row", gap: 12 },
  contactCard: {
    flex: 1, backgroundColor: "#0A0A0A", borderRadius: 24,
    borderWidth: 1, borderColor: "#151515", padding: 20,
  },
  contactIconBox: {
    width: 44, height: 44, borderRadius: 14,
    backgroundColor: "#7000FF15", alignItems: "center", justifyContent: "center",
    marginBottom: 12,
  },
  contactTitle: { color: "#FFF", fontSize: 14, fontWeight: "700" },
  contactSubtitle: { color: "#555", fontSize: 12, fontWeight: "500", marginTop: 4 },
  contactArrow: { marginTop: 12 },

  // Action Items
  menuContainer: {
    backgroundColor: "#0A0A0A", borderRadius: 24,
    borderWidth: 1, borderColor: "#151515", overflow: "hidden",
  },
  actionItem: {
    flexDirection: "row", alignItems: "center", gap: 14,
    padding: 18, borderBottomWidth: 1, borderBottomColor: "#151515",
  },
  actionIconBox: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: "#151515", alignItems: "center", justifyContent: "center",
  },
  actionText: { flex: 1 },
  actionLabel: { color: "#CCC", fontSize: 15, fontWeight: "600" },
  actionDesc: { color: "#444", fontSize: 12, fontWeight: "500", marginTop: 2 },

  // FAQ
  faqContainer: {
    backgroundColor: "#0A0A0A", borderRadius: 24,
    borderWidth: 1, borderColor: "#151515", overflow: "hidden",
  },
  faqItem: {
    borderBottomWidth: 1, borderBottomColor: "#151515",
  },
  faqQuestion: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", padding: 18, gap: 12,
  },
  faqQuestionText: { color: "#CCC", fontSize: 14, fontWeight: "600", flex: 1 },
  faqAnswer: {
    color: "#666", fontSize: 13, lineHeight: 20, fontWeight: "500",
    paddingHorizontal: 18, paddingBottom: 18,
  },

  // Social
  socialRow: { flexDirection: "row", gap: 12 },
  socialBtn: {
    flex: 1, backgroundColor: "#0A0A0A", borderRadius: 18,
    borderWidth: 1, borderColor: "#151515",
    paddingVertical: 16, alignItems: "center", gap: 8,
  },
  socialLabel: { color: "#666", fontSize: 11, fontWeight: "700" },

  footerText: {
    textAlign: "center", color: "#2A2A2A",
    fontSize: 12, fontWeight: "500",
    marginTop: 32, lineHeight: 18,
  },
});
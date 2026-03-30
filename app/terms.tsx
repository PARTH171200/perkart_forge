import { useRouter } from "expo-router";
import { ArrowLeft, FileText } from "lucide-react-native";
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

export default function TermsScreen() {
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
        <Text style={styles.headerTitle}>Terms & Conditions</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: 60 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <Animated.View entering={FadeInDown.duration(600)} style={styles.heroSection}>
          <View style={styles.iconCircle}>
            <FileText size={32} color="#FFF" />
          </View>
          <Text style={styles.heroTitle}>Terms & Conditions</Text>
          <Text style={styles.heroCaption}>
            Please read these terms carefully before using Perkart services.
          </Text>
          <Text style={styles.heroSubtitle}>Effective Date: March 19, 2026</Text>
        </Animated.View>

        {/* Sections */}
        <Animated.View
          entering={FadeInDown.duration(700).delay(100)}
          style={styles.content}
        >
          <Section number="01" title="Acceptance of Terms">
            <BodyText>
              By accessing or using Perkart services, you agree to these Terms & Conditions
              ("Terms"). If you do not agree, do not use the services.
            </BodyText>
          </Section>

          <Section number="02" title="Eligibility & Accounts">
            <BodyText>
              You must be at least 18 years old and capable of forming a contract under
              Indian law. You are responsible for account credentials and for all activities
              under your account. Promptly notify us of suspected compromise.
            </BodyText>
          </Section>

          <Section number="03" title="Plans, Billing & Taxes">
            {[
              { label: "Plan tiers", desc: "Free, Premium (₹899/mo), Pro (₹3,999/mo) & Enterprise (₹60,000/mo)." },
              { label: "Currency", desc: "Fees are billed in INR unless otherwise specified." },
              { label: "Taxes", desc: "GST and applicable levies are additional to stated prices." },
              { label: "Refunds", desc: "Except as mandated by law or our refund policy, fees are non-refundable." },
              { label: "Changes", desc: "We may change prices or features with prior notice." },
            ].map((item, i) => (
              <View key={i} style={styles.bulletItem}>
                <View style={styles.bulletDot} />
                <Text style={styles.bulletText}>
                  <Text style={styles.bulletLabel}>{item.label}: </Text>
                  {item.desc}
                </Text>
              </View>
            ))}
          </Section>

          <Section number="04" title="License & Permitted Use">
            <BodyText>
              Perkart grants you a limited, non-exclusive, non-transferable, revocable
              license to access and use the services for lawful purposes. You will comply
              with all applicable laws and these Terms.
            </BodyText>
          </Section>

          <Section number="05" title="User Content & License to Perkart">
            <BodyText>
              You retain ownership of images and content you submit. You grant Perkart a
              worldwide, royalty-free license to host, process, analyze, reproduce, and
              create derivative works from such content solely to provide and improve the
              services, ensure safety/security, comply with law, and develop features.
            </BodyText>
          </Section>

          <Section number="06" title="Acceptable Use & Prohibited Conduct">
            {[
              { label: "Content", desc: "No unlawful, harmful, defamatory, obscene, or infringing content." },
              { label: "Technical", desc: "No reverse engineering, decompiling, scraping, automated bulk requests, or circumvention of technical controls." },
              { label: "Security", desc: "No security testing except under a written authorization." },
              { label: "Privacy", desc: "No attempts to violate privacy, intellectual property, or publicity rights of others." },
            ].map((item, i) => (
              <View key={i} style={styles.bulletItem}>
                <View style={styles.bulletDot} />
                <Text style={styles.bulletText}>
                  <Text style={styles.bulletLabel}>{item.label}: </Text>
                  {item.desc}
                </Text>
              </View>
            ))}
          </Section>

          <Section number="07" title="Content Moderation, Notice & Takedown">
            <BodyText>
              We may remove or disable access to content that violates law or policy upon
              actual knowledge, government/Board notice, or valid rights-holder notice.
              Users must not re-upload restricted content. We maintain a grievance mechanism
              and cooperate with lawful requests.
            </BodyText>
          </Section>

          <Section number="08" title="Intellectual Property">
            <BodyText>
              Perkart and its licensors own all rights in the platform, including software,
              models, logos, and trademarks. You may not use Perkart marks without written
              permission.
            </BodyText>
          </Section>

          <Section number="09" title="Confidentiality & Data Protection">
            <BodyText>
              Both parties will keep non-public information confidential. Perkart will
              process personal data per the Privacy Policy and applicable law. You will not
              upload another person's personal data without lawful basis and will comply
              with consent obligations where required.
            </BodyText>
          </Section>

          <Section number="10" title="Third-Party Services">
            <BodyText>
              Certain features rely on third-party services (e.g., hosting, payments,
              analytics). Their terms and privacy practices apply; Perkart is not
              responsible for their acts or omissions.
            </BodyText>
          </Section>

          <Section number="11" title="Termination & Suspension">
            <BodyText>
              We may suspend or terminate access for violations, non-payment, fraud/abuse,
              legal risk, or per governmental/legal directive. You may cease use at any
              time. On termination, your license ends and we may retain limited records
              per law.
            </BodyText>
          </Section>

          <Section number="12" title="Indemnity">
            <BodyText>
              You agree to indemnify and hold harmless Perkart, its directors, officers,
              employees, and agents from claims arising out of your use of the services,
              violation of these Terms, or infringement of any rights by your content or
              conduct.
            </BodyText>
          </Section>

          <Section number="13" title="Governing Law & Dispute Resolution">
            <BodyText>
              These Terms are governed by the laws of India. Courts and tribunals in
              Bengaluru, Karnataka shall have exclusive jurisdiction. Without limiting
              statutory rights, the parties will first attempt amicable resolution through
              the Grievance Officer.
            </BodyText>
          </Section>

          <Section number="14" title="Changes to Terms">
            <BodyText>
              We may update these Terms; material changes will be notified in advance.
              Continued use constitutes acceptance.
            </BodyText>
          </Section>

          <Section number="15" title="Miscellaneous">
            {[
              { label: "Assignment", desc: "You may not assign these Terms without our consent; we may assign to an affiliate or acquirer." },
              { label: "Force Majeure", desc: "We are not liable for delays/failures due to events beyond reasonable control." },
              { label: "Severability", desc: "If any provision is held invalid, the remainder remains in effect." },
              { label: "Entire Agreement", desc: "These Terms, together with the Privacy Policy and Disclaimer, form the entire agreement between you and Perkart." },
            ].map((item, i) => (
              <View key={i} style={styles.bulletItem}>
                <View style={styles.bulletDot} />
                <Text style={styles.bulletText}>
                  <Text style={styles.bulletLabel}>{item.label}: </Text>
                  {item.desc}
                </Text>
              </View>
            ))}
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
    backgroundColor: "rgba(112,0,255,0.04)",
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
    backgroundColor: "#7000FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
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

  content: { paddingHorizontal: 24, marginTop: 24 },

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
    backgroundColor: "#7000FF22",
    alignItems: "center",
    justifyContent: "center",
  },

  sectionNumberText: {
    color: "#7000FF",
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

  bulletItem: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 10,
    alignItems: "flex-start",
  },

  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#7000FF",
    marginTop: 8,
    flexShrink: 0,
  },

  bulletLabel: { color: "#CCC", fontWeight: "700" },

  bulletText: {
    color: "#888",
    fontSize: 14,
    lineHeight: 22,
    flex: 1,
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
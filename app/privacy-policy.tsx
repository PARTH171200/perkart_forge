import { useRouter } from "expo-router";
import { ArrowLeft, ShieldCheck, Mail, MapPin } from "lucide-react-native";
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

export default function PrivacyPolicyScreen() {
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
        <Text style={styles.headerTitle}>Privacy Policy</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: 60 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <Animated.View entering={FadeInDown.duration(600)} style={styles.heroSection}>
          <View style={styles.iconCircle}>
            <ShieldCheck size={32} color="#FFF" />
          </View>
          <Text style={styles.heroTitle}>Privacy Policy</Text>
          <Text style={styles.heroCaption}>
            We act as a Data Fiduciary under the DPDP Act, 2023.
          </Text>
          <Text style={styles.heroSubtitle}>Last Updated: March 19, 2026</Text>
        </Animated.View>

        {/* Sections */}
        <Animated.View
          entering={FadeInDown.duration(700).delay(100)}
          style={styles.content}
        >
          <Section number="01" title="Introduction">
            <BodyText>
              This Privacy Policy explains how Perkart ("we", "us", "our") collects, uses,
              discloses, and protects personal data when you use Perkart Forge and other
              Perkart digital services. We act as a Data Fiduciary under the DPDP Act, 2023
              for personal data we process.
            </BodyText>
          </Section>

          <Section number="02" title="Scope & Applicability">
            <BodyText>
              This Policy applies to digital personal data collected online or digitised from
              offline sources in connection with Perkart services offered to individuals in
              India. It also applies to processing by our service providers acting on our
              behalf (Data Processors).
            </BodyText>
          </Section>

          <Section number="03" title="Categories of Data We Collect">
            {[
              { label: "Account Data", desc: "Name, email, mobile number, organisation, role." },
              { label: "Content & Inputs", desc: "Images uploaded/captured, prompts, annotations, feedback." },
              { label: "Technical Data", desc: "Device identifiers, IP address, OS/browser, app telemetry, logs, cookies, pixels, SDK diagnostics." },
              { label: "Transactional Data", desc: "Plan selection, invoices, limited payment instrument identifiers (processed via PCI-DSS compliant payment gateways)." },
              { label: "Communications", desc: "Support tickets, grievance submissions, consent records." },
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

          <Section number="04" title="Lawful Grounds & Purposes of Processing">
            <BodyText>
              We process personal data based on: (a) consent; and/or (b) certain legitimate
              uses permitted by law (e.g., data voluntarily provided for a specific purpose,
              compliance, prevention of fraud/IT incidents). We use data to: deliver and
              improve services; perform AI analysis on uploaded images; personalise
              experience; provide customer support; ensure security; comply with law; and
              enforce our Terms.
            </BodyText>
          </Section>

          <Section number="05" title="Children's Data">
            <BodyText>
              Perkart is intended for users aged 18+. We do not knowingly collect personal
              data of children. Where processing is unavoidable, we will obtain verifiable
              parental/lawful guardian consent.
            </BodyText>
          </Section>

          <Section number="06" title="Notice & Consent Management">
            {[
              "Transparent notices: Identify Perkart, purposes, data items, rights, grievance contact, and Data Protection Board route.",
              "Consent: Free, specific, informed, unconditional, and unambiguous — recorded via clear affirmative action.",
              "Withdrawal: Withdrawal of consent is as easy as giving consent; upon withdrawal we cease processing except where retention is required by law.",
            ].map((text, i) => (
              <View key={i} style={styles.bulletItem}>
                <View style={styles.bulletDot} />
                <Text style={styles.bulletText}>{text}</Text>
              </View>
            ))}
          </Section>

          <Section number="07" title="Data Sharing & International Transfers">
            <BodyText>
              We do not sell personal data. We share limited data with vetted service
              providers (cloud hosting, security, analytics, payments, CRM) under data
              processing agreements.
            </BodyText>
            <BodyText style={{ marginTop: 10 }}>
              Cross-border transfers may occur subject to applicable law and contractual
              safeguards. We will not transfer personal data to jurisdictions restricted by
              government notification.
            </BodyText>
          </Section>

          <Section number="08" title="Security Measures">
            {[
              "In transit: Encryption in transit, access controls, least-privilege, MFA, network segmentation.",
              "Development: Secure development lifecycle, vulnerability management, periodic penetration tests.",
              "Vendors: Due diligence and contractual data protection obligations.",
              "Incidents: Response playbooks and breach notification processes as required by law.",
            ].map((text, i) => (
              <View key={i} style={styles.bulletItem}>
                <View style={styles.bulletDot} />
                <Text style={styles.bulletText}>{text}</Text>
              </View>
            ))}
          </Section>

          <Section number="09" title="Retention & Minimisation">
            <BodyText>
              We retain personal data only for as long as necessary for stated purposes or
              as required by law (e.g., tax/accounting). We periodically review retention
              schedules and irreversibly delete or de-identify data once the purpose is
              exhausted.
            </BodyText>
          </Section>

          <Section number="10" title="Your Rights">
            {[
              "Access: Right to access information about your personal data processed by us.",
              "Correction & Erasure: Right to correction and erasure of personal data, subject to legal retention.",
              "Grievance Redressal: Right to grievance redressal and escalation to the Data Protection Board of India.",
              "Nomination: Right to nominate another person to exercise rights in case of death or incapacity.",
            ].map((text, i) => (
              <View key={i} style={styles.bulletItem}>
                <View style={styles.bulletDot} />
                <Text style={styles.bulletText}>{text}</Text>
              </View>
            ))}
          </Section>

          <Section number="11" title="Cookies & Tracking Technologies">
            <BodyText>
              We use cookies and similar technologies for functionality, security, and
              analytics. You can control cookies via browser/app settings; disabling may
              impact functionality.
            </BodyText>
          </Section>

          <Section number="12" title="Grievance & Contact">
            <View style={styles.contactCard}>
              <Text style={styles.contactLabel}>REGISTERED ADDRESS</Text>
              <View style={styles.contactRow}>
                <MapPin size={16} color="#7000FF" style={{ marginTop: 2 }} />
                <Text style={styles.contactText}>
                  No. 74, MASS Complex, 3rd Floor, Sarakki Industrial Layout,{"\n"}
                  JP Nagar 3rd Phase, 15th Cross Road,{"\n"}
                  Bangalore – 560078, Karnataka, India.
                </Text>
              </View>
              <Text style={[styles.contactLabel, { marginTop: 16 }]}>EMAIL SUPPORT</Text>
              <View style={styles.contactRow}>
                <Mail size={16} color="#7000FF" />
                <Text style={styles.contactText}>support@perkart.in</Text>
              </View>
            </View>
          </Section>

          <Section number="13" title="Updates to this Policy">
            <BodyText>
              We may update this Policy to reflect legal or operational changes. Material
              changes will be notified via the service or email. The "Effective" date at the
              top will be updated.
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
    color: "#7000FF",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 6,
    textAlign: "center",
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

  contactCard: {
    backgroundColor: "#111",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#1A1A1A",
  },

  contactLabel: {
    color: "#444",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginBottom: 8,
  },

  contactRow: {
    flexDirection: "row",
    gap: 10,
    alignItems: "flex-start",
  },

  contactText: {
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
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  ArrowLeft,
  Check,
  Crown,
  Lock,
  Star,
  Zap,
  Building2,
  CheckCircle,
  Clock,
  Shield,
} from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  Dimensions,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
  Alert,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Linking,
} from "react-native";
import Animated, { FadeInDown, FadeIn, ZoomIn } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  initConnection,
  getSubscriptions,
  requestSubscription,
  purchaseUpdatedListener,
  purchaseErrorListener,
  finishTransaction,
  getActiveSubscriptions,
  type Purchase,
  type PurchaseError,
  type Subscription,
} from "react-native-iap";

const { width } = Dimensions.get("window");

const PRODUCT_IDS = {
  premium: "in.perkart.app.premium.yearly",
  pro: "in.perkart.app.pro.yearly",
};

const PLANS = [
  {
    id: "free",
    type: "free",
    name: "FREE PLAN",
    price: "₹0",
    productId: null,
    features: [
      { text: "10 searches per day", included: true },
      { text: "Ads will be shown", included: true },
      { text: "No expert advice", included: false },
    ],
  },
  {
    id: "premium",
    type: "premium",
    name: "PREMIUM PLAN",
    price: "₹899",
    productId: PRODUCT_IDS.premium,
    features: [
      { text: "Unlimited searches", included: true },
      { text: "No ads", included: true },
      { text: "No expert advice", included: false },
    ],
  },
  {
    id: "pro",
    type: "pro",
    name: "PRO PLAN",
    price: "₹3,999",
    productId: PRODUCT_IDS.pro,
    features: [
      { text: "Unlimited access", included: true },
      { text: "One-time strategic write-up", included: true },
      { text: "Actionable insights for your idea", included: true },
      { text: "Business support access", included: true },
    ],
  },
];

const iconMap: Record<string, any> = {
  free: Zap,
  premium: Star,
  pro: Crown,
};

// ─── Payment Status Modal ──────────────────────────────────────────────────
type PaymentStatus = "processing" | "verifying" | "success" | "failed" | null;

const PaymentStatusModal = ({
  status,
  planName,
  onClose,
}: {
  status: PaymentStatus;
  planName: string;
  onClose: () => void;
}) => {
  if (!status) return null;

  const configs = {
    processing: {
      icon: null,
      spinner: true,
      title: "Processing Payment",
      subtitle: "Please wait while Apple processes your payment...",
      color: "#FBBF24",
      showBtn: false,
    },
    verifying: {
      icon: null,
      spinner: true,
      title: "Verifying Purchase",
      subtitle: "Confirming your subscription with Apple...",
      color: "#60A5FA",
      showBtn: false,
    },
    success: {
      icon: "✓",
      spinner: false,
      title: "Payment Successful!",
      subtitle: `Welcome to ${planName}! Your subscription is now active.`,
      color: "#34D399",
      showBtn: true,
    },
    failed: {
      icon: "✕",
      spinner: false,
      title: "Payment Failed",
      subtitle: "Something went wrong. Please try again.",
      color: "#EF4444",
      showBtn: true,
    },
  };

  const config = configs[status];

  return (
    <Modal visible transparent animationType="fade">
      <View style={paymentStyles.overlay}>
        <BlurView intensity={90} tint="dark" style={StyleSheet.absoluteFill} />
        <Animated.View entering={ZoomIn.duration(300)} style={paymentStyles.card}>

          <View style={[paymentStyles.iconWrap, { borderColor: `${config.color}33`, backgroundColor: `${config.color}11` }]}>
            {config.spinner ? (
              <ActivityIndicator size="large" color={config.color} />
            ) : (
              <Text style={[paymentStyles.iconText, { color: config.color }]}>
                {config.icon}
              </Text>
            )}
          </View>

          {(status === "processing" || status === "verifying") && (
            <Animated.View entering={FadeIn.duration(400)} style={paymentStyles.steps}>
              <StatusStep label="Connecting to App Store" done={true} color="#34D399" />
              <StatusStep label="Processing payment" done={status === "verifying"} active={status === "processing"} color="#FBBF24" />
              <StatusStep label="Verifying subscription" done={false} active={status === "verifying"} color="#60A5FA" />
            </Animated.View>
          )}

          {status === "success" && (
            <Animated.View entering={FadeIn.delay(200).duration(400)} style={paymentStyles.successDetails}>
              <View style={paymentStyles.successRow}>
                <Shield size={14} color="#34D399" />
                <Text style={paymentStyles.successRowText}>Subscription activated</Text>
              </View>
              <View style={paymentStyles.successRow}>
                <CheckCircle size={14} color="#34D399" />
                <Text style={paymentStyles.successRowText}>All features unlocked</Text>
              </View>
              <View style={paymentStyles.successRow}>
                <Clock size={14} color="#34D399" />
                <Text style={paymentStyles.successRowText}>Auto-renews yearly</Text>
              </View>
            </Animated.View>
          )}

          <Text style={paymentStyles.title}>{config.title}</Text>
          <Text style={paymentStyles.subtitle}>{config.subtitle}</Text>

          {config.showBtn && (
            <Pressable
              style={[paymentStyles.btn, { backgroundColor: config.color }]}
              onPress={onClose}
            >
              <Text style={paymentStyles.btnText}>
                {status === "success" ? "Start Exploring →" : "Try Again"}
              </Text>
            </Pressable>
          )}

          {(status === "processing" || status === "verifying") && (
            <Text style={paymentStyles.securityNote}>🔒 Secured by Apple Pay</Text>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
};

const StatusStep = ({
  label, done, active, color,
}: {
  label: string; done: boolean; active?: boolean; color: string;
}) => (
  <View style={paymentStyles.step}>
    <View style={[
      paymentStyles.stepDot,
      done && { backgroundColor: "#34D399" },
      active && { backgroundColor: color, borderColor: color },
      !done && !active && { backgroundColor: "transparent", borderColor: "#333" },
    ]}>
      {done && <Check size={8} color="#000" strokeWidth={3} />}
      {active && <ActivityIndicator size="small" color="#000" style={{ transform: [{ scale: 0.5 }] }} />}
    </View>
    <Text style={[
      paymentStyles.stepLabel,
      done && { color: "#34D399" },
      active && { color },
      !done && !active && { color: "#444" },
    ]}>
      {label}
    </Text>
  </View>
);

// ─── Enterprise Form Modal ─────────────────────────────────────────────────
const EnterpriseModal = ({ visible, onClose }: { visible: boolean; onClose: () => void }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!name || !email || !company) {
      Alert.alert("Missing Info", "Please fill in name, email, and company.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("https://api.perkart.in/api/enterprise-inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, company, message }),
      });
      if (res.ok) {
        Alert.alert("Request Sent! ✅", "Our team will reach out to you within 24 hours.", [{ text: "OK", onPress: onClose }]);
        setName(""); setEmail(""); setCompany(""); setMessage("");
      } else throw new Error("Server error");
    } catch (err) {
      const subject = encodeURIComponent("Enterprise Plan Inquiry - Perkart");
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nCompany: ${company}\nMessage: ${message}`);
      Linking.openURL(`mailto:support@perkart.in?subject=${subject}&body=${body}`);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <View style={modalStyles.overlay}>
          <BlurView intensity={80} tint="dark" style={StyleSheet.absoluteFill} />
          <View style={modalStyles.card}>
            <View style={modalStyles.header}>
              <View>
                <Text style={modalStyles.title}>Enterprise Plan</Text>
                <Text style={modalStyles.subtitle}>₹60,000 · Custom Solution</Text>
              </View>
              <Pressable onPress={onClose} style={modalStyles.closeBtn}>
                <Text style={modalStyles.closeBtnText}>✕</Text>
              </Pressable>
            </View>
            <Text style={modalStyles.desc}>
              Get a fully tailored innovation intelligence solution for your organisation. Our team will reach out within 24 hours.
            </Text>
            <View style={modalStyles.form}>
              <EnterpriseInput placeholder="Full Name *" value={name} onChangeText={setName} />
              <EnterpriseInput placeholder="Work Email *" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
              <EnterpriseInput placeholder="Company Name *" value={company} onChangeText={setCompany} />
              <EnterpriseInput placeholder="Tell us about your needs (optional)" value={message} onChangeText={setMessage} multiline numberOfLines={3} />
            </View>
            <Pressable style={[modalStyles.submitBtn, submitting && { opacity: 0.6 }]} onPress={handleSubmit} disabled={submitting}>
              {submitting ? <ActivityIndicator color="#000" /> : <Text style={modalStyles.submitText}>Send Request →</Text>}
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const EnterpriseInput = ({ multiline, ...props }: any) => (
  <TextInput
    {...props}
    style={[modalStyles.input, multiline && { height: 80, textAlignVertical: "top", paddingTop: 12 }]}
    placeholderTextColor="rgba(255,255,255,0.25)"
    multiline={multiline}
  />
);

// ─── Feature Row ───────────────────────────────────────────────────────────
const FeatureRow = ({ text, included }: { text: string; included: boolean }) => (
  <View style={styles.featureRow}>
    {included ? (
      <View style={styles.checkIcon}>
        <Check size={10} color="#FFF" strokeWidth={3} />
      </View>
    ) : (
      <Lock size={10} color="#333" />
    )}
    <Text style={[styles.featureText, { color: included ? "#888" : "#333" }]}>{text}</Text>
  </View>
);

// ─── Plan Card ─────────────────────────────────────────────────────────────
const PlanCard = ({ plan, index, activePlanId, storeProduct, onSubscribe, purchasing }: any) => {
  const isBestValue = plan.type === "pro";
  const isActive = activePlanId === plan.id;
  const IconComponent = iconMap[plan.type] || Zap;
  const isFree = plan.type === "free";
  const displayPrice = storeProduct?.localizedPrice ?? plan.price;

  return (
    <Animated.View entering={FadeInDown.delay(index * 100)} style={styles.cardWrapper}>
      <BlurView intensity={isBestValue ? 40 : 10} tint="dark" style={[styles.cardContainer, isBestValue && styles.proCard]}>
        {isBestValue && (
          <View style={styles.bestValueBadge}>
            <Text style={styles.bestValueText}>BEST VALUE</Text>
          </View>
        )}
        <View style={styles.cardHeader}>
          <View style={styles.iconCircle}>
            <IconComponent size={18} color={isBestValue ? "#FFF" : "#555"} />
          </View>
          <Text style={[styles.planLabel, isBestValue && { color: "#FFF" }]}>{plan.name}</Text>
        </View>
        <View style={styles.priceContainer}>
          <Text style={styles.priceAmount}>{isFree ? "FREE" : displayPrice}</Text>
          {!isFree && <Text style={styles.duration}>/YR</Text>}
        </View>
        <View style={styles.featureList}>
          {plan.features.map((f: any, i: number) => (
            <FeatureRow key={i} text={f.text} included={f.included} />
          ))}
        </View>
        <Pressable
          disabled={isActive || purchasing}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
            onSubscribe(plan);
          }}
          style={({ pressed }) => [
            styles.cta,
            isBestValue ? styles.ctaPro : styles.ctaStandard,
            pressed && { opacity: 0.8 },
            (isActive || purchasing) && { opacity: 0.5 },
          ]}
        >
          <Text style={[styles.ctaText, isBestValue ? { color: "#000" } : { color: "#FFF" }]}>
            {isActive ? "✓ Current Plan" : isFree ? "Continue Free" : "Subscribe"}
          </Text>
        </Pressable>
      </BlurView>
    </Animated.View>
  );
};

// ─── Main Screen ───────────────────────────────────────────────────────────
export default function PlansScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [activePlanId, setActivePlanId] = useState<string>("free");
  const [storeProducts, setStoreProducts] = useState<Record<string, Subscription>>({});
  const [showEnterprise, setShowEnterprise] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(null);
  const [purchasingPlanName, setPurchasingPlanName] = useState("");

  useEffect(() => {
    setupIAP();
  }, []);

  const setupIAP = async () => {
    try {
      await initConnection();

      // ── Check active subscriptions ──
      const activeSubs = await getActiveSubscriptions([]);
      for (const sub of activeSubs) {
        if (sub.productId === PRODUCT_IDS.pro) {
          setActivePlanId("pro");
          break;
        } else if (sub.productId === PRODUCT_IDS.premium) {
          setActivePlanId("premium");
        }
      }

      // ── Fetch subscription products (not fetchProducts) ──
      const skus = [PRODUCT_IDS.premium, PRODUCT_IDS.pro];
      const products = await getSubscriptions({ skus });

      const productMap: Record<string, Subscription> = {};
      products.forEach((p: any) => {
        if (p.productId === PRODUCT_IDS.premium) productMap["premium"] = p;
        if (p.productId === PRODUCT_IDS.pro) productMap["pro"] = p;
      });
      setStoreProducts(productMap);
    } catch (err) {
      console.log("IAP setup error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = async (plan: any) => {
    if (plan.type === "free") {
      router.back();
      return;
    }
    if (!plan.productId) return;

    setPurchasingPlanName(plan.name);
    setPaymentStatus("processing");
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // ── Listeners FIRST ──
    const purchaseUpdateSub = purchaseUpdatedListener(async (purchase: Purchase) => {
      try {
        if (purchase.productId !== plan.productId) return;

        setPaymentStatus("verifying");
        await finishTransaction({ purchase, isConsumable: false });

        // Notify backend
        try {
          const userId = await AsyncStorage.getItem("user_id");
          const token = await AsyncStorage.getItem("token");
          if (userId && token) {
            await fetch("http://api.perkart.in/api/subscriptions/activate", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                plan_type: plan.type,
                product_id: purchase.productId,
                transaction_id: purchase.transactionId,
              }),
            });
          }
        } catch (backendErr) {
          console.log("Backend activation error:", backendErr);
        }

        setActivePlanId(plan.id);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setPaymentStatus("success");
      } catch (err) {
        console.log("Finish transaction error:", err);
        setPaymentStatus("failed");
      } finally {
        purchaseUpdateSub.remove();
        purchaseErrorSub.remove();
      }
    });

    const purchaseErrorSub = purchaseErrorListener((error: PurchaseError) => {
      console.log("Purchase error code:", error.code, "message:", error.message);

      const cancelled =
        String(error.code) === "E_USER_CANCELLED" ||
        error.message?.toLowerCase().includes("cancel");

      if (cancelled) {
        setPaymentStatus(null);
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        setPaymentStatus("failed");
      }

      purchaseUpdateSub.remove();
      purchaseErrorSub.remove();
    });

    // ── requestSubscription — correct for subscription products in v14 ──
    try {
      await requestSubscription({
        sku: plan.productId,
        andDangerouslyFinishTransactionAutomaticallyIOS: false,
      });
    } catch (err: any) {
      console.log("Request subscription error:", err);

      const cancelled =
        String(err.code) === "E_USER_CANCELLED" ||
        err.message?.toLowerCase().includes("cancel");

      if (!cancelled) {
        setPaymentStatus("failed");
      } else {
        setPaymentStatus(null);
      }

      purchaseUpdateSub.remove();
      purchaseErrorSub.remove();
    }
  };

  const handlePaymentClose = () => {
    if (paymentStatus === "success") {
      setPaymentStatus(null);
      router.back();
    } else {
      setPaymentStatus(null);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: "#000", justifyContent: "center", alignItems: "center", gap: 16 }}>
        <ActivityIndicator size="large" color="#FFF" />
        <Text style={{ color: "rgba(255,255,255,0.3)", fontSize: 14 }}>Loading plans...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={StyleSheet.absoluteFill}>
        <LinearGradient colors={["#0A0A0A", "#000"]} style={StyleSheet.absoluteFill} />
        <View style={styles.ambientLight} />
      </View>

      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <ArrowLeft size={22} color="#FFF" />
          </Pressable>
          <Text style={styles.headerTitle}>MEMBERSHIP</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={{ paddingBottom: 60 }} showsVerticalScrollIndicator={false}>
          <View style={styles.hero}>
            <Text style={styles.heroTitle}>Choose your{"\n"}power.</Text>
            <Text style={styles.heroSub}>Unlock the full potential of Perkart.</Text>
          </View>

          <View style={styles.list}>
            {PLANS.map((plan, index) => (
              <PlanCard
                key={plan.id}
                plan={plan}
                index={index}
                activePlanId={activePlanId}
                storeProduct={storeProducts[plan.type]}
                onSubscribe={handleSubscribe}
                purchasing={paymentStatus === "processing" || paymentStatus === "verifying"}
              />
            ))}

            {/* Enterprise Card */}
            <Animated.View entering={FadeInDown.delay(PLANS.length * 100)} style={styles.cardWrapper}>
              <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); setShowEnterprise(true); }}>
                <BlurView intensity={10} tint="dark" style={styles.enterpriseCard}>
                  <View style={styles.cardHeader}>
                    <View style={styles.iconCircle}>
                      <Building2 size={18} color="#888" />
                    </View>
                    <Text style={styles.planLabel}>ENTERPRISE PLAN</Text>
                  </View>
                  <View style={styles.priceContainer}>
                    <Text style={styles.priceAmount}>₹60,000</Text>
                    <Text style={styles.duration}>/CUSTOM</Text>
                  </View>
                  <View style={styles.featureList}>
                    {["Full platform access", "Dedicated account manager", "Custom integrations", "Priority support"].map((f, i) => (
                      <FeatureRow key={i} text={f} included={true} />
                    ))}
                  </View>
                  <View style={[styles.cta, styles.ctaEnterprise]}>
                    <Text style={[styles.ctaText, { color: "#FFF" }]}>Contact Us →</Text>
                  </View>
                </BlurView>
              </Pressable>
            </Animated.View>
          </View>

          <View style={styles.securityBadge}>
            <Text style={styles.securityText}>🔒 Payments secured by Apple</Text>
          </View>
          <Text style={styles.legalText}>
            Subscriptions auto-renew yearly. Cancel anytime in App Store settings.{"\n"}
            Payment charged to your Apple ID account.
          </Text>
        </ScrollView>
      </SafeAreaView>

      <PaymentStatusModal status={paymentStatus} planName={purchasingPlanName} onClose={handlePaymentClose} />
      <EnterpriseModal visible={showEnterprise} onClose={() => setShowEnterprise(false)} />
    </View>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────
const paymentStyles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 24 },
  card: { width: "100%", backgroundColor: "#0F0F0F", borderRadius: 28, padding: 28, alignItems: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.08)" },
  iconWrap: { width: 80, height: 80, borderRadius: 24, borderWidth: 1, alignItems: "center", justifyContent: "center", marginBottom: 20 },
  iconText: { fontSize: 32, fontWeight: "700" },
  title: { color: "#FFF", fontSize: 20, fontWeight: "800", letterSpacing: -0.5, textAlign: "center", marginBottom: 8 },
  subtitle: { color: "rgba(255,255,255,0.4)", fontSize: 14, textAlign: "center", lineHeight: 21, marginBottom: 24, maxWidth: "85%" },
  steps: { width: "100%", gap: 12, marginBottom: 20 },
  step: { flexDirection: "row", alignItems: "center", gap: 12 },
  stepDot: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  stepLabel: { fontSize: 14, fontWeight: "500" },
  successDetails: { width: "100%", gap: 10, marginBottom: 20, padding: 16, borderRadius: 16, backgroundColor: "rgba(52,211,153,0.06)", borderWidth: 1, borderColor: "rgba(52,211,153,0.15)" },
  successRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  successRowText: { color: "#34D399", fontSize: 13, fontWeight: "600" },
  btn: { width: "100%", height: 52, borderRadius: 14, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  btnText: { color: "#000", fontSize: 15, fontWeight: "700" },
  securityNote: { color: "rgba(255,255,255,0.2)", fontSize: 12, marginTop: 4 },
});

const modalStyles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "flex-end" },
  card: { backgroundColor: "#0F0F0F", borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 28, paddingBottom: 40, borderWidth: 1, borderColor: "rgba(255,255,255,0.08)" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 },
  title: { color: "#FFF", fontSize: 22, fontWeight: "800", letterSpacing: -0.5 },
  subtitle: { color: "#555", fontSize: 13, marginTop: 4, fontWeight: "500" },
  closeBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: "rgba(255,255,255,0.06)", alignItems: "center", justifyContent: "center" },
  closeBtnText: { color: "#888", fontSize: 14 },
  desc: { color: "rgba(255,255,255,0.4)", fontSize: 14, lineHeight: 21, marginBottom: 24 },
  form: { gap: 12, marginBottom: 20 },
  input: { backgroundColor: "rgba(255,255,255,0.04)", borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, color: "#FFF", fontSize: 15 },
  submitBtn: { height: 56, borderRadius: 18, backgroundColor: "#FFF", alignItems: "center", justifyContent: "center" },
  submitText: { color: "#000", fontSize: 15, fontWeight: "700" },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  ambientLight: { position: "absolute", top: -150, alignSelf: "center", width: width, height: 400, backgroundColor: "rgba(255,255,255,0.02)", borderRadius: 200 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, height: 60 },
  headerTitle: { color: "#FFF", fontSize: 12, fontWeight: "800", letterSpacing: 3, opacity: 0.5 },
  backBtn: { width: 40, height: 40, justifyContent: "center" },
  hero: { paddingHorizontal: 30, marginTop: 40, marginBottom: 40 },
  heroTitle: { color: "#FFF", fontSize: 48, fontWeight: "800", letterSpacing: -2, lineHeight: 48 },
  heroSub: { color: "#555", fontSize: 16, marginTop: 12, fontWeight: "500" },
  list: { paddingHorizontal: 20, gap: 16 },
  cardWrapper: { borderRadius: 32, overflow: "hidden" },
  cardContainer: { padding: 24, borderRadius: 32, borderWidth: 1, borderColor: "rgba(255,255,255,0.05)" },
  proCard: { backgroundColor: "rgba(255,255,255,0.03)", borderColor: "rgba(255,255,255,0.15)" },
  enterpriseCard: { padding: 24, borderRadius: 32, borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", backgroundColor: "rgba(255,255,255,0.02)" },
  bestValueBadge: { alignSelf: "flex-end", backgroundColor: "#FFF", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, marginBottom: 12 },
  bestValueText: { color: "#000", fontSize: 10, fontWeight: "800", letterSpacing: 1 },
  cardHeader: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 20 },
  iconCircle: { width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.05)", alignItems: "center", justifyContent: "center" },
  planLabel: { color: "#555", fontSize: 13, fontWeight: "700", letterSpacing: 1, textTransform: "uppercase" },
  priceContainer: { flexDirection: "row", alignItems: "baseline", marginBottom: 25 },
  priceAmount: { color: "#FFF", fontSize: 38, fontWeight: "800", letterSpacing: -1 },
  duration: { color: "#444", fontSize: 12, fontWeight: "700", marginLeft: 4 },
  featureList: { gap: 12, marginBottom: 30 },
  featureRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  checkIcon: { width: 18, height: 18, borderRadius: 9, backgroundColor: "#111", alignItems: "center", justifyContent: "center" },
  featureText: { fontSize: 14, fontWeight: "500" },
  cta: { height: 56, borderRadius: 18, justifyContent: "center", alignItems: "center" },
  ctaStandard: { backgroundColor: "#111", borderWidth: 1, borderColor: "#222" },
  ctaPro: { backgroundColor: "#FFF" },
  ctaEnterprise: { backgroundColor: "rgba(255,255,255,0.06)", borderWidth: 1, borderColor: "rgba(255,255,255,0.12)" },
  ctaText: { fontSize: 15, fontWeight: "700" },
  securityBadge: { alignItems: "center", marginTop: 24, marginBottom: 8 },
  securityText: { color: "rgba(255,255,255,0.2)", fontSize: 12, fontWeight: "500" },
  legalText: { color: "#333", fontSize: 11, textAlign: "center", paddingHorizontal: 30, marginTop: 8, lineHeight: 16 },
});
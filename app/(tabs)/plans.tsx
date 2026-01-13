import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import {
  ArrowRight,
  Briefcase,
  Check,
  Crown,
  Layers,
  Lock,
  Shield,
  Zap
} from "lucide-react-native";
import React, { useEffect, useState } from 'react';
import {
  Dimensions,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View
} from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  interpolate,
  Layout,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Defs, Path, Pattern, Rect } from "react-native-svg";

const { width } = Dimensions.get('window');

// --- 1. VISUAL ASSETS ---

const GridBackground = () => (
  <View style={StyleSheet.absoluteFill}>
    <LinearGradient colors={['#000000', '#0a0a0a', '#101015']} style={StyleSheet.absoluteFill} />
    <Svg height="100%" width="100%" style={{ opacity: 0.1 }}>
      <Defs>
        <Pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <Path d="M 20 0 L 0 0 0 20" fill="none" stroke="#eab308" strokeWidth="0.5" />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#grid)" />
    </Svg>
    <LinearGradient colors={['#000', 'transparent', '#000']} style={StyleSheet.absoluteFill} locations={[0, 0.5, 1]} />
  </View>
);

// The "Scanner" Light for the Active Card
const ActiveScanner = ({ color }: { color: string }) => {
  const scanY = useSharedValue(0);
  useEffect(() => {
    scanY.value = withRepeat(
      withSequence(withTiming(1, { duration: 2000, easing: Easing.linear }), withTiming(0, { duration: 0 })),
      -1, false
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    top: interpolate(scanY.value, [0, 1], [0, 400]),
    opacity: interpolate(scanY.value, [0, 0.1, 0.9, 1], [0, 1, 1, 0]),
  }));

  return (
    <Animated.View style={[style, { position: 'absolute', left: 0, right: 0, zIndex: 0 }]}>
      <LinearGradient colors={['transparent', color, 'transparent']} style={{ height: 1 }} />
      <LinearGradient colors={['transparent', color, 'transparent']} style={{ height: 30, opacity: 0.2 }} />
    </Animated.View>
  );
};

// --- 2. COMPONENTS ---

const FeatureRow = ({ text, included, accent }: any) => (
  <View style={styles.featureRow}>
    <View style={[styles.featureIcon, { backgroundColor: included ? 'rgba(255,255,255,0.1)' : 'transparent' }]}>
      {included ? (
        <Check size={10} color={accent} strokeWidth={4} />
      ) : (
        <Lock size={10} color="#3f3f46" />
      )}
    </View>
    <Text style={[styles.featureText, { color: included ? '#e4e4e7' : '#52525b' }]}>
      {text}
    </Text>
  </View>
);

const PlanCard = ({ plan, billing, index }: any) => {
  const isMonthly = billing === 'monthly';
  const price = isMonthly ? plan.price : Math.round(plan.yearlyPrice / 12);

  return (
    <Animated.View 
        entering={FadeInDown.delay(index * 150).springify()} 
        layout={Layout.springify()}
        style={styles.cardWrapper}
    >
      <Pressable 
        style={({pressed}) => [
            styles.cardContainer, 
            { borderColor: plan.popular ? plan.accent : 'rgba(255,255,255,0.1)' },
            pressed && { transform: [{scale: 0.98}] }
        ]}
      >
        {plan.popular && <ActiveScanner color={plan.accent} />}
        {plan.popular && (
             <LinearGradient 
                colors={[plan.accent, 'transparent']} 
                style={{ position: 'absolute', inset: 0, opacity: 0.1 }} 
             />
        )}

        <View style={styles.cardContent}>
            {/* Header */}
            <View style={styles.cardHeader}>
                <View style={[styles.iconBox, { borderColor: plan.accent }]}>
                    <plan.icon size={20} color={plan.accent} />
                </View>
                <View>
                    <Text style={styles.planName}>{plan.name}</Text>
                    <Text style={styles.planSub}>{plan.subtitle}</Text>
                </View>
                {plan.popular && (
                    <View style={[styles.popBadge, { backgroundColor: plan.accent }]}>
                        <Text style={styles.popText}>BEST VALUE</Text>
                    </View>
                )}
            </View>

            {/* Price Block */}
            <View style={styles.priceBlock}>
                <Text style={styles.currency}>₹</Text>
                <Text style={styles.amount}>{price}</Text>
                <Text style={styles.period}>/ mo</Text>
            </View>
            
            {/* Divider */}
            <View style={styles.divider}>
                <View style={[styles.dividerLine, { backgroundColor: plan.accent }]} />
            </View>

            {/* Features */}
            <View style={styles.features}>
                {plan.features.map((f: any, i: number) => (
                    <FeatureRow key={i} text={f.text} included={f.included} accent={plan.accent} />
                ))}
            </View>

            {/* CTA */}
            <Pressable style={[styles.ctaBtn, { backgroundColor: plan.popular ? plan.accent : 'rgba(255,255,255,0.1)' }]}>
                <Text style={[styles.ctaText, { color: plan.popular ? '#000' : '#fff' }]}>{plan.cta}</Text>
                {plan.popular && <ArrowRight size={16} color="#000" />}
            </Pressable>
        </View>

        {/* Tech Decor */}
        <View style={[styles.corner, { borderTopColor: plan.accent, borderLeftColor: plan.accent }]} />
        <View style={[styles.corner, { bottom: 0, right: 0, borderBottomWidth: 2, borderRightWidth: 2, borderBottomColor: plan.accent, borderRightColor: plan.accent, borderTopWidth: 0, borderLeftWidth: 0 }]} />

      </Pressable>
    </Animated.View>
  );
};

// --- 3. MAIN SCREEN ---

export default function PlansScreen() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const insets = useSafeAreaInsets();

  const PLANS = [
    {
      id: 'free',
      name: 'Free',
      subtitle: 'For getting started',
      price: 0,
      yearlyPrice: 0,
      popular: false,
      icon: Zap,
      accent: '#71717a', // Zinc
      features: [
        { text: '10 Scans / Month', included: true },
        { text: 'Basic Search', included: true },
        { text: 'Community Access', included: true },
        { text: 'PDF Reports', included: false },
        { text: 'Investor Database', included: false },
      ],
      cta: 'Current Plan',
    },
    {
      id: 'premium',
      name: 'Pro',
      subtitle: 'For creators & builders',
      price: 899,
      yearlyPrice: 8990,
      popular: true,
      icon: Crown,
      accent: '#eab308', // Gold
      features: [
        { text: 'Unlimited Scans', included: true },
        { text: 'Advanced AI Analysis', included: true },
        { text: 'Priority Support', included: true },
        { text: 'Export PDF Reports', included: true },
        { text: 'Beta Features', included: true },
      ],
      cta: 'Upgrade to Pro',
    },
    {
      id: 'corporate',
      name: 'Team',
      subtitle: 'For growing startups',
      price: 4599,
      yearlyPrice: 45990,
      popular: false,
      icon: Briefcase,
      accent: '#a855f7', // Purple
      features: [
        { text: 'Everything in Pro', included: true },
        { text: 'Investor Introductions', included: true },
        { text: 'Dedicated Manager', included: true },
        { text: 'API Access', included: true },
        { text: 'White-label Reports', included: true },
      ],
      cta: 'Contact Sales',
    }
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <GridBackground />

      <ScrollView contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        
        {/* Header */}
        <Animated.View 
            entering={FadeInDown.duration(600)} 
            style={[styles.header, { paddingTop: insets.top + 20 }]}
        >
            <View style={styles.headerIcon}>
                <Layers size={32} color="#eab308" />
            </View>
            <Text style={styles.title}>Subscription Plans</Text>
            <Text style={styles.subtitle}>
                Choose a plan that works for you. Upgrade anytime.
            </Text>
        </Animated.View>

        {/* Toggle (Frequency Slider) */}
        <Animated.View entering={FadeInDown.delay(100)} style={styles.toggleContainer}>
            <View style={styles.toggleTrack}>
                <Pressable 
                    onPress={() => { Haptics.selectionAsync(); setBillingCycle('monthly'); }}
                    style={[styles.toggleBtn, billingCycle === 'monthly' && styles.toggleActive]}
                >
                    <Text style={[styles.toggleText, billingCycle === 'monthly' && styles.textActive]}>Monthly</Text>
                </Pressable>
                
                <Pressable 
                    onPress={() => { Haptics.selectionAsync(); setBillingCycle('yearly'); }}
                    style={[styles.toggleBtn, billingCycle === 'yearly' && styles.toggleActive]}
                >
                    <Text style={[styles.toggleText, billingCycle === 'yearly' && styles.textActive]}>Yearly</Text>
                    {billingCycle === 'yearly' && (
                        <View style={styles.discountBadge}>
                            <Text style={styles.discountText}>-17%</Text>
                        </View>
                    )}
                </Pressable>
            </View>
        </Animated.View>

        {/* Plans */}
        <View style={styles.planList}>
            {PLANS.map((plan, index) => (
                <PlanCard key={plan.id} plan={plan} billing={billingCycle} index={index} />
            ))}
        </View>

        {/* Footer */}
        <Animated.View entering={FadeInDown.delay(600)} style={styles.footer}>
            <Shield size={14} color="#52525b" />
            <Text style={styles.footerText}>Secure Payment via Stripe</Text>
        </Animated.View>

      </ScrollView>
    </View>
  );
}

// --- STYLES ---

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  
  // Header
  header: { alignItems: 'center', marginBottom: 30, paddingHorizontal: 24 },
  headerIcon: { width: 64, height: 64, backgroundColor: 'rgba(234, 179, 8, 0.1)', borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: 16, borderWidth: 1, borderColor: 'rgba(234, 179, 8, 0.2)' },
  title: { color: '#FFF', fontSize: 32, fontWeight: '800', marginBottom: 8, letterSpacing: 1 },
  subtitle: { color: '#a1a1aa', textAlign: 'center', fontSize: 16, lineHeight: 22, maxWidth: 280 },

  // Toggle
  toggleContainer: { alignItems: 'center', marginBottom: 40 },
  toggleTrack: { flexDirection: 'row', backgroundColor: '#18181b', borderRadius: 100, padding: 4, borderWidth: 1, borderColor: '#27272a' },
  toggleBtn: { paddingVertical: 10, paddingHorizontal: 24, borderRadius: 100, flexDirection: 'row', alignItems: 'center' },
  toggleActive: { backgroundColor: '#27272a', borderColor: '#3f3f46', borderWidth: 1 },
  toggleText: { color: '#71717a', fontSize: 14, fontWeight: '600' },
  textActive: { color: '#FFF' },
  discountBadge: { backgroundColor: 'rgba(34, 197, 94, 0.2)', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, marginLeft: 8 },
  discountText: { color: '#4ade80', fontSize: 12, fontWeight: '800' },

  // Plan Card
  planList: { paddingHorizontal: 24, gap: 24 },
  cardWrapper: { },
  cardContainer: { backgroundColor: '#09090b', borderRadius: 24, overflow: 'hidden', borderWidth: 1, position: 'relative' },
  cardContent: { padding: 24 },
  
  // Card Header
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
  iconBox: { width: 40, height: 40, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center', marginRight: 12, backgroundColor: 'rgba(0,0,0,0.5)' },
  planName: { color: '#FFF', fontSize: 20, fontWeight: '800', letterSpacing: 0.5 },
  planSub: { color: '#71717a', fontSize: 14 },
  popBadge: { position: 'absolute', top: 0, right: 0, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  popText: { color: '#000', fontSize: 10, fontWeight: '800' },

  // Price
  priceBlock: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 20 },
  currency: { color: '#71717a', fontSize: 20, fontWeight: '600', marginRight: 4 },
  amount: { color: '#FFF', fontSize: 42, fontWeight: '800' },
  period: { color: '#71717a', fontSize: 14, fontWeight: '600', marginLeft: 6 },

  // Features
  divider: { height: 1, width: '100%', backgroundColor: '#27272a', marginBottom: 20, overflow: 'hidden' },
  dividerLine: { width: 40, height: 1 },
  features: { gap: 14, marginBottom: 24 },
  featureRow: { flexDirection: 'row', alignItems: 'center' },
  featureIcon: { width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  featureText: { fontSize: 14, fontWeight: '500' },

  // CTA
  ctaBtn: { height: 50, borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  ctaText: { fontSize: 14, fontWeight: '800', letterSpacing: 0.5, textTransform: 'uppercase' },

  // Decor
  corner: { position: 'absolute', top: 0, left: 0, width: 20, height: 20, borderTopWidth: 2, borderLeftWidth: 2 },

  // Footer
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 40 },
  footerText: { color: '#52525b', fontSize: 12, fontWeight: '600' },
});
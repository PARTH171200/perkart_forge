import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Crown,
  Lock,
  Star,
  Zap
} from "lucide-react-native";
import React from 'react';
import {
  Dimensions,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View
} from 'react-native';
import Animated, { FadeInDown } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get('window');

const FeatureRow = ({ text, included }: { text: string; included: boolean }) => (
  <View style={styles.featureRow}>
    {included ? (
      <View style={styles.checkIcon}>
        <Check size={10} color="#FFF" strokeWidth={3} />
      </View>
    ) : (
      <Lock size={10} color="#333" />
    )}
    <Text style={[styles.featureText, { color: included ? '#888' : '#333' }]}>
      {text}
    </Text>
  </View>
);

const PlanCard = ({ plan, index }: any) => {
  const isBestValue = plan.id === 'pro';
  
  return (
    <Animated.View entering={FadeInDown.delay(index * 100)} style={styles.cardWrapper}>
      <BlurView intensity={isBestValue ? 40 : 10} tint="dark" style={[styles.cardContainer, isBestValue && styles.proCard]}>
        
        <View style={styles.cardHeader}>
          <View style={styles.iconCircle}>
             <plan.icon size={18} color={isBestValue ? "#FFF" : "#555"} />
          </View>
          <Text style={[styles.planLabel, isBestValue && {color: '#FFF'}]}>{plan.name}</Text>
        </View>

        <View style={styles.priceContainer}>
          <Text style={styles.currency}>₹</Text>
          <Text style={styles.priceAmount}>{plan.price.toLocaleString()}</Text>
          <Text style={styles.duration}>/YEAR</Text>
        </View>

        <View style={styles.featureList}>
          {plan.features.map((f: any, i: number) => (
            <FeatureRow key={i} text={f.text} included={f.included} />
          ))}
        </View>

        <Pressable
          onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)}
          style={({ pressed }) => [
            styles.cta,
            isBestValue ? styles.ctaPro : styles.ctaStandard,
            pressed && { opacity: 0.8 }
          ]}
        >
          <Text style={[styles.ctaText, isBestValue ? { color: '#000' } : { color: '#FFF' }]}>
            {plan.cta}
          </Text>
        </Pressable>
      </BlurView>
    </Animated.View>
  );
};

export default function PlansScreen() {
  const router = useRouter();

  const PLANS = [
    {
      id: 'free',
      name: 'Free Plan',
      price: 0,
      icon: Zap,
      features: [
        { text: '10 searches per day', included: true },
        { text: 'Ads will be shown', included: true },
        { text: 'No expert advice', included: false },
      ],
      cta: 'Current Plan',
    },
    {
      id: 'premium',
      name: 'Premium Plan',
      price: 899,
      icon: Star,
      features: [
        { text: 'Unlimited searches', included: true },
        { text: 'No ads', included: true },
        { text: 'No expert advice', included: false },
      ],
      cta: 'Upgrade Now',
    },
    {
      id: 'pro',
      name: 'Pro Plan',
      price: 3999,
      icon: Crown,
      features: [
        { text: 'Unlimited access', included: true },
        { text: 'Expert advice included', included: true },
        { text: 'Business support access', included: true },
      ],
      cta: 'Get Pro Access',
    }
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <View style={StyleSheet.absoluteFill}>
        <LinearGradient colors={['#0A0A0A', '#000']} style={StyleSheet.absoluteFill} />
        <View style={styles.ambientLight} />
      </View>

      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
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
              <PlanCard key={plan.id} plan={plan} index={index} />
            ))}
          </View>

          <Pressable style={styles.enterprise}>
            <Text style={styles.enterpriseText}>Enterprise Plan • ₹60,000 • <Text style={{color: '#FFF'}}>Contact Us</Text></Text>
            <ChevronRight size={14} color="#555" />
          </Pressable>

        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  ambientLight: { position: 'absolute', top: -150, alignSelf: 'center', width: width, height: 400, backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: 200 },

  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, height: 60 },
  headerTitle: { color: '#FFF', fontSize: 12, fontWeight: '800', letterSpacing: 3, opacity: 0.5 },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },

  hero: { paddingHorizontal: 30, marginTop: 40, marginBottom: 40 },
  heroTitle: { color: '#FFF', fontSize: 48, fontWeight: '800', letterSpacing: -2, lineHeight: 48 },
  heroSub: { color: '#555', fontSize: 16, marginTop: 12, fontWeight: '500' },

  list: { paddingHorizontal: 20, gap: 16 },
  cardWrapper: { borderRadius: 32, overflow: 'hidden' },
  cardContainer: { padding: 24, borderRadius: 32, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  proCard: { backgroundColor: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.15)' },

  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  iconCircle: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.05)', alignItems: 'center', justifyContent: 'center' },
  planLabel: { color: '#555', fontSize: 13, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' },

  priceContainer: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 25 },
  currency: { color: '#FFF', fontSize: 18, fontWeight: '600' },
  priceAmount: { color: '#FFF', fontSize: 38, fontWeight: '800', letterSpacing: -1 },
  duration: { color: '#444', fontSize: 12, fontWeight: '700', marginLeft: 4 },

  featureList: { gap: 12, marginBottom: 30 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  checkIcon: { width: 18, height: 18, borderRadius: 9, backgroundColor: '#111', alignItems: 'center', justifyContent: 'center' },
  featureText: { fontSize: 14, fontWeight: '500' },

  cta: { height: 56, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  ctaStandard: { backgroundColor: '#111', borderWidth: 1, borderColor: '#222' },
  ctaPro: { backgroundColor: '#FFF' },
  ctaText: { fontSize: 15, fontWeight: '700' },

  enterprise: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 40 },
  enterpriseText: { color: '#555', fontSize: 12, fontWeight: '600', letterSpacing: 0.5 }
});
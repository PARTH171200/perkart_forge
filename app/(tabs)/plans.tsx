import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from 'expo-router';
import {
  ArrowRight,
  Briefcase,
  Check,
  Crown,
  Shield,
  Star,
  X,
  Zap
} from "lucide-react-native";
import React, { useState } from 'react';
import {
  Dimensions,
  Pressable,
  ScrollView,
  Text,
  View
} from 'react-native';
import Animated, {
  FadeInDown,
  FadeInUp,
  Layout
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width } = Dimensions.get('window');

const plans = [
    {
      id: 'free',
      name: 'Starter',
      subtitle: 'For casual observers',
      price: 0,
      yearlyPrice: 0,
      popular: false,
      icon: Zap,
      accent: '#71717a', // Zinc
      features: [
        { text: '10 Scans / Month', included: true },
        { text: 'Basic Identification', included: true },
        { text: 'Community Access', included: true },
        { text: 'Export PDF Reports', included: false },
        { text: 'Investor Matching', included: false },
      ],
      cta: 'Current Access',
    },
    {
      id: 'premium',
      name: 'Pro',
      subtitle: 'For serious innovators',
      price: 899,
      yearlyPrice: 8990,
      popular: true,
      icon: Crown,
      accent: '#eab308', // Gold
      features: [
        { text: 'Unlimited Scans', included: true },
        { text: 'Deep AI Analysis', included: true },
        { text: 'Priority Support', included: true },
        { text: 'Export PDF Reports', included: true },
        { text: 'Beta Features', included: true },
      ],
      cta: 'Upgrade to Pro',
    },
    {
      id: 'corporate',
      name: 'Enterprise',
      subtitle: 'For scaling startups',
      price: 4599,
      yearlyPrice: 45990,
      popular: false,
      icon: Briefcase,
      accent: '#a855f7', // Purple
      features: [
        { text: 'Everything in Pro', included: true },
        { text: 'Direct Investor Intro', included: true },
        { text: 'Dedicated Account Mgr', included: true },
        { text: 'API Access', included: true },
        { text: 'White-label Reports', included: true },
      ],
      cta: 'Contact Sales',
    }
  ];

export default function PlansScreen() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-black">
      {/* Background Ambience */}
      <View className="absolute inset-0 z-0">
        <LinearGradient
          colors={['#000000', '#1c1917', '#000000']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="flex-1"
        />
        <View className="absolute top-0 right-0 w-[400] h-[400] bg-yellow-600/5 rounded-full blur-[120px]" />
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* --- Header --- */}
        <Animated.View 
            entering={FadeInDown.duration(600)} 
            style={{ paddingTop: insets.top + 20 }} 
            className="px-6 mb-8 items-center"
        >
            <View className="w-16 h-16 bg-yellow-500/10 rounded-full items-center justify-center mb-4 border border-yellow-500/20 shadow-lg shadow-yellow-500/10">
                <Star size={32} color="#eab308" fill="#eab308" fillOpacity={0.2} />
            </View>
            <Text className="text-white text-3xl font-bold mb-2 text-center">Unlock Potential</Text>
            <Text className="text-zinc-400 text-center max-w-[280px] leading-6">
                Supercharge your problem-solving toolkit with advanced AI capabilities.
            </Text>
        </Animated.View>

        {/* --- Toggle Switch --- */}
        <Animated.View entering={FadeInUp.delay(100)} className="px-6 mb-10 items-center">
            <View className="bg-zinc-900 p-1.5 rounded-full flex-row items-center border border-zinc-800">
                <Pressable 
                    onPress={() => setBillingCycle('monthly')}
                    className={`px-6 py-2.5 rounded-full ${billingCycle === 'monthly' ? 'bg-zinc-800 shadow-sm' : ''}`}
                >
                    <Text className={`text-sm font-semibold ${billingCycle === 'monthly' ? 'text-white' : 'text-zinc-500'}`}>Monthly</Text>
                </Pressable>
                <Pressable 
                    onPress={() => setBillingCycle('yearly')}
                    className={`px-6 py-2.5 rounded-full flex-row items-center space-x-2 ${billingCycle === 'yearly' ? 'bg-zinc-800 shadow-sm' : ''}`}
                >
                    <Text className={`text-sm font-semibold ${billingCycle === 'yearly' ? 'text-white' : 'text-zinc-500'}`}>Yearly</Text>
                    <View className="bg-green-500/20 px-1.5 py-0.5 rounded ml-1">
                        <Text className="text-green-400 text-[10px] font-bold">-17%</Text>
                    </View>
                </Pressable>
            </View>
        </Animated.View>

        {/* --- Plan Cards --- */}
        <View className="px-6 space-y-6">
            {plans.map((plan, index) => (
                <Animated.View 
                    key={plan.id}
                    entering={FadeInDown.delay(200 + (index * 100)).springify()}
                    layout={Layout.springify()}
                >
                    <Pressable 
                        className={`rounded-[32px] overflow-hidden relative ${
                            plan.popular ? 'border-2 border-yellow-500' : 'border border-zinc-800 bg-zinc-900/40'
                        }`}
                    >
                        {/* Background Gradient for Popular Card */}
                        {plan.popular && (
                            <LinearGradient
                                colors={['rgba(234, 179, 8, 0.15)', 'rgba(0,0,0,0)']}
                                className="absolute inset-0"
                            />
                        )}

                        <View className="p-6">
                            {/* Card Header */}
                            <View className="flex-row justify-between items-start mb-6">
                                <View>
                                    <View className="flex-row items-center space-x-2 mb-1">
                                        <plan.icon size={20} color={plan.accent} />
                                        <Text className="text-white text-xl font-bold">{plan.name}</Text>
                                    </View>
                                    <Text className="text-zinc-500 text-xs">{plan.subtitle}</Text>
                                </View>
                                
                                {plan.popular && (
                                    <View className="bg-yellow-500 px-3 py-1 rounded-full">
                                        <Text className="text-black text-[10px] font-bold uppercase tracking-wide">Best Value</Text>
                                    </View>
                                )}
                            </View>

                            {/* Price */}
                            <View className="flex-row items-baseline mb-8">
                                <Text className="text-white text-4xl font-bold">
                                    ₹{billingCycle === 'monthly' ? plan.price : Math.round(plan.yearlyPrice / 12)}
                                </Text>
                                <Text className="text-zinc-500 ml-1 font-medium">/ month</Text>
                            </View>

                            {/* Divider */}
                            <View className="h-[1px] bg-white/10 w-full mb-6" />

                            {/* Features List */}
                            <View className="space-y-4 mb-8">
                                {plan.features.map((feature, idx) => (
                                    <View key={idx} className="flex-row items-center">
                                        <View className={`w-5 h-5 rounded-full items-center justify-center mr-3 ${feature.included ? 'bg-zinc-800' : 'bg-transparent'}`}>
                                            {feature.included ? (
                                                <Check size={12} color={plan.popular ? '#eab308' : 'white'} strokeWidth={3} />
                                            ) : (
                                                <X size={12} color="#3f3f46" />
                                            )}
                                        </View>
                                        <Text className={`text-sm ${feature.included ? 'text-zinc-200' : 'text-zinc-600 line-through'}`}>
                                            {feature.text}
                                        </Text>
                                    </View>
                                ))}
                            </View>

                            {/* CTA Button */}
                            <Pressable 
                                className={`w-full py-4 rounded-2xl flex-row items-center justify-center space-x-2 ${
                                    plan.popular ? 'bg-yellow-500' : 'bg-white/10'
                                }`}
                            >
                                <Text className={`font-bold text-base ${plan.popular ? 'text-black' : 'text-white'}`}>
                                    {plan.cta}
                                </Text>
                                {plan.popular && <ArrowRight size={18} color="black" strokeWidth={2.5} />}
                            </Pressable>
                        </View>
                    </Pressable>
                </Animated.View>
            ))}
        </View>

        {/* --- Trust Footer --- */}
        <Animated.View entering={FadeInDown.delay(600)} className="mt-12 mb-6 items-center">
            <View className="flex-row items-center space-x-2 mb-2">
                <Shield size={16} color="#71717a" />
                <Text className="text-zinc-500 text-xs font-medium uppercase tracking-widest">Secure Payment</Text>
            </View>
            <Text className="text-zinc-600 text-[10px]">Cancel anytime. Terms & conditions apply.</Text>
        </Animated.View>

      </ScrollView>
    </View>
  );
}
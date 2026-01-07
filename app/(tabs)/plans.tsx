import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Dimensions,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View
} from 'react-native';
import { useSafeAreaInsets } from "react-native-safe-area-context";


const { width } = Dimensions.get('window');

export default function PlansScreen() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const plans = [
    {
      id: 'free',
      name: 'Free',
      price: 0,
      yearlyPrice: 0,
      popular: false,
      features: [
        { text: '10 image analyses', included: true },
        { text: 'Basic AI insights', included: true },
        { text: 'No history access', included: false },
        { text: 'Ads enabled', included: false },
      ],
      cta: 'Current Plan',
      colors: ['#3f3f46', '#27272a']
    },
    {
      id: 'premium',
      name: 'Premium',
      price: 899,
      yearlyPrice: 8990,
      popular: true,
      features: [
        { text: 'Unlimited analyses', included: true },
        { text: 'Advanced AI insights', included: true },
        { text: 'Full history access', included: true },
        { text: 'Connect with corporates', included: true }
      ],
      cta: 'Upgrade Now',
      colors: ['#eab308', '#ca8a04']
    },
    {
      id: 'corporate',
      name: 'Corporate',
      price: 4599,
      yearlyPrice: 45990,
      popular: false,
      features: [
        { text: 'All Premium features', included: true },
        { text: 'Investment advisory', included: true },
        { text: 'Founder-Investor matching', included: true }
      ],
      cta: 'Contact Sales',
      colors: ['#a855f7', '#9333ea']
    }
  ];

  return (
    <View className="flex-1 bg-black">
      {/* Header */}
      <View style={{ paddingTop: insets.top + 10 }} className="px-6 pb-4 bg-black">
        <View className="flex-row justify-between items-center mb-1">
          <Text className="text-white text-3xl font-bold">Plans</Text>
          <Pressable onPress={() => router.back()} className="p-2">
            <Ionicons name="close" size={28} color="#71717a" />
          </Pressable>
        </View>
        <Text className="text-zinc-500 text-sm">Choose the plan that fits your needs</Text>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 140 }}
      >
        {/* Billing Toggle */}
        <View className="flex-row bg-zinc-900 rounded-full p-1.5 mb-8 mt-4">
          <Pressable 
            onPress={() => setBillingCycle('monthly')}
            className={`flex-1 py-3 rounded-full items-center ${billingCycle === 'monthly' ? 'bg-[#eab308]' : ''}`}
          >
            <Text className={`font-bold ${billingCycle === 'monthly' ? 'text-black' : 'text-zinc-500'}`}>Monthly</Text>
          </Pressable>
          <Pressable 
            onPress={() => setBillingCycle('yearly')}
            className={`flex-1 py-3 rounded-full items-center ${billingCycle === 'yearly' ? 'bg-[#eab308]' : ''}`}
          >
            <View className="flex-row items-center">
               <Text className={`font-bold ${billingCycle === 'yearly' ? 'text-black' : 'text-zinc-500'}`}>Yearly</Text>
               <Text className={`text-[10px] ml-1 ${billingCycle === 'yearly' ? 'text-black' : 'text-green-600'}`}>-17%</Text>
            </View>
          </Pressable>
        </View>

        {/* Plan Cards */}
        {plans.map((plan) => (
          <View 
            key={plan.id}
            style={plan.popular ? styles.popularCard : styles.standardCard}
            className="p-6 mb-6 rounded-[32px] relative"
          >
            {plan.popular && (
              <View className="absolute -top-3 left-0 right-0 items-center">
                <View className="bg-[#eab308] px-4 py-1 rounded-full">
                  <Text className="text-black text-[10px] font-black uppercase">Most Popular</Text>
                </View>
              </View>
            )}

            <Text className="text-white text-xl font-bold mb-4">{plan.name}</Text>
            
            <View className="flex-row items-baseline mb-6">
              <Text className="text-white text-4xl font-bold">
                ₹{billingCycle === 'monthly' ? plan.price : Math.round(plan.yearlyPrice / 12)}
              </Text>
              <Text className="text-zinc-500 ml-2">/mo</Text>
            </View>

            <View className="space-y-4 mb-8">
              {plan.features.map((feature, idx) => (
                <View key={idx} className="flex-row items-center mb-3">
                  <Ionicons 
                    name={feature.included ? "checkmark-circle" : "close-circle"} 
                    size={20} 
                    color={feature.included ? "#22c55e" : "#3f3f46"} 
                  />
                  <Text className={`ml-3 text-sm ${feature.included ? 'text-zinc-300' : 'text-zinc-600'}`}>
                    {feature.text}
                  </Text>
                </View>
              ))}
            </View>

            <Pressable 
              style={{ backgroundColor: plan.id === 'free' ? '#27272a' : plan.colors[0] }}
              className="w-full py-4 rounded-2xl items-center"
            >
              <Text className={`font-bold text-base ${plan.id === 'premium' ? 'text-black' : 'text-white'}`}>
                {plan.cta}
              </Text>
            </Pressable>
          </View>
        ))}

        {/* Why Upgrade Section */}
        <View className="bg-zinc-900/50 p-6 rounded-[32px] border border-zinc-800 mb-6">
          <Text className="text-white text-lg font-bold mb-6">Why Upgrade?</Text>
          
          <View className="flex-row items-start mb-6">
            <View className="bg-yellow-500/10 p-3 rounded-2xl mr-4">
              <MaterialCommunityIcons name="lightbulb-on-outline" size={24} color="#eab308" />
            </View>
            <View className="flex-1">
              <Text className="text-white font-bold mb-1">Unlimited Discovery</Text>
              <Text className="text-zinc-500 text-xs">Analyze as many problems as you want without limits</Text>
            </View>
          </View>

          <View className="flex-row items-start">
            <View className="bg-purple-500/10 p-3 rounded-2xl mr-4">
              <MaterialCommunityIcons name="file-pdf-box" size={24} color="#a855f7" />
            </View>
            <View className="flex-1">
              <Text className="text-white font-bold mb-1">Investor Reports</Text>
              <Text className="text-zinc-500 text-xs">Download pitch-ready PDFs for your presentations</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      
    </View>
  );
}

const styles = StyleSheet.create({
  standardCard: {
    backgroundColor: '#09090b',
    borderWidth: 1,
    borderColor: '#18181b',
  },
  popularCard: {
    backgroundColor: '#09090b',
    borderWidth: 2,
    borderColor: '#eab308',
  }
});
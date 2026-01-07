import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from 'expo-router';
import React from 'react';
import {
    Dimensions,
    Pressable,
    ScrollView,
    Text,
    View
} from 'react-native';
import { useSafeAreaInsets } from "react-native-safe-area-context";


const { width } = Dimensions.get('window');

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const menuItems = [
    { icon: 'person-outline', label: 'Account Details', path: '/account' },
    { icon: 'ribbon-outline', label: 'Subscription Status', path: '/plans', badge: 'Premium' },
    { icon: 'bar-chart-outline', label: 'Usage Statistics', path: '/usage' },
    { icon: 'notifications-outline', label: 'Notifications', path: '/notifications' },
    { icon: 'help-circle-outline', label: 'Help & Support', path: '/support' }
  ];

  return (
    <View className="flex-1 bg-black">
      {/* Header */}
      <View style={{ paddingTop: insets.top + 10 }} className="px-6 pb-4">
        <Text className="text-white text-3xl font-bold">Profile</Text>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 140 }}
      >
        {/* Profile Card */}
        <View className="px-6 mb-6">
          <View className="bg-zinc-900 rounded-[32px] p-6 border border-zinc-800">
            <View className="flex-row items-center mb-6">
              <View className="w-20 h-20 rounded-full bg-[#eab308] items-center justify-center">
                <Text className="text-black text-2xl font-bold">JD</Text>
              </View>
              <View className="ml-4 flex-1">
                <Text className="text-white text-xl font-bold mb-1">John Doe</Text>
                <Text className="text-zinc-500 text-sm">john.doe@email.com</Text>
              </View>
            </View>
            
            <View className="flex-row items-center justify-between pt-6 border-t border-zinc-800">
              <View className="items-center flex-1">
                <Text className="text-2xl font-bold text-[#eab308]">24</Text>
                <Text className="text-[10px] text-zinc-500 uppercase font-bold">Analyses</Text>
              </View>
              <View className="w-[1px] h-8 bg-zinc-800" />
              <View className="items-center flex-1">
                <Text className="text-2xl font-bold text-[#eab308]">8</Text>
                <Text className="text-[10px] text-zinc-500 uppercase font-bold">Exports</Text>
              </View>
              <View className="w-[1px] h-8 bg-zinc-800" />
              <View className="items-center flex-1">
                <Text className="text-2xl font-bold text-[#eab308]">156</Text>
                <Text className="text-[10px] text-zinc-500 uppercase font-bold">Days Active</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Current Plan Pill */}
        <View className="px-6 mb-8">
          <View className="bg-[#eab30810] rounded-[24px] p-5 border border-[#eab30830]">
            <View className="flex-row items-center justify-between mb-2">
              <View className="flex-row items-center">
                <MaterialCommunityIcons name="crown" size={20} color="#eab308" />
                <Text className="text-white font-bold ml-2">Premium Plan</Text>
              </View>
              <Text className="text-zinc-500 text-xs">Active</Text>
            </View>
            <Text className="text-zinc-500 text-xs mb-4">
              Unlimited analyses • Full history • No ads
            </Text>
            <Pressable onPress={() => router.push('/plans')}>
              <Text className="text-[#eab308] text-sm font-bold">Manage Subscription →</Text>
            </Pressable>
          </View>
        </View>

        {/* Menu Items */}
        <View className="px-6 space-y-3">
          {menuItems.map((item, index) => (
            <Pressable
              key={index}
              onPress={() => router.push(item.path as any)}
              className="bg-zinc-900 rounded-[20px] p-4 border border-zinc-800 flex-row items-center justify-between mb-3"
            >
              <View className="flex-row items-center">
                <View className="w-10 h-10 rounded-full bg-zinc-800 items-center justify-center mr-3">
                  <Ionicons name={item.icon as any} size={20} color="#71717a" />
                </View>
                <Text className="text-white font-medium">{item.label}</Text>
              </View>
              
              <View className="flex-row items-center">
                {item.badge && (
                  <View className="bg-[#eab30820] px-2 py-1 rounded-full mr-2">
                    <Text className="text-[#eab308] text-[10px] font-bold uppercase">{item.badge}</Text>
                  </View>
                )}
                <Ionicons name="chevron-forward" size={18} color="#3f3f46" />
              </View>
            </Pressable>
          ))}
        </View>

        {/* Logout Button */}
        <View className="px-6 mt-8">
          <Pressable
            onPress={() => router.replace('/auth')}
            className="w-full py-4 rounded-full bg-red-500/10 border border-red-500/20 items-center"
          >
            <Text className="text-red-500 font-bold">Logout</Text>
          </Pressable>
        </View>

        {/* Version Info */}
        <View className="items-center mt-10">
          <Text className="text-zinc-700 text-xs">Version 1.0.0</Text>
        </View>
      </ScrollView>

     
    </View>
  );
}
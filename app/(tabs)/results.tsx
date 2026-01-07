import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Dimensions,
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View
} from 'react-native';
import { useSafeAreaInsets } from "react-native-safe-area-context";


const { width } = Dimensions.get('window');

export default function ResultsScreen() {
  const [activeTab, setActiveTab] = useState('overview');
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'alternatives', label: 'Alternatives' },
    { id: 'research', label: 'Research' },
    { id: 'opportunity', label: 'Opportunity' }
  ];

  const alternatives = [
    {
      name: 'Underground Cable System',
      country: 'Netherlands',
      status: 'Proven',
      description: 'Buried power distribution reducing visual impact and weather vulnerability'
    },
    {
      name: 'Smart Grid Integration',
      country: 'Germany',
      status: 'Proven',
      description: 'Digital monitoring and automated fault detection systems'
    }
  ];

  const patents = [
    { title: 'Self-healing power grid system', year: '2019', status: 'Active' },
    { title: 'Weather-resistant cable coating', year: '2021', status: 'Active' },
  ];

  return (
    <View className="flex-1 bg-black">
      {/* Header & Tabs Area */}
      <View style={{ paddingTop: insets.top + 10 }} className="bg-black border-b border-zinc-900 pb-4">
        <View className="flex-row items-center justify-between px-6 mb-6">
          <Pressable onPress={() => router.back()} className="p-2 bg-zinc-900 rounded-full">
            <Ionicons name="arrow-back" size={22} color="white" />
          </Pressable>
          <Text className="text-white text-lg font-bold">Analysis Results</Text>
          <Pressable className="p-2 bg-zinc-900 rounded-full">
            <Ionicons name="share-social-outline" size={20} color="white" />
          </Pressable>
        </View>

        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          contentContainerStyle={{ paddingHorizontal: 24 }}
          className="flex-row"
        >
          {tabs.map((tab) => (
            <Pressable
              key={tab.id}
              onPress={() => setActiveTab(tab.id)}
              style={[
                styles.tab,
                activeTab === tab.id && styles.activeTab
              ]}
            >
              <Text style={[
                styles.tabText,
                activeTab === tab.id && styles.activeTabText
              ]}>
                {tab.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        {/* Analyzed Image Wrapper */}
        <View className="p-6">
          <View className="rounded-[32px] overflow-hidden border border-zinc-800">
            <Image 
              source={{ uri: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?q=80&w=600&auto=format&fit=crop' }} 
              className="w-full h-56"
              style={{ resizeMode: 'cover' }}
            />
          </View>
        </View>

        <View className="px-6">
          {activeTab === 'overview' && (
            <View className="space-y-6">
              {/* Stats Card */}
              <View className="bg-zinc-900 p-6 rounded-[32px] border border-zinc-800">
                <Text className="text-zinc-500 text-xs font-bold uppercase mb-1">Detected System</Text>
                <Text className="text-white text-2xl font-bold mb-6">Overhead Power Lines</Text>
                
                {/* Custom Progress Bars */}
                <View className="space-y-5">
                  <View>
                    <View className="flex-row justify-between mb-2">
                      <Text className="text-zinc-400 text-xs">Efficiency</Text>
                      <Text className="text-yellow-500 text-xs font-bold">68%</Text>
                    </View>
                    <View className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                      <View className="h-full bg-yellow-500" style={{ width: '68%' }} />
                    </View>
                  </View>
                  
                  <View>
                    <View className="flex-row justify-between mb-2">
                      <Text className="text-zinc-400 text-xs">Risk Level</Text>
                      <Text className="text-red-500 text-xs font-bold">High</Text>
                    </View>
                    <View className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                      <View className="h-full bg-red-500" style={{ width: '82%' }} />
                    </View>
                  </View>
                </View>
              </View>

              {/* Key Issues */}
              <View>
                <Text className="text-white text-lg font-bold mb-4">Key Issues Identified</Text>
                {[
                  'Weather vulnerability causing outages',
                  'High maintenance and repair costs',
                  'Safety risks from exposed lines'
                ].map((issue, i) => (
                  <View key={i} className="flex-row items-center bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800 mb-3">
                    <MaterialCommunityIcons name="alert-outline" size={20} color="#ef4444" />
                    <Text className="text-zinc-300 ml-3 text-sm">{issue}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {activeTab === 'alternatives' && (
            <View className="space-y-4">
              <Text className="text-white text-lg font-bold mb-2">Global Alternatives</Text>
              {alternatives.map((alt, i) => (
                <View key={i} className="bg-zinc-900 p-5 rounded-[28px] border border-zinc-800 mb-4">
                  <View className="flex-row justify-between items-center mb-3">
                    <View>
                      <Text className="text-white font-bold text-base">{alt.name}</Text>
                      <Text className="text-zinc-500 text-xs">{alt.country}</Text>
                    </View>
                    <View className="bg-green-500/10 px-3 py-1 rounded-full">
                      <Text className="text-green-500 text-[10px] font-bold uppercase">{alt.status}</Text>
                    </View>
                  </View>
                  <Text className="text-zinc-400 text-sm leading-5">{alt.description}</Text>
                </View>
              ))}
            </View>
          )}

          {activeTab === 'opportunity' && (
            <View className="space-y-6">
              <View className="bg-yellow-500/10 p-6 rounded-[32px] border border-yellow-500/20">
                <Text className="text-yellow-500 text-lg font-bold mb-2">Investment Opportunity</Text>
                <Text className="text-zinc-300 text-sm leading-5">
                  Modernizing distribution infrastructure represents a $2.5T global market opportunity. 
                  Underground systems show 3x ROI over 20-year lifecycle.
                </Text>
              </View>

              <Pressable 
                className="bg-yellow-500 w-full py-5 rounded-full items-center shadow-xl shadow-yellow-500/20"
                onPress={() => console.log('Exporting...')}
              >
                <Text className="text-black font-black text-base uppercase">Export Opportunity Report</Text>
              </Pressable>
            </View>
          )}
        </View>
      </ScrollView>

      
    </View>
  );
}

const styles = StyleSheet.create({
  tab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#18181b',
    marginRight: 8,
  },
  activeTab: {
    backgroundColor: '#eab308',
  },
  tabText: {
    color: '#71717a',
    fontSize: 14,
    fontWeight: '600',
  },
  activeTabText: {
    color: '#000',
  },
});
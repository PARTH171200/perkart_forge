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

export default function ExploreScreen() {
  const [activeFilter, setActiveFilter] = useState('trending');
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const filters = [
    { id: 'trending', label: 'Trending' },
    { id: 'patents', label: 'Patents' },
    { id: 'gaps', label: 'Gaps' },
    { id: 'heatmap', label: 'Heatmap' }
  ];

  const trendingItems = [
    {
      title: 'Hydrogen Fuel Cell Vehicles',
      category: 'Energy',
      country: 'South Korea',
      image: 'https://images.unsplash.com/photo-1619767886558-efdc259cde1a?q=80&w=400&auto=format&fit=crop'
    },
    {
      title: 'Vertical Farming Systems',
      category: 'Agriculture',
      country: 'Singapore',
      image: 'https://images.unsplash.com/photo-1558444479-c8482933074c?q=80&w=400&auto=format&fit=crop'
    }
  ];

  const expiredPatents = [
    { title: 'Solar panel efficiency enhancement', year: '2003', sector: 'Energy' },
    { title: 'Water purification membrane', year: '2005', sector: 'Environment' },
  ];

  const gaps = [
    { sector: 'Urban Transport', gap: 'Last-mile connectivity', opportunity: 'High' },
    { sector: 'Waste Management', gap: 'Plastic recycling efficiency', opportunity: 'Medium' },
  ];

  return (
    <View className="flex-1 bg-black">
      {/* Header & Tabs */}
      <View style={{ paddingTop: insets.top + 10 }} className="px-6 bg-black">
        <Text className="text-white text-3xl font-bold mb-6">Explore</Text>
        
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          className="flex-row mb-6"
        >
          {filters.map((filter) => (
            <Pressable
              key={filter.id}
              onPress={() => setActiveFilter(filter.id)}
              style={[
                styles.tab,
                activeFilter === filter.id && styles.activeTab
              ]}
            >
              <Text style={[
                styles.tabText,
                activeFilter === filter.id && styles.activeTabText
              ]}>
                {filter.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <ScrollView 
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {/* TRENDING VIEW */}
        {activeFilter === 'trending' && (
          <View className="space-y-6">
            <Text className="text-zinc-400 text-sm font-medium">Trending Global Innovations</Text>
            {trendingItems.map((item, index) => (
              <Pressable 
                key={index}
                onPress={() => router.push('/results')}
                className="bg-zinc-900 rounded-[28px] overflow-hidden border border-zinc-800 mb-6"
              >
                <Image source={{ uri: item.image }} className="w-full h-48" style={{ resizeMode: 'cover' }} />
                <View className="p-5">
                  <View className="flex-row items-center mb-2">
                    <View className="bg-yellow-500/10 px-3 py-1 rounded-full">
                      <Text className="text-yellow-500 text-[10px] font-bold uppercase tracking-wider">{item.category}</Text>
                    </View>
                    <Text className="text-zinc-600 mx-2">•</Text>
                    <Text className="text-zinc-500 text-xs">{item.country}</Text>
                  </View>
                  <Text className="text-white text-lg font-bold">{item.title}</Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}

        {/* PATENTS VIEW */}
        {activeFilter === 'patents' && (
          <View className="space-y-4">
            <Text className="text-white text-lg font-bold">Recently Expired Patents</Text>
            <Text className="text-zinc-500 text-sm mb-4">Now available for public commercial use.</Text>
            {expiredPatents.map((patent, index) => (
              <View key={index} className="bg-zinc-900 p-5 rounded-3xl border border-zinc-800 mb-4">
                <View className="flex-row justify-between items-start mb-3">
                  <Text className="text-white font-bold flex-1 mr-2 text-base">{patent.title}</Text>
                  <View className="bg-zinc-800 px-2 py-1 rounded-lg">
                    <Text className="text-zinc-400 text-xs">{patent.year}</Text>
                  </View>
                </View>
                <View className="flex-row justify-between items-center">
                  <Text className="text-zinc-500 text-sm">{patent.sector}</Text>
                  <Text className="text-yellow-500 font-bold">View Details →</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* GAPS VIEW */}
        {activeFilter === 'gaps' && (
          <View className="space-y-4">
            <Text className="text-white text-lg font-bold">Infrastructure Gaps</Text>
            {gaps.map((gap, index) => (
              <View key={index} className="bg-zinc-900 p-5 rounded-3xl border border-zinc-800 mb-4">
                <View className="flex-row justify-between items-center mb-2">
                  <Text className="text-white font-bold text-base">{gap.sector}</Text>
                  <View className={`px-3 py-1 rounded-full ${gap.opportunity === 'High' ? 'bg-green-500/10' : 'bg-yellow-500/10'}`}>
                    <Text className={`${gap.opportunity === 'High' ? 'text-green-500' : 'text-yellow-500'} text-xs font-bold`}>
                      {gap.opportunity} Priority
                    </Text>
                  </View>
                </View>
                <Text className="text-zinc-500 text-sm mb-4">{gap.gap}</Text>
                <Pressable className="border-t border-zinc-800 pt-3">
                  <Text className="text-yellow-500 font-bold">Explore Solutions →</Text>
                </Pressable>
              </View>
            ))}
          </View>
        )}

        {/* HEATMAP VIEW */}
        {activeFilter === 'heatmap' && (
          <View className="space-y-6">
             <View className="bg-zinc-900 rounded-[32px] overflow-hidden border border-zinc-800 p-2">
               <Image 
                source={{ uri: 'https://images.unsplash.com/photo-1526778548025-fa2f459cd5ce?q=80&w=400&auto=format&fit=crop' }} 
                className="w-full h-52 rounded-[24px]" 
               />
               <View className="p-4">
                  <Text className="text-white font-bold text-base mb-1">Global Innovation Density</Text>
                  <Text className="text-zinc-500 text-xs">Interactive data visualization of sector hubs.</Text>
               </View>
             </View>

             <View>
               <Text className="text-white font-bold mb-4">Top Innovation Hubs</Text>
               {[
                 { c: 'United States', p: '2.8M', col: '#3b82f6' },
                 { c: 'China', p: '2.1M', col: '#ef4444' },
                 { c: 'Japan', p: '1.5M', col: '#a855f7' }
               ].map((hub, i) => (
                 <View key={i} className="flex-row justify-between items-center bg-zinc-900/50 p-4 rounded-2xl mb-2 border border-zinc-800/50">
                    <View className="flex-row items-center">
                      <View style={{ backgroundColor: hub.col }} className="w-2 h-2 rounded-full mr-3" />
                      <Text className="text-white font-medium">{hub.c}</Text>
                    </View>
                    <Text className="text-zinc-500 text-xs">{hub.p} patents</Text>
                 </View>
               ))}
             </View>
          </View>
        )}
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
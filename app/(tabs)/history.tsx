import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from 'expo-router';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Search,
  Trash2,
  Zap
} from "lucide-react-native";
import React, { useState } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  Pressable,
  Text,
  TextInput,
  View
} from 'react-native';
import Animated, {
  FadeInDown,
  Layout
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width } = Dimensions.get('window');

// Mock Data with more "Tech" fields
const historyItems = [
  {
    id: 'LOG-8821',
    title: 'Overhead Power Grid',
    category: 'Energy',
    date: '2h ago',
    thumbnail: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?q=80&w=400&auto=format&fit=crop',
    efficiency: 68,
    status: 'Critical',
    color: '#ef4444' // Red
  },
  {
    id: 'LOG-8820',
    title: 'Traffic Signal Node',
    category: 'Transport',
    date: 'Yesterday',
    thumbnail: 'https://images.unsplash.com/photo-1545147986-a9d6f210df77?q=80&w=400&auto=format&fit=crop',
    efficiency: 72,
    status: 'Stable',
    color: '#eab308' // Yellow
  },
  {
    id: 'LOG-8819',
    title: 'Waste Mgmt Unit',
    category: 'Environment',
    date: '3d ago',
    thumbnail: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?q=80&w=400&auto=format&fit=crop',
    efficiency: 94,
    status: 'Optimal',
    color: '#22c55e' // Green
  },
  {
    id: 'LOG-8818',
    title: 'Solar Array Sector 4',
    category: 'Energy',
    date: '4d ago',
    thumbnail: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?q=80&w=400&auto=format&fit=crop',
    efficiency: 89,
    status: 'Optimal',
    color: '#22c55e'
  },
];

const filters = [
  { id: 'all', label: 'All Logs' },
  { id: 'energy', label: 'Energy' },
  { id: 'transport', label: 'Transport' },
  { id: 'environment', label: 'Eco' }
];

export default function HistoryScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const filteredItems = historyItems.filter(item => {
    const matchesFilter = activeFilter === 'all' || item.category.toLowerCase() === activeFilter;
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const HistoryCard = ({ item, index }: { item: typeof historyItems[0], index: number }) => (
    <Animated.View 
      entering={FadeInDown.delay(index * 100).springify()} 
      layout={Layout.springify()}
      className="mb-4"
    >
      <Pressable 
        onPress={() => router.push('/results')}
        className="bg-zinc-900 border border-white/5 rounded-[24px] overflow-hidden shadow-sm"
      >
        <View className="flex-row">
           {/* Image Section */}
           <View className="w-28 h-28 relative">
              <Image 
                source={{ uri: item.thumbnail }} 
                className="w-full h-full"
                style={{ resizeMode: 'cover' }} 
              />
              <View className="absolute inset-0 bg-black/20" />
              {/* Status Indicator on Image */}
              <View className="absolute bottom-2 left-2 bg-black/60 px-2 py-1 rounded-md border border-white/10 backdrop-blur-md">
                 <Text className="text-[10px] text-white font-bold">{item.category}</Text>
              </View>
           </View>

           {/* Content Section */}
           <View className="flex-1 p-3 pl-4 justify-between">
              <View>
                 <View className="flex-row justify-between items-start">
                    <Text className="text-zinc-500 text-[10px] font-mono mb-1">{item.id}</Text>
                    <Text className="text-zinc-500 text-[10px]">{item.date}</Text>
                 </View>
                 <Text className="text-white font-bold text-base leading-5 mb-1" numberOfLines={1}>
                   {item.title}
                 </Text>
              </View>

              {/* Stats Row */}
              <View className="flex-row items-center justify-between mt-2">
                 <View className="flex-row items-center space-x-1.5">
                    {item.status === 'Critical' ? <AlertTriangle size={14} color={item.color} /> : 
                     item.status === 'Stable' ? <Zap size={14} color={item.color} /> :
                     <CheckCircle2 size={14} color={item.color} />}
                    <Text style={{ color: item.color }} className="text-xs font-semibold">
                      {item.status}
                    </Text>
                 </View>

                 <View className="flex-row items-center space-x-1 bg-zinc-800 px-2 py-1 rounded-full border border-zinc-700">
                    <Text className="text-zinc-300 text-[10px]">Eff:</Text>
                    <Text className="text-white text-xs font-bold">{item.efficiency}%</Text>
                 </View>
              </View>
           </View>
           
           {/* Arrow Action */}
           <View className="w-8 justify-center items-center border-l border-white/5 bg-zinc-900/50">
              <ArrowRight size={16} color="#52525b" />
           </View>
        </View>
      </Pressable>
    </Animated.View>
  );

  return (
    <View className="flex-1 bg-black">
      {/* Cinematic Background */}
      <View className="absolute inset-0 z-0">
        <LinearGradient
          colors={['#000000', '#121212', '#000000']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="flex-1"
        />
        <View className="absolute top-[100] left-[-100] w-[300] h-[300] bg-blue-900/10 rounded-full blur-[80px]" />
      </View>

      {/* --- Header & Controls --- */}
      <View style={{ paddingTop: insets.top + 10 }} className="px-6 pb-4 z-10">
        <Animated.View entering={FadeInDown.duration(600)} className="flex-row justify-between items-center mb-6">
          <View>
            <Text className="text-zinc-500 text-[10px] uppercase tracking-[2px] font-semibold">Database</Text>
            <Text className="text-white text-3xl font-bold">Analysis Logs</Text>
          </View>
          <Pressable className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 items-center justify-center active:bg-red-900/20">
            <Trash2 size={18} color="#71717a" />
          </Pressable>
        </Animated.View>

        {/* Search Bar - Glass Effect */}
        <Animated.View entering={FadeInDown.delay(100)} className="mb-6">
           <BlurView 
             intensity={20} 
             tint="light" 
             className={`flex-row items-center px-4 py-3.5 rounded-2xl border overflow-hidden transition-all ${isSearchFocused ? 'border-yellow-500/50 bg-yellow-500/5' : 'border-white/10 bg-zinc-900/50'}`}
           >
              <Search size={20} color={isSearchFocused ? "#EAB308" : "#71717a"} />
              <TextInput
                placeholder="Search by ID or keywords..."
                placeholderTextColor="#71717a"
                value={searchQuery}
                onChangeText={setSearchQuery}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                className="flex-1 ml-3 text-white text-sm font-medium h-full"
              />
              {searchQuery.length > 0 && (
                 <Pressable onPress={() => setSearchQuery('')}>
                    <View className="bg-zinc-800 rounded-full p-1">
                       <Text className="text-zinc-400 text-[10px] font-bold px-1">✕</Text>
                    </View>
                 </Pressable>
              )}
           </BlurView>
        </Animated.View>

        {/* Filter Tabs */}
        <Animated.View entering={FadeInDown.delay(200)}>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={filters}
            keyExtractor={item => item.id}
            contentContainerStyle={{ paddingRight: 20 }}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => setActiveFilter(item.id)}
                className={`mr-3 px-5 py-2.5 rounded-xl border ${
                  activeFilter === item.id 
                    ? 'bg-yellow-500 border-yellow-500' 
                    : 'bg-zinc-900 border-zinc-800'
                }`}
              >
                <Text className={`text-xs font-bold ${
                  activeFilter === item.id ? 'text-black' : 'text-zinc-400'
                }`}>
                  {item.label}
                </Text>
              </Pressable>
            )}
          />
        </Animated.View>
      </View>

      {/* --- Main List --- */}
      <FlatList
        data={filteredItems}
        renderItem={({ item, index }) => <HistoryCard item={item} index={index} />}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 150 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Animated.View entering={FadeInDown.delay(300)} className="items-center justify-center pt-20 opacity-50">
            <View className="bg-zinc-900 p-6 rounded-3xl mb-4 border border-zinc-800 border-dashed">
              <Clock size={40} color="#3f3f46" />
            </View>
            <Text className="text-zinc-500 text-sm font-medium">No logs found in archive</Text>
          </Animated.View>
        }
      />
    </View>
  );
}
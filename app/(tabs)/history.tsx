import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    FlatList,
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View
} from 'react-native';
import { useSafeAreaInsets } from "react-native-safe-area-context";


export default function HistoryScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const filters = [
    { id: 'all', label: 'All' },
    { id: 'energy', label: 'Energy' },
    { id: 'transport', label: 'Transport' },
    { id: 'environment', label: 'Environment' }
  ];

  const historyItems = [
    {
      id: '1',
      title: 'Overhead Power Lines',
      category: 'Energy',
      date: '2 hours ago',
      thumbnail: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?q=80&w=400&auto=format&fit=crop',
      efficiency: 68,
      status: 'High Risk'
    },
    {
      id: '2',
      title: 'Traffic Signal System',
      category: 'Transport',
      date: 'Yesterday',
      thumbnail: 'https://images.unsplash.com/photo-1545147986-a9d6f210df77?q=80&w=400&auto=format&fit=crop',
      efficiency: 72,
      status: 'Medium Risk'
    },
    {
      id: '3',
      title: 'Waste Collection Bins',
      category: 'Environment',
      date: '3 days ago',
      thumbnail: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?q=80&w=400&auto=format&fit=crop',
      efficiency: 45,
      status: 'High Risk'
    },
  ];

  const filteredItems = historyItems.filter(item => {
    const matchesFilter = activeFilter === 'all' || item.category.toLowerCase() === activeFilter;
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const renderItem = ({ item }: { item: typeof historyItems[0] }) => (
    <Pressable 
      onPress={() => router.push('/results')}
      className="bg-zinc-900/50 rounded-2xl mb-4 overflow-hidden border border-zinc-800 flex-row"
    >
      <Image 
        source={{ uri: item.thumbnail }} 
        className="w-32 h-28" 
        style={{ resizeMode: 'cover' }} 
      />
      
      {/* FIXED: Changed <div> to <View> */}
      <View className="flex-1 p-3 justify-between">
        <View>
          <View className="bg-yellow-500/10 self-start px-2 py-0.5 rounded-full mb-1">
            <Text className="text-yellow-500 text-[10px] font-bold">
              {item.category}
            </Text>
          </View>
          <Text className="text-white font-bold text-sm" numberOfLines={2}>
            {item.title}
          </Text>
        </View>

        <View className="flex-row justify-between items-center">
          <Text className="text-zinc-500 text-[10px]">{item.date}</Text>
          <Text className={`text-[11px] font-bold ${
            item.status === 'High Risk' ? 'text-red-500' : 'text-green-500'
          }`}>
            {item.efficiency}% Efficiency
          </Text>
        </View>
      </View>
    </Pressable>
  );

  return (
    <View className="flex-1 bg-black">
      {/* Fixed Header Area */}
      <View style={{ paddingTop: insets.top + 10 }} className="px-6 bg-black/95">
        <View className="flex-row justify-between items-center mb-6">
          <Text className="text-white text-3xl font-bold">History</Text>
          <Pressable className="bg-zinc-900 p-2 rounded-full">
            <Ionicons name="trash-outline" size={20} color="#71717a" />
          </Pressable>
        </View>

        {/* Search Bar */}
        <View className="flex-row items-center bg-zinc-900 rounded-full px-4 py-3 mb-6">
          <Ionicons name="search" size={20} color="#71717a" />
          <TextInput
            placeholder="Search analyses..."
            placeholderTextColor="#71717a"
            value={searchQuery}
            onChangeText={setSearchQuery}
            className="flex-1 ml-3 text-white text-sm"
          />
        </View>

        {/* Horizontal Filters */}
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
                styles.filterTab,
                activeFilter === filter.id && styles.activeFilterTab
              ]}
            >
              <Text style={[
                styles.filterText,
                activeFilter === filter.id && styles.activeFilterText
              ]}>
                {filter.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Content List */}
      <FlatList
        data={filteredItems}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 150 }}
        ListEmptyComponent={
          <View className="items-center justify-center pt-20">
            <View className="bg-zinc-900 p-6 rounded-full mb-4">
              <MaterialCommunityIcons name="history" size={40} color="#3f3f46" />
            </View>
            <Text className="text-white text-lg font-bold">No analyses yet</Text>
            <Text className="text-zinc-500 text-center mt-2 px-10">
              Capture your first insight to start building your history.
            </Text>
          </View>
        }
      />

      
    </View>
  );
}

const styles = StyleSheet.create({
  filterTab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#18181b',
    marginRight: 8,
  },
  activeFilterTab: {
    backgroundColor: '#eab308',
  },
  filterText: {
    color: '#a1a1aa',
    fontSize: 14,
    fontWeight: '600',
  },
  activeFilterText: {
    color: '#000',
  },
});
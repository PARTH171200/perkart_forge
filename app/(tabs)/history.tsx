import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from 'expo-router';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  Database,
  Filter,
  Search,
  Zap,
} from "lucide-react-native";
import React, { useState } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, {
  FadeInDown,
  Layout,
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
          <Path d="M 20 0 L 0 0 0 20" fill="none" stroke="#333" strokeWidth="0.5" />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#grid)" />
    </Svg>
  </View>
);

// --- 2. DATA ---

const HISTORY_DATA = [
  {
    id: 'LOG-8821',
    title: 'Grid Sector 7',
    type: 'Energy',
    date: '2h ago',
    thumbnail: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?q=80&w=400',
    efficiency: 68,
    status: 'CRITICAL',
    color: '#ef4444' // Red
  },
  {
    id: 'LOG-8820',
    title: 'Transit Node A',
    type: 'Transport',
    date: 'Yesterday',
    thumbnail: 'https://images.unsplash.com/photo-1545147986-a9d6f210df77?q=80&w=400',
    efficiency: 92,
    status: 'OPTIMAL',
    color: '#22c55e' // Green
  },
  {
    id: 'LOG-8819',
    title: 'Waste Unit 4',
    type: 'Eco',
    date: '3d ago',
    thumbnail: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?q=80&w=400',
    efficiency: 84,
    status: 'STABLE',
    color: '#eab308' // Yellow
  },
  {
    id: 'LOG-8818',
    title: 'Solar Array V2',
    type: 'Energy',
    date: '4d ago',
    thumbnail: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?q=80&w=400',
    efficiency: 98,
    status: 'OPTIMAL',
    color: '#22c55e'
  },
];

const FILTERS = [
  { id: 'all', label: 'ALL LOGS' },
  { id: 'energy', label: 'ENERGY' },
  { id: 'transport', label: 'TRANSIT' },
  { id: 'eco', label: 'ECOLOGY' }
];

// --- 3. COMPONENTS ---

const LogCard = ({ item, index }: { item: typeof HISTORY_DATA[0], index: number }) => {
  const router = useRouter();

  return (
    <Animated.View 
      entering={FadeInDown.delay(index * 100).springify()} 
      layout={Layout.springify()}
      style={styles.cardWrapper}
    >
      <Pressable 
        onPress={() => router.push('/results')}
        style={({pressed}) => [
            styles.cardContainer,
            pressed && { transform: [{scale: 0.98}], opacity: 0.9 }
        ]}
      >
        <BlurView intensity={10} tint="light" style={StyleSheet.absoluteFill} />
        <View style={styles.cardInner}>
            
            {/* Thumbnail with Overlay */}
            <View style={styles.thumbContainer}>
                <Image source={{ uri: item.thumbnail }} style={styles.thumbImage} />
                <View style={styles.thumbOverlay} />
                <View style={[styles.statusBadge, { backgroundColor: item.color }]}>
                     {item.status === 'CRITICAL' ? <AlertTriangle size={10} color="#000" /> : 
                      item.status === 'STABLE' ? <Activity size={10} color="#000" /> :
                      <CheckCircle2 size={10} color="#000" />}
                </View>
            </View>

            {/* Info Column */}
            <View style={styles.infoColumn}>
                
                {/* Header Row */}
                <View style={styles.headerRow}>
                    <View style={styles.idTag}>
                        <Text style={styles.idText}>{item.id}</Text>
                    </View>
                    <Text style={styles.dateText}>{item.date}</Text>
                </View>

                {/* Title */}
                <Text style={styles.titleText} numberOfLines={1}>{item.title}</Text>

                {/* Footer Row (Stats) */}
                <View style={styles.statsRow}>
                    <View style={styles.statItem}>
                        <Cpu size={12} color="#71717a" />
                        <Text style={styles.statLabel}>{item.type}</Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.statItem}>
                        <Zap size={12} color={item.efficiency < 70 ? '#ef4444' : '#eab308'} />
                        <Text style={[
                            styles.statValue, 
                            { color: item.efficiency < 70 ? '#ef4444' : '#fff' }
                        ]}>
                            {item.efficiency}% EFF
                        </Text>
                    </View>
                </View>

            </View>

            {/* Arrow Button */}
            <View style={styles.arrowContainer}>
                <ArrowUpRight size={18} color="#52525b" />
            </View>
        </View>
      </Pressable>
    </Animated.View>
  );
};

// --- 4. MAIN SCREEN ---

export default function HistoryScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const insets = useSafeAreaInsets();

  const filteredItems = HISTORY_DATA.filter(item => {
    const matchesFilter = activeFilter === 'all' || item.type.toLowerCase() === activeFilter;
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <GridBackground />

      {/* --- Header Section --- */}
      <View style={[styles.headerContainer, { paddingTop: insets.top + 10 }]}>
        
        {/* Title */}
        <Animated.View entering={FadeInDown.duration(600)} style={styles.titleRow}>
          <View>
             <View style={styles.badgeRow}>
                <View style={styles.liveDot} />
                <Text style={styles.badgeText}>DATABASE ONLINE</Text>
             </View>
             <Text style={styles.mainTitle}>Analysis Logs</Text>
          </View>
          <View style={styles.dbIcon}>
             <Database size={20} color="#eab308" />
          </View>
        </Animated.View>

        {/* Search Bar */}
        <Animated.View entering={FadeInDown.delay(100)} style={styles.searchWrapper}>
           <BlurView intensity={20} tint="light" style={styles.blurContainer}>
              <View style={[
                  styles.searchContainer, 
                  isSearchFocused && { borderColor: '#eab308', backgroundColor: 'rgba(234, 179, 8, 0.05)' }
              ]}>
                  <Search size={18} color={isSearchFocused ? "#eab308" : "#71717a"} />
                  <TextInput
                    placeholder="Query ID or keywords..."
                    placeholderTextColor="#52525b"
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    onFocus={() => setIsSearchFocused(true)}
                    onBlur={() => setIsSearchFocused(false)}
                    style={styles.searchInput}
                  />
                  {searchQuery.length > 0 && (
                     <Pressable onPress={() => setSearchQuery('')}>
                        <View style={styles.clearBtn}>
                           <Text style={styles.clearText}>✕</Text>
                        </View>
                     </Pressable>
                  )}
              </View>
           </BlurView>
        </Animated.View>

        {/* Filters */}
        <Animated.View entering={FadeInDown.delay(200)}>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={FILTERS}
            keyExtractor={item => item.id}
            contentContainerStyle={{ paddingRight: 20 }}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => {
                    Haptics.selectionAsync();
                    setActiveFilter(item.id);
                }}
                style={[
                    styles.filterChip, 
                    activeFilter === item.id ? styles.filterActive : styles.filterInactive
                ]}
              >
                <Text style={[
                    styles.filterText, 
                    activeFilter === item.id ? styles.textActive : styles.textInactive
                ]}>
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
        renderItem={({ item, index }) => <LogCard item={item} index={index} />}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Animated.View entering={FadeInDown.delay(300)} style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Filter size={32} color="#3f3f46" />
            </View>
            <Text style={styles.emptyText}>No matching records found.</Text>
            <Text style={styles.emptySub}>ADJUST SEARCH PARAMETERS</Text>
          </Animated.View>
        }
      />
    </View>
  );
}

// --- STYLES ---

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  
  // Header
  headerContainer: { paddingHorizontal: 24, paddingBottom: 20, zIndex: 10 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  badgeRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#22c55e', marginRight: 6 },
  badgeText: { color: '#52525b', fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  mainTitle: { color: '#FFF', fontSize: 32, fontWeight: '800' },
  dbIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(234, 179, 8, 0.1)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(234, 179, 8, 0.2)' },
  
  // Search
  searchWrapper: { marginBottom: 20, borderRadius: 16, overflow: 'hidden' },
  blurContainer: { borderRadius: 16 },
  searchContainer: { flexDirection: 'row', alignItems: 'center', height: 50, paddingHorizontal: 16, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', borderRadius: 16 },
  searchInput: { flex: 1, marginLeft: 12, color: '#FFF', fontSize: 14, fontWeight: '500' },
  clearBtn: { width: 18, height: 18, borderRadius: 9, backgroundColor: '#3f3f46', alignItems: 'center', justifyContent: 'center' },
  clearText: { color: '#000', fontSize: 10, fontWeight: 'bold' },

  // Filters
  filterChip: { marginRight: 10, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10, borderWidth: 1 },
  filterActive: { backgroundColor: '#eab308', borderColor: '#eab308' },
  filterInactive: { backgroundColor: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.1)' },
  filterText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  textActive: { color: '#000' },
  textInactive: { color: '#71717a' },

  // Card
  cardWrapper: { marginBottom: 16 },
  cardContainer: { borderRadius: 20, overflow: 'hidden', backgroundColor: 'rgba(20,20,25,0.6)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  cardInner: { flexDirection: 'row', padding: 12 },
  
  thumbContainer: { width: 80, height: 80, borderRadius: 14, overflow: 'hidden', position: 'relative' },
  thumbImage: { width: '100%', height: '100%' },
  thumbOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.2)' },
  statusBadge: { position: 'absolute', top: 4, left: 4, width: 16, height: 16, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },

  infoColumn: { flex: 1, marginLeft: 16, justifyContent: 'space-between' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  idTag: { paddingHorizontal: 6, paddingVertical: 2, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 4, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  idText: { color: '#71717a', fontSize: 10, fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace', fontWeight: '700' },
  dateText: { color: '#52525b', fontSize: 10, fontWeight: '600' },
  
  titleText: { color: '#FFF', fontSize: 16, fontWeight: '700', letterSpacing: 0.3 },
  
  statsRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  statItem: { flexDirection: 'row', alignItems: 'center' },
  statLabel: { color: '#a1a1aa', fontSize: 11, fontWeight: '600', marginLeft: 4 },
  statValue: { fontSize: 11, fontWeight: '700', marginLeft: 4 },
  divider: { width: 1, height: 10, backgroundColor: '#3f3f46', marginHorizontal: 10 },

  arrowContainer: { justifyContent: 'center', paddingLeft: 10 },

  // List
  listContent: { paddingHorizontal: 24, paddingBottom: 100 },
  
  // Empty State
  emptyState: { alignItems: 'center', justifyContent: 'center', marginTop: 60, opacity: 0.6 },
  emptyIcon: { width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(255,255,255,0.03)', alignItems: 'center', justifyContent: 'center', marginBottom: 16, borderStyle: 'dashed', borderWidth: 1, borderColor: '#3f3f46' },
  emptyText: { color: '#71717a', fontSize: 14, fontWeight: '600' },
  emptySub: { color: '#3f3f46', fontSize: 10, fontWeight: '800', letterSpacing: 1, marginTop: 4 },
});
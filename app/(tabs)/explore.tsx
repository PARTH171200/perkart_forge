import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from 'expo-router';
import {
  ArrowUpRight,
  FileText,
  Radio,
  Satellite,
  Target,
  TrendingUp,
  Unlock
} from "lucide-react-native";
import React, { useEffect, useState } from 'react';
import {
  Dimensions,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  FadeInRight,
  FadeOut,
  Layout,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Defs, Path, Pattern, Rect } from "react-native-svg";

const { width } = Dimensions.get('window');

// --- 1. VISUAL ASSETS ---

const RadarBackground = () => {
  const rotation = useSharedValue(0);
  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, { duration: 10000, easing: Easing.linear }),
      -1, false
    );
  }, []);

  const radarStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }]
  }));

  return (
    <View style={StyleSheet.absoluteFill}>
       <LinearGradient colors={['#000000', '#0a0a0a', '#101015']} style={StyleSheet.absoluteFill} />
       {/* Static Grid */}
       <Svg height="100%" width="100%" style={{ opacity: 0.1 }}>
        <Defs>
          <Pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <Path d="M 40 0 L 0 0 0 40" fill="none" stroke="#333" strokeWidth="0.5" />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#grid)" />
      </Svg>

      {/* Rotating Radar Sweep (Top Right) */}
      <View style={{ position: 'absolute', top: -100, right: -100, width: 400, height: 400, opacity: 0.1 }}>
         <Animated.View style={[{ width: '100%', height: '100%' }, radarStyle]}>
            <LinearGradient 
                colors={['transparent', '#eab308', 'transparent']} 
                style={{ width: '100%', height: '50%', borderRightWidth: 1, borderColor: '#eab308' }}
            />
         </Animated.View>
      </View>
    </View>
  );
};

// --- 2. COMPONENTS ---

// Filter "Channel" Button
const ChannelBtn = ({ item, isActive, onPress }: any) => (
  <Pressable 
    onPress={() => {
        Haptics.selectionAsync();
        onPress();
    }}
    style={[
        styles.channelBtn, 
        isActive && styles.channelActive
    ]}
  >
    <item.icon size={14} color={isActive ? "#000" : "#71717a"} />
    <Text style={[styles.channelText, isActive ? {color:'#000'} : {color:'#71717a'}]}>
        {item.label}
    </Text>
  </Pressable>
);

// Trending "Live Feed" Card
const NewsCard = ({ item, index }: any) => (
  <Animated.View 
    entering={FadeInDown.delay(index * 100).springify()}
    style={styles.newsCardWrapper}
  >
    <Pressable style={styles.newsCard}>
        <Image source={{ uri: item.image }} style={styles.newsImage} />
        <LinearGradient 
            colors={['transparent', 'rgba(0,0,0,0.9)']} 
            style={StyleSheet.absoluteFill} 
        />
        
        {/* Live Badge */}
        <View style={styles.liveBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE FEED</Text>
        </View>

        <View style={styles.newsContent}>
            <View style={styles.newsMeta}>
                <Text style={styles.newsCategory}>{item.category}</Text>
                <Text style={styles.newsCountry}>{item.country}</Text>
            </View>
            <Text style={styles.newsTitle}>{item.title}</Text>
            <Text style={styles.newsSub}>{item.subtitle}</Text>
            <View style={styles.growthRow}>
                <TrendingUp size={14} color="#eab308" />
                <Text style={styles.growthText}>{item.stats}</Text>
            </View>
        </View>
    </Pressable>
    {/* Diagram Trigger Hint */}
    {index === 0 && (
       <View style={styles.diagramHint}>
          <Text style={styles.hintText}>[ Diagram Available: Hydrogen Fuel Cell ]</Text>
       </View>
    )}
  </Animated.View>
);

// Patent "Blueprint" Card
const BlueprintCard = ({ item, index }: any) => (
  <Animated.View 
    entering={FadeInDown.delay(index * 100).springify()}
    style={styles.bpWrapper}
  >
    <View style={styles.bpContainer}>
        {/* Blueprint Grid Background */}
        <View style={StyleSheet.absoluteFill} >
            <Svg height="100%" width="100%" style={{ opacity: 0.05 }}>
                <Defs>
                    <Pattern id="smallGrid" width="10" height="10" patternUnits="userSpaceOnUse">
                        <Path d="M 10 0 L 0 0 0 10" fill="none" stroke="#00F0FF" strokeWidth="0.5" />
                    </Pattern>
                </Defs>
                <Rect width="100%" height="100%" fill="url(#smallGrid)" />
            </Svg>
        </View>
        
        <View style={styles.bpHeader}>
            <View style={styles.bpId}>
                <FileText size={10} color="#60a5fa" />
                <Text style={styles.bpIdText}>{item.id}</Text>
            </View>
            <Unlock size={14} color="#60a5fa" />
        </View>

        <Text style={styles.bpTitle}>{item.title}</Text>
        <Text style={styles.bpDesc}>{item.desc}</Text>
        
        <View style={styles.bpFooter}>
            <Text style={styles.bpSector}>SECTOR: {item.sector.toUpperCase()}</Text>
            <Pressable style={styles.bpBtn}>
                <Text style={styles.bpBtnText}>VIEW SCHEMATIC</Text>
                <ArrowUpRight size={12} color="#000" />
            </Pressable>
        </View>
    </View>
  </Animated.View>
);

// Heatmap "Radar" Card
const RadarCard = ({ hub, index }: any) => (
    <Animated.View 
      entering={FadeInRight.delay(index * 100).springify()}
      style={styles.radarRow}
    >
        <View style={styles.radarLeft}>
            <View style={[styles.radarDot, { backgroundColor: hub.col }]} />
            <View>
                <Text style={styles.radarCity}>{hub.c}</Text>
                <Text style={styles.radarCountry}>{hub.i}</Text>
            </View>
        </View>
        <View style={styles.radarRight}>
            <Text style={styles.radarVal}>{hub.p}</Text>
            <View style={styles.radarBarBg}>
                 <View style={[styles.radarBarFill, { width: `${Math.random() * 100}%`, backgroundColor: hub.col }]} />
            </View>
        </View>
    </Animated.View>
)


// --- 3. MAIN SCREEN ---

export default function ExploreScreen() {
  const [activeFilter, setActiveFilter] = useState('trending');
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const FILTERS = [
    { id: 'trending', label: 'TRENDING', icon: Radio },
    { id: 'patents', label: 'BLUEPRINTS', icon: FileText },
    { id: 'gaps', label: 'OPPORTUNITIES', icon: Target },
    { id: 'heatmap', label: 'INTEL', icon: Satellite }
  ];

  // Data
  const trendingItems = [
    { id: 1, title: 'Hydrogen Fuel Matrix', subtitle: 'Zero-Emission Heavy Transport', category: 'Energy', country: 'South Korea', image: 'https://images.unsplash.com/photo-1619767886558-efdc259cde1a?q=80&w=600', stats: '+128% Growth' },
    { id: 2, title: 'Vertical Sky-Farms', subtitle: 'Autonomous Urban Agriculture', category: 'AgriTech', country: 'Singapore', image: 'https://images.unsplash.com/photo-1558444479-c8482933074c?q=80&w=600', stats: 'Scalable' }
  ];

  const expiredPatents = [
    { id: 'US-8821-EXP', title: 'Solar Photovoltaic Layer', year: '2003', sector: 'Energy', desc: 'Method for increasing light absorption in thin-film cells.' },
    { id: 'EP-9910-PUB', title: 'Nanofiltration Membrane', year: '2005', sector: 'Environment', desc: 'Low-pressure reverse osmosis composite for water purification.' },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <RadarBackground />

      {/* --- Header --- */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Animated.View entering={FadeInDown.duration(600)}>
            <View style={styles.statusRow}>
                <Satellite size={14} color="#eab308" />
                <Text style={styles.statusText}>UPLINK ESTABLISHED</Text>
            </View>
            <Text style={styles.title}>Global Nexus</Text>
        </Animated.View>

        {/* Channel Switcher */}
        <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false} 
            style={styles.channelScroll}
            contentContainerStyle={{ paddingRight: 20 }}
        >
          {FILTERS.map((filter, index) => (
             <ChannelBtn 
                key={filter.id} 
                item={filter} 
                isActive={activeFilter === filter.id} 
                onPress={() => setActiveFilter(filter.id)} 
             />
          ))}
        </ScrollView>
      </View>

      <ScrollView 
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View layout={Layout.springify()}>
            
            {/* 1. TRENDING (News Feed) */}
            {activeFilter === 'trending' && (
                <Animated.View entering={FadeInDown.springify()} exiting={FadeOut}>
                    <Text style={styles.sectionHeader}>INCOMING TRANSMISSIONS</Text>
                    {trendingItems.map((item, index) => (
                        <NewsCard key={index} item={item} index={index} />
                    ))}
                    {/* Context for Diagrams */}
                    <Text style={styles.diagramContext}>
                       *Detailed technical diagrams available for Hydrogen systems 

[Image of hydrogen fuel cell]
 and Vertical Farming structures 

[Image of vertical farming hydroponic system diagram]
.
                    </Text>
                </Animated.View>
            )}

            {/* 2. PATENTS (Blueprints) */}
            {activeFilter === 'patents' && (
                <Animated.View entering={FadeInDown.springify()} exiting={FadeOut}>
                    <View style={styles.alertBox}>
                        <Unlock size={18} color="#60a5fa" />
                        <View style={{flex:1}}>
                            <Text style={styles.alertTitle}>Public Domain Access</Text>
                            <Text style={styles.alertDesc}>Expired patents available for unrestricted commercial use.</Text>
                        </View>
                    </View>

                    {expiredPatents.map((item, index) => (
                        <BlueprintCard key={index} item={item} index={index} />
                    ))}
                    {/* Context for Diagrams */}
                    <Text style={styles.diagramContext}>
                       *Schematics loaded:  and .
                    </Text>
                </Animated.View>
            )}

            {/* 3. HEATMAP (Intel) */}
            {activeFilter === 'heatmap' && (
                <Animated.View entering={FadeInDown.springify()} exiting={FadeOut}>
                    <View style={styles.mapContainer}>
                         <Image 
                            source={{ uri: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=800' }} 
                            style={styles.mapImage}
                         />
                         <View style={styles.mapOverlay}>
                             <View style={styles.radarCircle}>
                                 <View style={styles.radarSweep} />
                             </View>
                             <Text style={styles.mapLabel}>SCANNING SECTOR 4...</Text>
                         </View>
                    </View>

                    <Text style={styles.sectionHeader}>ACTIVE HUBS</Text>
                    {[
                        { c: 'Silicon Valley', p: '2.8M', col: '#3b82f6', i: 'USA' },
                        { c: 'Shenzhen', p: '2.1M', col: '#ef4444', i: 'CHN' },
                        { c: 'Tokyo', p: '1.5M', col: '#a855f7', i: 'JPN' }
                    ].map((hub, i) => (
                        <RadarCard key={i} hub={hub} index={i} />
                    ))}
                </Animated.View>
            )}

        </Animated.View>
      </ScrollView>
    </View>
  );
}

// --- STYLES ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  
  // Header
  header: { paddingHorizontal: 24, paddingBottom: 10, zIndex: 10 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  statusText: { color: '#eab308', fontSize: 10, fontWeight: '700', letterSpacing: 2 },
  title: { color: '#FFF', fontSize: 36, fontWeight: '800', marginBottom: 20 },
  
  // Channel Buttons
  channelScroll: { marginBottom: 10, overflow: 'visible' },
  channelBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, borderWidth: 1, borderColor: '#333', backgroundColor: 'rgba(255,255,255,0.05)', marginRight: 10 },
  channelActive: { backgroundColor: '#eab308', borderColor: '#eab308' },
  channelText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },

  // Content
  content: { paddingHorizontal: 24, paddingBottom: 120, paddingTop: 10 },
  sectionHeader: { color: '#52525b', fontSize: 10, fontWeight: '800', letterSpacing: 2, marginBottom: 16, marginTop: 10 },
  diagramContext: { color: '#333', fontSize: 9, marginTop: 10, fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' },
  hintText: { color: '#444', fontSize: 9, marginTop: 4, fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' },
  diagramHint: { marginTop: 4, padding: 4, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 4, alignSelf: 'flex-start' },

  // News Card
  newsCardWrapper: { marginBottom: 24 },
  newsCard: { height: 260, borderRadius: 24, overflow: 'hidden', backgroundColor: '#111', borderWidth: 1, borderColor: '#333', position: 'relative' },
  newsImage: { width: '100%', height: '100%', opacity: 0.8 },
  liveBadge: { position: 'absolute', top: 16, right: 16, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#eab308' },
  liveText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  newsContent: { position: 'absolute', bottom: 0, width: '100%', padding: 20 },
  newsMeta: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 },
  newsCategory: { backgroundColor: '#eab308', color: '#000', fontSize: 10, fontWeight: '800', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  newsCountry: { color: '#aaa', fontSize: 11, fontWeight: '600' },
  newsTitle: { color: '#fff', fontSize: 22, fontWeight: '800', lineHeight: 26, marginBottom: 4 },
  newsSub: { color: '#ccc', fontSize: 13, marginBottom: 10 },
  growthRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  growthText: { color: '#eab308', fontSize: 12, fontWeight: '700' },

  // Blueprint Card
  alertBox: { flexDirection: 'row', gap: 12, backgroundColor: 'rgba(96, 165, 250, 0.1)', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(96, 165, 250, 0.2)', marginBottom: 20 },
  alertTitle: { color: '#60a5fa', fontSize: 12, fontWeight: '700', marginBottom: 2 },
  alertDesc: { color: '#93c5fd', fontSize: 11 },
  bpWrapper: { marginBottom: 16 },
  bpContainer: { backgroundColor: '#0a0a0a', borderWidth: 1, borderColor: '#333', borderRadius: 16, padding: 20, position: 'relative', overflow: 'hidden' },
  bpHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  bpId: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#111', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, borderWidth: 1, borderColor: '#222' },
  bpIdText: { color: '#60a5fa', fontSize: 10, fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace', fontWeight: '700' },
  bpTitle: { color: '#fff', fontSize: 18, fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace', fontWeight: '700', marginBottom: 6 },
  bpDesc: { color: '#888', fontSize: 12, lineHeight: 18, marginBottom: 16 },
  bpFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  bpSector: { color: '#555', fontSize: 10, fontWeight: '700' },
  bpBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#eab308', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  bpBtnText: { color: '#000', fontSize: 10, fontWeight: '800' },

  // Radar/Map
  mapContainer: { height: 220, borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: '#333', marginBottom: 24, position: 'relative' },
  mapImage: { width: '100%', height: '100%', opacity: 0.5 },
  mapOverlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  radarCircle: { width: 100, height: 100, borderRadius: 50, borderWidth: 1, borderColor: 'rgba(234, 179, 8, 0.3)', alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  radarSweep: { width: 80, height: 80, borderRadius: 40, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  mapLabel: { color: '#eab308', fontSize: 10, fontWeight: '700', letterSpacing: 2 },
  radarRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#111', padding: 12, borderRadius: 12, marginBottom: 8, borderWidth: 1, borderColor: '#222' },
  radarLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  radarDot: { width: 8, height: 8, borderRadius: 4 },
  radarCity: { color: '#fff', fontSize: 14, fontWeight: '700' },
  radarCountry: { color: '#555', fontSize: 10, fontWeight: '700' },
  radarRight: { alignItems: 'flex-end' },
  radarVal: { color: '#888', fontSize: 10, fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace', marginBottom: 4 },
  radarBarBg: { width: 60, height: 4, backgroundColor: '#222', borderRadius: 2 },
  radarBarFill: { height: '100%', borderRadius: 2 },
});
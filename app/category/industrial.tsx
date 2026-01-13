import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from 'expo-router';
import {
    AlertTriangle,
    ArrowLeft,
    ArrowUpRight,
    Container,
    Factory,
    MapPin,
    MoreHorizontal,
    ShieldCheck,
    TrendingUp,
    Wrench
} from "lucide-react-native";
import React, { useState } from 'react';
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
    FadeInDown,
    FadeInRight,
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
          <Path d="M 20 0 L 0 0 0 20" fill="none" stroke="#a855f7" strokeWidth="0.5" />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#grid)" />
    </Svg>
    <LinearGradient colors={['#000', 'transparent', '#000']} style={StyleSheet.absoluteFill} locations={[0, 0.5, 1]} />
  </View>
);

// --- 2. DATA ---

const STATS = [
    { label: "Production", value: "92.5%", icon: TrendingUp, color: "#22c55e", progress: 92 },
    { label: "Supply Chain", value: "Delay", icon: Container, color: "#ef4444", progress: 40 },
    { label: "Maintenance", value: "14 Req", icon: Wrench, color: "#eab308", progress: 65 },
    { label: "Safety Score", value: "99%", icon: ShieldCheck, color: "#3b82f6", progress: 99 },
];

const PROJECTS = [
    {
        id: "IND-4420",
        title: "Automated Assembly Line",
        location: "Sector 7 Plant",
        status: "Operational",
        date: "30m ago",
        image: "https://images.unsplash.com/photo-1565514020176-db793540e2f8?q=80&w=400",
        type: "Automation"
    },
    {
        id: "MFG-1102",
        title: "Steel Refinery Unit",
        location: "East Industrial Zone",
        status: "Warning",
        date: "2h ago",
        image: "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?q=80&w=400",
        type: "Heavy Industry"
    },
    {
        id: "LOG-9931",
        title: "Cargo Distribution Hub",
        location: "Port Authority",
        status: "Critical",
        date: "6h ago",
        image: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?q=80&w=400",
        type: "Logistics"
    }
];

const FILTERS = ['All', 'Factory', 'Logistics', 'Safety'];

// --- 3. COMPONENTS ---

const StatWidget = ({ stat, index }: any) => (
    <Animated.View 
        entering={FadeInRight.delay(index * 100).springify()}
        style={styles.statCard}
    >
        <View style={styles.statHeader}>
            <View style={[styles.statIcon, { backgroundColor: `${stat.color}20` }]}>
                <stat.icon size={14} color={stat.color} />
            </View>
            {/* Show alert icon for delays/warnings */}
            {stat.label === "Supply Chain" && <AlertTriangle size={10} color="#ef4444" />}
        </View>
        <View>
            <Text style={styles.statValue}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
        </View>
        <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${stat.progress}%`, backgroundColor: stat.color }]} />
        </View>
    </Animated.View>
);

const ProjectCard = ({ item, index }: { item: typeof PROJECTS[0], index: number }) => {
    const router = useRouter();
    
    // Status Color Logic
    const statusColor = item.status === 'Critical' ? '#ef4444' : item.status === 'Warning' ? '#eab308' : '#22c55e';

    return (
        <Animated.View 
            entering={FadeInDown.delay(index * 100).springify()}
            layout={Layout.springify()}
            style={styles.cardWrapper}
        >
            <Pressable 
                onPress={() => router.push('/results')}
                style={({pressed}) => [styles.cardContainer, pressed && { opacity: 0.9, transform: [{scale: 0.98}] }]}
            >
                {/* Image Section */}
                <View style={styles.imageContainer}>
                    <Image source={{ uri: item.image }} style={styles.image} />
                    <View style={styles.imageOverlay} />
                    <View style={styles.idBadge}>
                        <Text style={styles.idText}>{item.id}</Text>
                    </View>
                </View>

                {/* Content Section */}
                <View style={styles.cardContent}>
                    <View>
                        <View style={styles.cardHeader}>
                            <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
                            <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
                        </View>
                        
                        <View style={styles.locationRow}>
                            <MapPin size={12} color="#71717a" />
                            <Text style={styles.locationText}>{item.location}</Text>
                        </View>

                        {/* Meta Tags */}
                        <View style={styles.tagRow}>
                            <View style={styles.tag}>
                                <Text style={styles.tagLabel}>TYPE</Text>
                                <Text style={styles.tagValue}>{item.type}</Text>
                            </View>
                            <View style={styles.tag}>
                                <Text style={styles.tagLabel}>UPDATED</Text>
                                <Text style={styles.tagValue}>{item.date}</Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.arrowContainer}>
                        <ArrowUpRight size={16} color="#52525b" />
                    </View>
                </View>
            </Pressable>
        </Animated.View>
    );
};

// --- 4. MAIN SCREEN ---

export default function IndustrialScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [activeFilter, setActiveFilter] = useState('All');

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <GridBackground />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        
        {/* --- Header --- */}
        <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
            <View style={styles.navRow}>
                <Pressable onPress={() => router.back()} style={styles.iconBtn}>
                    <ArrowLeft size={20} color="#FFF" />
                </Pressable>
                <Pressable style={styles.iconBtn}>
                    <MoreHorizontal size={20} color="#FFF" />
                </Pressable>
            </View>

            <Animated.View entering={FadeInDown.duration(600)}>
                <View style={styles.sectorBadge}>
                    <View style={styles.factoryIcon}>
                        <Factory size={16} color="#a855f7" />
                    </View>
                    <Text style={styles.sectorText}>PRODUCTION</Text>
                </View>
                <Text style={styles.title}>Industrial Ops</Text>
                <Text style={styles.subtitle}>
                    Manufacturing efficiency, supply chain tracking, and site safety.
                </Text>
            </Animated.View>
        </View>

        {/* --- Stats Grid --- */}
        <View style={styles.statsContainer}>
            <View style={styles.statsGrid}>
                {STATS.map((stat, index) => (
                    <StatWidget key={index} stat={stat} index={index} />
                ))}
            </View>
        </View>

        {/* --- Projects Feed --- */}
        <View style={styles.feedContainer}>
            <View style={styles.feedHeader}>
                <Text style={styles.sectionTitle}>SITE STATUS</Text>
                
                {/* Filter Bar */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
                    {FILTERS.map((f) => (
                        <Pressable 
                            key={f} 
                            onPress={() => {
                                Haptics.selectionAsync();
                                setActiveFilter(f);
                            }}
                            style={[styles.filterBtn, activeFilter === f && styles.filterActive]}
                        >
                            <Text style={[styles.filterText, activeFilter === f ? styles.textActive : styles.textInactive]}>
                                {f}
                            </Text>
                        </Pressable>
                    ))}
                </ScrollView>
            </View>

            {PROJECTS.map((item, index) => (
                <ProjectCard key={index} item={item} index={index} />
            ))}
        </View>

      </ScrollView>
    </View>
  );
}

// --- STYLES ---

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  
  // Header
  header: { paddingHorizontal: 24, paddingBottom: 24 },
  navRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  iconBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.05)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  
  sectorBadge: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  factoryIcon: { width: 32, height: 32, borderRadius: 10, backgroundColor: 'rgba(168, 85, 247, 0.1)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(168, 85, 247, 0.2)' },
  sectorText: { color: '#a855f7', fontSize: 10, fontWeight: '700', letterSpacing: 2 },
  
  title: { color: '#FFF', fontSize: 32, fontWeight: '800', marginBottom: 8 },
  subtitle: { color: '#a1a1aa', fontSize: 14, lineHeight: 22, maxWidth: 300 },

  // Stats
  statsContainer: { paddingHorizontal: 24, marginBottom: 32 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 },
  statCard: { width: '48%', backgroundColor: 'rgba(255,255,255,0.03)', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  statHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  statIcon: { padding: 6, borderRadius: 8 },
  statValue: { color: '#FFF', fontSize: 20, fontWeight: '800', marginBottom: 2 },
  statLabel: { color: '#71717a', fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
  progressBar: { height: 3, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 1.5, marginTop: 12, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 1.5 },

  // Feed
  feedContainer: { paddingHorizontal: 24 },
  feedHeader: { marginBottom: 24 },
  sectionTitle: { color: '#71717a', fontSize: 10, fontWeight: '800', letterSpacing: 1.5, marginBottom: 16 },
  
  // Filters
  filterScroll: { flexDirection: 'row' },
  filterBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, marginRight: 8, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  filterActive: { backgroundColor: '#27272a', borderColor: '#3f3f46' },
  filterText: { fontSize: 11, fontWeight: '700' },
  textActive: { color: '#FFF' },
  textInactive: { color: '#71717a' },

  // Project Card
  cardWrapper: { marginBottom: 16 },
  cardContainer: { flexDirection: 'row', backgroundColor: '#09090b', borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: '#27272a' },
  
  imageContainer: { width: 110, height: 130, position: 'relative' },
  image: { width: '100%', height: '100%' },
  imageOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.3)' },
  idBadge: { position: 'absolute', bottom: 8, left: 8, backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 6, paddingVertical: 3, borderRadius: 4, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(4px)' },
  idText: { color: '#FFF', fontSize: 9, fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace', fontWeight: '700' },

  cardContent: { flex: 1, padding: 16, justifyContent: 'space-between' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 },
  cardTitle: { color: '#FFF', fontSize: 15, fontWeight: '700', width: '85%' },
  statusDot: { width: 6, height: 6, borderRadius: 3, marginTop: 6 },
  
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 12 },
  locationText: { color: '#71717a', fontSize: 11 },

  tagRow: { flexDirection: 'row', gap: 8 },
  tag: { backgroundColor: 'rgba(255,255,255,0.05)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  tagLabel: { color: '#52525b', fontSize: 8, fontWeight: '700', marginBottom: 2 },
  tagValue: { color: '#d4d4d8', fontSize: 10, fontWeight: '700' },

  arrowContainer: { position: 'absolute', bottom: 16, right: 16 },
});
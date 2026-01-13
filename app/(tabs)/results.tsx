import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from 'expo-router';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Cpu,
  Download,
  Share2,
  TrendingUp
} from "lucide-react-native";
import React, { useEffect, useState } from 'react';
import {
  Dimensions,
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View
} from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  FadeInUp,
  Layout,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming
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
          <Path d="M 20 0 L 0 0 0 20" fill="none" stroke="#eab308" strokeWidth="0.5" />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#grid)" />
    </Svg>
    <LinearGradient colors={['#000', 'transparent', '#000']} style={StyleSheet.absoluteFill} locations={[0, 0.5, 1]} />
  </View>
);

// Animated Scanner Line (Vertical Sweep)
const ScannerLine = () => {
    const translateY = useSharedValue(0);
    
    useEffect(() => {
        translateY.value = withRepeat(
            withSequence(
                withTiming(220, { duration: 2000, easing: Easing.linear }),
                withTiming(0, { duration: 0 })
            ),
            -1,
            false
        );
    }, []);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: translateY.value }]
    }));

    return (
        <Animated.View style={[styles.scannerBar, animatedStyle]}>
             <LinearGradient 
                colors={['transparent', '#eab308', 'transparent']} 
                start={{x:0, y:0}} end={{x:1, y:0}}
                style={{flex:1}}
             />
        </Animated.View>
    );
};

// --- 2. COMPONENTS ---

const TabButton = ({ tab, activeTab, onPress }: any) => (
    <Pressable
        onPress={() => {
            Haptics.selectionAsync();
            onPress();
        }}
        style={[styles.tabBtn, activeTab === tab.id && styles.tabActive]}
    >
        <Text style={[styles.tabText, activeTab === tab.id ? styles.textActive : styles.textInactive]}>
            {tab.label}
        </Text>
    </Pressable>
);

const IssueRow = ({ issue }: { issue: string }) => (
    <View style={styles.issueRow}>
        <View style={styles.issueIcon}>
            <AlertTriangle size={12} color="#ef4444" />
        </View>
        <Text style={styles.issueText}>{issue}</Text>
    </View>
);

const SolutionCard = ({ alt }: any) => (
    <View style={styles.solCard}>
        <View style={styles.solImageContainer}>
            <Image source={{ uri: alt.image }} style={styles.solImage} />
            <LinearGradient colors={['transparent', '#09090b']} style={StyleSheet.absoluteFill} />
            
            <View style={styles.solBadge}>
                 <Text style={styles.solBadgeText}>{alt.status.toUpperCase()}</Text>
            </View>
        </View>
        
        <View style={styles.solContent}>
            <View style={styles.solHeader}>
                <Text style={styles.solTitle}>{alt.name}</Text>
                <Text style={styles.solRoi}>{alt.roi} ROI</Text>
            </View>
            <Text style={styles.solDesc}>{alt.description}</Text>
            
            <View style={styles.solFooter}>
                 <View style={styles.solMeta}>
                     <View style={styles.solDot} />
                     <Text style={styles.solCountry}>{alt.country}</Text>
                 </View>
                 <ArrowLeft size={14} color="#52525b" style={{transform:[{rotate:'180deg'}]}} />
            </View>
        </View>
    </View>
);

// --- 3. MAIN SCREEN ---

export default function ResultsScreen() {
  const [activeTab, setActiveTab] = useState('overview');
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // Data
  const detectedSystem = {
    name: 'Overhead Power Grid',
    efficiency: 68,
    risk: 'Critical',
    issues: [
        'High weather vulnerability detected',
        'Maintenance frequency exceeds norms',
        'Public safety hazard identified'
    ]
  };

  const alternatives = [
    { name: 'Subterranean Conduit', country: 'Netherlands', status: 'Proven', description: 'Weather-immune distribution reducing outages by 94%.', roi: '+12%', image: 'https://images.unsplash.com/photo-1619767886558-efdc259cde1a?q=80&w=400' },
    { name: 'Smart Grid Mesh', country: 'Germany', status: 'Pilot', description: 'AI-driven load balancing and automated fault rerouting.', roi: '+28%', image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=400' }
  ];

  const tabs = [
    { id: 'overview', label: 'DIAGNOSTICS' },
    { id: 'alternatives', label: 'SOLUTIONS' },
    { id: 'opportunity', label: 'MARKET DATA' }
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <GridBackground />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View style={styles.navRow}>
            <Pressable onPress={() => router.back()} style={styles.iconBtn}>
                <ArrowLeft size={20} color="#FFF" />
            </Pressable>
            
            <View style={styles.headerBadge}>
                 <Activity size={12} color="#eab308" />
                 <Text style={styles.headerTitle}>SYSTEM ANALYSIS</Text>
            </View>

            <Pressable style={styles.iconBtn}>
                <Share2 size={18} color="#FFF" />
            </Pressable>
        </View>

        {/* Tab Switcher */}
        <View style={styles.tabContainer}>
            {tabs.map((tab) => (
                <TabButton key={tab.id} tab={tab} activeTab={activeTab} onPress={() => setActiveTab(tab.id)} />
            ))}
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        
        {/* Scanner Hero */}
        <Animated.View entering={FadeInDown.springify()} style={styles.heroContainer}>
            <View style={styles.heroFrame}>
                <Image 
                    source={{ uri: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?q=80&w=600' }} 
                    style={styles.heroImage}
                />
                <LinearGradient colors={['transparent', 'rgba(0,0,0,0.8)']} style={StyleSheet.absoluteFill} />
                
                {/* Laser Scan */}
                <ScannerLine />

                {/* HUD Overlay */}
                <View style={styles.hudOverlay}>
                    <View>
                        <View style={styles.detectBadge}>
                            <View style={styles.pulseDot} />
                            <Text style={styles.detectText}>TARGET IDENTIFIED</Text>
                        </View>
                        <Text style={styles.targetName}>{detectedSystem.name}</Text>
                    </View>
                    <View style={styles.cpuIcon}>
                        <Cpu size={20} color="#000" />
                    </View>
                </View>
            </View>
        </Animated.View>

        {/* Content Tabs */}
        <Animated.View layout={Layout.springify()} style={styles.contentContainer}>
            
            {activeTab === 'overview' && (
                <Animated.View entering={FadeInUp.springify()}>
                    
                    {/* Metrics */}
                    <View style={styles.metricsRow}>
                        <View style={styles.metricCard}>
                            <Text style={styles.metricLabel}>EFFICIENCY</Text>
                            <View style={styles.metricValueRow}>
                                <Text style={styles.metricValue}>{detectedSystem.efficiency}</Text>
                                <Text style={styles.metricUnit}>%</Text>
                            </View>
                            <View style={styles.progressBar}>
                                <View style={[styles.progressFill, { width: `${detectedSystem.efficiency}%` }]} />
                            </View>
                        </View>

                        <View style={styles.metricCard}>
                            <Text style={styles.metricLabel}>RISK LEVEL</Text>
                            <Text style={styles.riskValue}>{detectedSystem.risk}</Text>
                            <View style={styles.riskBar}>
                                <View style={[styles.riskSegment, {backgroundColor:'#ef4444'}]} />
                                <View style={[styles.riskSegment, {backgroundColor:'#ef4444'}]} />
                                <View style={[styles.riskSegment, {backgroundColor:'#ef4444'}]} />
                                <View style={[styles.riskSegment, {backgroundColor:'#27272a'}]} />
                            </View>
                        </View>
                    </View>

                    {/* Diagnostics List */}
                    <View style={styles.diagContainer}>
                        <View style={styles.diagHeader}>
                            <Text style={styles.diagTitle}>DIAGNOSTIC LOG</Text>
                            <View style={styles.diagLine} />
                        </View>
                        <View style={styles.diagList}>
                            {detectedSystem.issues.map((issue, idx) => (
                                <IssueRow key={idx} issue={issue} />
                            ))}
                        </View>
                    </View>
                </Animated.View>
            )}

            {activeTab === 'alternatives' && (
                <Animated.View entering={FadeInUp.springify()} style={{gap: 16}}>
                    {alternatives.map((alt, idx) => (
                        <SolutionCard key={idx} alt={alt} />
                    ))}
                </Animated.View>
            )}

            {activeTab === 'opportunity' && (
                <Animated.View entering={FadeInUp.springify()}>
                    <View style={styles.marketCard}>
                        <View style={styles.marketDecor} />
                        
                        <View style={styles.marketHeader}>
                            <TrendingUp size={16} color="#eab308" />
                            <Text style={styles.marketLabel}>GLOBAL MARKET INTELLIGENCE</Text>
                        </View>
                        
                        <Text style={styles.marketValue}>$2.5T</Text>
                        <Text style={styles.marketSub}>Infrastructure modernization market cap (2030).</Text>

                        <View style={styles.quoteBox}>
                            <Text style={styles.quoteText}>
                                "Upgrading to subterranean conduits offers a projected <Text style={{color:'#FFF', fontWeight:'700'}}>300% ROI</Text> over a 20-year lifecycle."
                            </Text>
                        </View>
                    </View>

                    <Pressable style={styles.exportBtn}>
                        <Download size={18} color="#000" />
                        <Text style={styles.exportText}>EXPORT PDF REPORT</Text>
                    </Pressable>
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
  header: { paddingHorizontal: 24, paddingBottom: 16, zIndex: 10 },
  navRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  iconBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.05)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  headerBadge: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 100, backgroundColor: 'rgba(234, 179, 8, 0.1)', borderWidth: 1, borderColor: 'rgba(234, 179, 8, 0.2)' },
  headerTitle: { color: '#eab308', fontSize: 10, fontWeight: '800', letterSpacing: 1 },

  // Tabs
  tabContainer: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.05)', padding: 4, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  tabBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 8 },
  tabActive: { backgroundColor: '#27272a' },
  tabText: { fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
  textActive: { color: '#FFF' },
  textInactive: { color: '#71717a' },

  // Hero
  heroContainer: { paddingHorizontal: 24, marginBottom: 24, marginTop: 10 },
  heroFrame: { height: 240, borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: '#27272a', backgroundColor: '#09090b', position: 'relative' },
  heroImage: { width: '100%', height: '100%', opacity: 0.7 },
  scannerBar: { position: 'absolute', top: 0, left: 0, right: 0, height: 2, shadowColor: '#eab308', shadowOpacity: 1, shadowRadius: 10, zIndex: 20 },
  
  hudOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  detectBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  pulseDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#ef4444' },
  detectText: { color: '#ef4444', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  targetName: { color: '#FFF', fontSize: 20, fontWeight: '800' },
  cpuIcon: { padding: 8, backgroundColor: '#eab308', borderRadius: 8 },

  // Content
  contentContainer: { paddingHorizontal: 24 },

  // Metrics
  metricsRow: { flexDirection: 'row', gap: 16, marginBottom: 24 },
  metricCard: { flex: 1, backgroundColor: 'rgba(255,255,255,0.03)', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  metricLabel: { color: '#71717a', fontSize: 10, fontWeight: '800', marginBottom: 8 },
  metricValueRow: { flexDirection: 'row', alignItems: 'baseline' },
  metricValue: { color: '#eab308', fontSize: 28, fontWeight: '800' },
  metricUnit: { color: 'rgba(234, 179, 8, 0.5)', fontSize: 12, fontWeight: '800', marginLeft: 2 },
  progressBar: { height: 4, backgroundColor: '#27272a', borderRadius: 2, marginTop: 12, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#eab308' },
  
  riskValue: { color: '#ef4444', fontSize: 28, fontWeight: '800' },
  riskBar: { flexDirection: 'row', gap: 4, marginTop: 12 },
  riskSegment: { flex: 1, height: 4, borderRadius: 2 },

  // Diagnostics
  diagContainer: { backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)', overflow: 'hidden' },
  diagHeader: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)', gap: 12 },
  diagTitle: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  diagLine: { flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,0.1)' },
  diagList: { padding: 16, gap: 12 },
  issueRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  issueIcon: { padding: 4, borderRadius: 100, backgroundColor: 'rgba(239, 68, 68, 0.1)' },
  issueText: { color: '#d4d4d8', fontSize: 12, fontWeight: '500' },

  // Solutions
  solCard: { backgroundColor: '#09090b', borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: '#27272a' },
  solImageContainer: { height: 120, position: 'relative' },
  solImage: { width: '100%', height: '100%' },
  solBadge: { position: 'absolute', bottom: 8, left: 12, paddingHorizontal: 6, paddingVertical: 2, backgroundColor: 'rgba(34, 197, 94, 0.2)', borderRadius: 4, borderWidth: 1, borderColor: 'rgba(34, 197, 94, 0.3)' },
  solBadgeText: { color: '#4ade80', fontSize: 10, fontWeight: '800' },
  solContent: { padding: 16 },
  solHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 },
  solTitle: { color: '#FFF', fontSize: 16, fontWeight: '800' },
  solRoi: { color: '#4ade80', fontSize: 12, fontWeight: '800' },
  solDesc: { color: '#a1a1aa', fontSize: 12, lineHeight: 18, marginBottom: 12 },
  solFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  solMeta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  solDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: '#52525b' },
  solCountry: { color: '#fff', fontSize: 10, fontWeight: '700' },

  // Market
  marketCard: { backgroundColor: 'rgba(234, 179, 8, 0.05)', borderRadius: 24, padding: 24, borderWidth: 1, borderColor: 'rgba(234, 179, 8, 0.1)', position: 'relative', overflow: 'hidden', marginBottom: 20 },
  marketDecor: { position: 'absolute', top: -30, right: -30, width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(234, 179, 8, 0.1)', filter: 'blur(30px)' },
  marketHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  marketLabel: { color: '#eab308', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  marketValue: { color: '#FFF', fontSize: 32, fontWeight: '800', marginBottom: 4 },
  marketSub: { color: '#a1a1aa', fontSize: 12, marginBottom: 20 },
  quoteBox: { backgroundColor: 'rgba(0,0,0,0.3)', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  quoteText: { color: '#d4d4d8', fontSize: 11, lineHeight: 18, fontStyle: 'italic' },
  
  exportBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#eab308', paddingVertical: 16, borderRadius: 16, shadowColor: '#eab308', shadowOpacity: 0.2, shadowRadius: 10 },
  exportText: { color: '#000', fontSize: 12, fontWeight: '800', letterSpacing: 0.5 },
});
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from 'expo-router';
import {
  BadgeCheck,
  Bell,
  ChevronRight,
  CreditCard,
  Crown,
  FileText,
  HelpCircle,
  LogOut,
  Settings,
  ShieldCheck,
  User,
  Zap
} from "lucide-react-native";
import React from 'react';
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
  FadeInDown,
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
    <LinearGradient colors={['#000', 'transparent', '#000']} style={StyleSheet.absoluteFill} locations={[0, 0.5, 1]} />
  </View>
);

// --- 2. DATA ---

const USER_PROFILE = {
    name: "Alex Stratham",
    email: "alex.stratham@webora.com",
    role: "Premium Member",
    id: "8821",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400&auto=format&fit=crop"
};

const STATS = [
    { label: "Scans", value: "1,204", icon: Zap, color: "#eab308" },
    { label: "Reports", value: "84", icon: FileText, color: "#3b82f6" },
    { label: "Rating", value: "98%", icon: ShieldCheck, color: "#22c55e" },
];

// Simplified Menu Labels
const MENU_GROUPS = [
    {
        title: "Account",
        items: [
            { icon: User, label: "Personal Info", path: "/personal" },
            { icon: CreditCard, label: "Subscription", path: "/plans", badge: "PRO" },
        ]
    },
    {
        title: "Settings",
        items: [
            { icon: Bell, label: "Notifications", path: "/notifications" },
            { icon: Settings, label: "App Settings", path: "/settings" },
        ]
    },
    {
        title: "Support",
        items: [
            { icon: HelpCircle, label: "Help Center", path: "/help" },
        ]
    }
];

// --- 3. COMPONENTS ---

const MenuItem = ({ item, isLast, onPress }: any) => (
  <View>
    <Pressable 
        onPress={() => {
            Haptics.selectionAsync();
            onPress();
        }}
        style={({pressed}) => [
            styles.menuItem,
            pressed && { backgroundColor: 'rgba(255,255,255,0.05)' }
        ]}
    >
        <View style={styles.menuLeft}>
            <View style={styles.menuIconBox}>
                <item.icon size={16} color="#d4d4d8" />
            </View>
            <Text style={styles.menuLabel}>{item.label}</Text>
        </View>
        
        <View style={styles.menuRight}>
            {item.badge && (
                <View style={styles.badgeBox}>
                    <Text style={styles.badgeText}>{item.badge}</Text>
                </View>
            )}
            <ChevronRight size={14} color="#52525b" />
        </View>
    </Pressable>
    {!isLast && <View style={styles.divider} />}
  </View>
);

// --- 4. MAIN SCREEN ---

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <GridBackground />

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        
        {/* --- Header & ID Card --- */}
        <Animated.View 
            entering={FadeInDown.duration(600)} 
            style={[styles.header, { paddingTop: insets.top + 20 }]}
        >
            <View style={styles.titleRow}>
                <Text style={styles.screenTitle}>My Profile</Text>
                <Pressable 
                    onPress={() => router.push('/settings')}
                    style={({pressed}) => [styles.settingsBtn, pressed && { opacity: 0.7 }]}
                >
                    <Settings size={20} color="#a1a1aa" />
                </Pressable>
            </View>

            {/* Identity Card */}
            <View style={styles.idCard}>
                <View style={styles.idCardInner}>
                    {/* Background Decor */}
                    <View style={styles.idDecor} />
                    
                    <View style={styles.idContent}>
                        {/* Avatar */}
                        <View style={styles.avatarContainer}>
                            <Image source={{ uri: USER_PROFILE.avatar }} style={styles.avatar} />
                            <View style={styles.statusDot} />
                        </View>
                        
                        {/* Info */}
                        <View style={styles.infoContainer}>
                            <View style={styles.nameRow}>
                                <Text style={styles.name}>{USER_PROFILE.name}</Text>
                                <BadgeCheck size={16} color="#eab308" fill="#eab308" fillOpacity={0.2} />
                            </View>
                            <Text style={styles.role}>{USER_PROFILE.role}</Text>
                            <View style={styles.idRow}>
                                <Text style={styles.idText}>ID: {USER_PROFILE.id}</Text>
                                <View style={styles.dotSeparator} />
                                <Text style={styles.clearanceText}>{USER_PROFILE.status}</Text>
                            </View>
                        </View>
                    </View>

                    {/* Subscription Strip */}
                    <Pressable 
                        onPress={() => router.push('/plans')} 
                        style={({pressed}) => [styles.subStrip, pressed && { backgroundColor: 'rgba(0,0,0,0.3)' }]}
                    >
                        <View style={styles.subLeft}>
                            <Crown size={14} color="#eab308" />
                            <Text style={styles.subText}>Pro Plan Active</Text>
                        </View>
                        <Text style={styles.manageText}>MANAGE</Text>
                    </Pressable>
                </View>
            </View>
        </Animated.View>

        {/* --- Stats Matrix --- */}
        <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.statsContainer}>
            <Text style={styles.sectionTitle}>YOUR STATS</Text>
            <View style={styles.statsRow}>
                {STATS.map((stat, index) => (
                    <View key={index} style={styles.statCard}>
                        <View style={[styles.statIconBox, { backgroundColor: 'rgba(255,255,255,0.05)' }]}>
                            <stat.icon size={16} color={stat.color} />
                        </View>
                        <Text style={styles.statValue}>{stat.value}</Text>
                        <Text style={styles.statLabel}>{stat.label}</Text>
                    </View>
                ))}
            </View>
        </Animated.View>

        {/* --- Menus --- */}
        <View style={styles.menuContainer}>
            {MENU_GROUPS.map((group, groupIndex) => (
                <Animated.View 
                    key={groupIndex} 
                    entering={FadeInDown.delay(200 + (groupIndex * 100)).springify()}
                    style={styles.menuGroup}
                >
                    <Text style={styles.sectionTitle}>{group.title}</Text>
                    <View style={styles.menuList}>
                        {group.items.map((item, itemIndex) => (
                            <MenuItem 
                                key={itemIndex} 
                                item={item} 
                                isLast={itemIndex === group.items.length - 1} 
                                onPress={() => router.push(item.path as any)} 
                            />
                        ))}
                    </View>
                </Animated.View>
            ))}
        </View>

        {/* --- Logout --- */}
        <Animated.View entering={FadeInDown.delay(600)} style={styles.footer}>
            <Pressable 
                onPress={() => {
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                    router.replace('/auth/login');
                }}
                style={({pressed}) => [styles.logoutBtn, pressed && { backgroundColor: 'rgba(239, 68, 68, 0.1)' }]}
            >
                <LogOut size={16} color="#ef4444" />
                <Text style={styles.logoutText}>Log Out</Text>
            </Pressable>
            
            <Text style={styles.versionText}>App Version 2.1.0</Text>
        </Animated.View>

      </ScrollView>
    </View>
  );
}

// --- STYLES ---

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  
  // Header
  header: { paddingHorizontal: 24, marginBottom: 32 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  screenTitle: { color: '#FFF', fontSize: 32, fontWeight: '800' },
  settingsBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.05)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },

  // ID Card
  idCard: { borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  idCardInner: { backgroundColor: '#09090b', position: 'relative' },
  idDecor: { position: 'absolute', top: -50, right: -50, width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(234, 179, 8, 0.05)' },
  
  idContent: { flexDirection: 'row', alignItems: 'center', padding: 24 },
  avatarContainer: { width: 72, height: 72, borderRadius: 18, borderWidth: 2, borderColor: 'rgba(255,255,255,0.1)', position: 'relative', overflow: 'hidden' },
  avatar: { width: '100%', height: '100%' },
  statusDot: { position: 'absolute', bottom: 4, right: 4, width: 10, height: 10, borderRadius: 5, backgroundColor: '#22c55e', borderWidth: 2, borderColor: '#09090b' },
  
  infoContainer: { marginLeft: 16, flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  name: { color: '#FFF', fontSize: 20, fontWeight: '800' },
  role: { color: '#a1a1aa', fontSize: 14, marginBottom: 6 },
  idRow: { flexDirection: 'row', alignItems: 'center' },
  idText: { color: '#71717a', fontSize: 12, fontWeight: '600' },
  dotSeparator: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: '#52525b', marginHorizontal: 6 },
  clearanceText: { color: '#eab308', fontSize: 12, fontWeight: '700' },

  subStrip: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 14, backgroundColor: 'rgba(0,0,0,0.2)', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)' },
  subLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  subText: { color: '#d4d4d8', fontSize: 12, fontWeight: '500' },
  manageText: { color: '#eab308', fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },

  // Stats
  statsContainer: { paddingHorizontal: 24, marginBottom: 32 },
  sectionTitle: { color: '#71717a', fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 16, marginLeft: 4, textTransform: 'uppercase' },
  statsRow: { flexDirection: 'row', gap: 12 },
  statCard: { flex: 1, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 16, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  statIconBox: { padding: 8, borderRadius: 100, marginBottom: 8 },
  statValue: { color: '#FFF', fontSize: 18, fontWeight: '800', marginBottom: 2 },
  statLabel: { color: '#71717a', fontSize: 10, fontWeight: '700' },

  // Menus
  menuContainer: { paddingHorizontal: 24 },
  menuGroup: { marginBottom: 32 },
  menuList: { backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  menuItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  menuLeft: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  menuIconBox: { width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.05)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  menuLabel: { color: '#e4e4e7', fontSize: 14, fontWeight: '500' },
  menuRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  badgeBox: { backgroundColor: 'rgba(234, 179, 8, 0.1)', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, borderWidth: 1, borderColor: 'rgba(234, 179, 8, 0.2)' },
  badgeText: { color: '#eab308', fontSize: 10, fontWeight: '800' },
  divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.05)', marginLeft: 64 },

  // Footer
  footer: { paddingHorizontal: 24, marginTop: 8, alignItems: 'center' },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 16, borderRadius: 16, backgroundColor: 'rgba(239, 68, 68, 0.05)', borderWidth: 1, borderColor: 'rgba(239, 68, 68, 0.15)', marginBottom: 24, width: '100%' },
  logoutText: { color: '#ef4444', fontSize: 14, fontWeight: '700' },
  versionText: { color: '#52525b', fontSize: 10 },
});
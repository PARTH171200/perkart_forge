import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from 'expo-router';
import {
    AlertTriangle,
    ArrowLeft,
    Bell,
    CheckCheck,
    CheckCircle2,
    FileText,
    MessageSquare,
    Zap
} from "lucide-react-native";
import React, { useState } from 'react';
import {
    Dimensions,
    Pressable,
    SectionList,
    StyleSheet,
    Text,
    View,
    StatusBar
} from 'react-native';
import Animated, {
    FadeInDown,
    FadeInRight,
    Layout
} from "react-native-reanimated";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

const { width } = Dimensions.get('window');

const DATA = [
    {
        title: "New Arrivals",
        data: [
            {
                id: '1',
                type: 'critical',
                title: 'High Risk Detected',
                message: 'Sector 4 scanning identified a critical structural anomaly.',
                time: '2m ago',
                read: false,
                icon: AlertTriangle,
                color: '#EF4444'
            },
            {
                id: '2',
                type: 'insight',
                title: 'Analysis Complete',
                message: 'Your scan for "Overhead Wiring" is ready to view.',
                time: '15m ago',
                read: false,
                icon: Zap,
                color: '#EAB308'
            }
        ]
    },
    {
        title: "Earlier Logs",
        data: [
            {
                id: '3',
                type: 'success',
                title: 'Plan Upgraded',
                message: 'Your account has been successfully upgraded to Premium.',
                time: '2h ago',
                read: true,
                icon: CheckCircle2,
                color: '#22C55E'
            },
            {
                id: '4',
                type: 'system',
                title: 'System Update',
                message: 'Visual Forge v2.4 includes improved night vision support.',
                time: '1d ago',
                read: true,
                icon: FileText,
                color: '#3B82F6'
            }
        ]
    }
];

export default function NotificationsScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const [notifications, setNotifications] = useState(DATA);

    const renderItem = ({ item, index }: any) => (
        <Animated.View 
            entering={FadeInDown.delay(index * 100)}
            layout={Layout.springify()}
            style={styles.itemWrapper}
        >
            <Pressable style={[styles.notificationCard, item.read && styles.readCard]}>
                {/* Icon Circle */}
                <View style={[styles.iconBox, { backgroundColor: item.read ? '#111' : `${item.color}15` }]}>
                    <item.icon size={18} color={item.read ? "#444" : item.color} />
                </View>

                {/* Text Content */}
                <View style={styles.content}>
                    <View style={styles.cardHeader}>
                        <Text style={[styles.cardTitle, item.read && styles.readText]}>{item.title}</Text>
                        <View style={styles.timeRow}>
                             {!item.read && <View style={[styles.pulseDot, { backgroundColor: item.color }]} />}
                             <Text style={styles.timeText}>{item.time}</Text>
                        </View>
                    </View>
                    <Text style={styles.messageText} numberOfLines={2}>{item.message}</Text>
                </View>
            </Pressable>
        </Animated.View>
    );

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            
            {/* Background Ambience */}
            <View style={StyleSheet.absoluteFill}>
                <LinearGradient colors={['#0A0A0A', '#000']} style={StyleSheet.absoluteFill} />
                <View style={styles.ambientLight} />
            </View>

            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                {/* Minimal Header */}
                <View style={styles.headerNav}>
                    <Pressable onPress={() => router.back()} style={styles.backBtn}>
                        <ArrowLeft size={22} color="#FFF" />
                    </Pressable>
                    <Pressable style={styles.markReadBtn}>
                        <CheckCheck size={14} color="#555" />
                        <Text style={styles.markReadText}>Mark All Read</Text>
                    </Pressable>
                </View>

                {/* Hero Title Section */}
                <View style={styles.heroSection}>
                    <View style={styles.labelRow}>
                        <Bell size={12} color="#EAB308" />
                        <Text style={styles.heroLabel}>SYSTEM LOGS</Text>
                    </View>
                    <Text style={styles.heroTitle}>Activity</Text>
                </View>

                {/* Notification Feed */}
                <SectionList
                    sections={notifications}
                    keyExtractor={(item) => item.id}
                    renderItem={renderItem}
                    renderSectionHeader={({ section: { title } }) => (
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionHeaderText}>{title}</Text>
                        </View>
                    )}
                    contentContainerStyle={{ paddingBottom: 100 }}
                    stickySectionHeadersEnabled={false}
                    showsVerticalScrollIndicator={false}
                />
            </SafeAreaView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#000' },
    ambientLight: { position: 'absolute', top: -100, alignSelf: 'center', width: width, height: 300, backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: 150 },

    headerNav: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, height: 60 },
    backBtn: { width: 44, height: 44, justifyContent: 'center' },
    markReadBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#0F0F0F', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 14, borderWidth: 1, borderColor: '#1A1A1A' },
    markReadText: { color: '#666', fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },

    heroSection: { paddingHorizontal: 30, marginTop: 20, marginBottom: 20 },
    labelRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
    heroLabel: { color: '#EAB308', fontSize: 10, fontWeight: '900', letterSpacing: 3 },
    heroTitle: { color: '#FFF', fontSize: 48, fontWeight: '800', letterSpacing: -2 },

    sectionHeader: { paddingHorizontal: 30, paddingTop: 30, paddingBottom: 15 },
    sectionHeaderText: { color: '#333', fontSize: 11, fontWeight: '800', letterSpacing: 1.5, textTransform: 'uppercase' },

    itemWrapper: { paddingHorizontal: 20, marginBottom: 12 },
    notificationCard: { 
        flexDirection: 'row', 
        padding: 18, 
        borderRadius: 28, 
        backgroundColor: '#0A0A0A', 
        borderWidth: 1, 
        borderColor: '#151515',
        alignItems: 'center',
        gap: 16
    },
    readCard: { opacity: 0.5, backgroundColor: 'transparent' },
    
    iconBox: { width: 44, height: 44, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
    
    content: { flex: 1 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
    cardTitle: { color: '#FFF', fontSize: 15, fontWeight: '700' },
    readText: { color: '#888' },
    
    timeRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    pulseDot: { width: 6, height: 6, borderRadius: 3 },
    timeText: { color: '#444', fontSize: 11, fontWeight: '700' },
    
    messageText: { color: '#666', fontSize: 13, lineHeight: 18, fontWeight: '500' },
});
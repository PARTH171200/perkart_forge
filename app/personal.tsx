import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from 'expo-router';
import {
    ArrowLeft,
    Briefcase,
    Building,
    Camera,
    Fingerprint,
    Mail,
    MapPin,
    Phone,
    Save,
    ScanLine,
    User
} from "lucide-react-native";
import React, { useEffect, useState } from 'react';
import {
    Dimensions,
    Image,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import Animated, {
    Easing,
    FadeInDown,
    FadeInUp,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSpring,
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
  </View>
);

// Animated Avatar Scanner
const AvatarScanner = () => {
    const rotation = useSharedValue(0);
    useEffect(() => {
        rotation.value = withRepeat(
            withTiming(360, { duration: 8000, easing: Easing.linear }),
            -1,
            false
        );
    }, []);

    const style = useAnimatedStyle(() => ({
        transform: [{ rotate: `${rotation.value}deg` }]
    }));

    return (
        <Animated.View style={[styles.scannerRing, style]} />
    );
};

// --- 2. COMPONENTS ---

const DataInput = ({ label, value, onChangeText, icon: Icon, placeholder, editable = true, delay = 0 }: any) => {
    const [isFocused, setIsFocused] = useState(false);

    return (
        <Animated.View 
            entering={FadeInUp.delay(delay).springify()} 
            style={styles.inputWrapper}
        >
            <Text style={[styles.label, isFocused && { color: '#eab308' }]}>{label}</Text>
            <View style={[
                styles.inputContainer,
                isFocused && styles.inputFocused,
                !editable && styles.inputDisabled
            ]}>
                <View style={[styles.iconBox, isFocused && { backgroundColor: 'rgba(234, 179, 8, 0.1)' }]}>
                    <Icon size={16} color={isFocused ? "#eab308" : "#71717a"} />
                </View>
                <TextInput
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    placeholderTextColor="#52525b"
                    editable={editable}
                    onFocus={() => { setIsFocused(true); Haptics.selectionAsync(); }}
                    onBlur={() => setIsFocused(false)}
                    style={[styles.textInput, !editable && { color: '#52525b' }]}
                />
                {!editable && <ScanLine size={14} color="#3f3f46" />}
            </View>
        </Animated.View>
    );
};

// --- 3. MAIN SCREEN ---

export default function AccountScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  
  // State
  const [name, setName] = useState('Alex Stratham');
  const [email, setEmail] = useState('alex.stratham@webora.com');
  const [role, setRole] = useState('Senior Architect');
  const [company, setCompany] = useState('Webora Solutions');
  const [location, setLocation] = useState('Gujarat, India');
  const [phone, setPhone] = useState('+91 98765 43210');

  // Animation
  const buttonScale = useSharedValue(1);

  const handleSave = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    buttonScale.value = withSpring(0.95, {}, () => {
        buttonScale.value = withSpring(1);
    });
    setTimeout(() => router.back(), 500);
  };

  const btnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }]
  }));

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <GridBackground />

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[styles.content, { paddingBottom: 120 }]}
        >
            {/* Header */}
            <Animated.View 
                entering={FadeInDown.duration(600)} 
                style={[styles.header, { paddingTop: insets.top + 10 }]}
            >
                <View style={styles.navRow}>
                    <Pressable onPress={() => router.back()} style={styles.backBtn}>
                        <ArrowLeft size={20} color="#FFF" />
                    </Pressable>
                    <View style={styles.idBadge}>
                        <Fingerprint size={12} color="#eab308" />
                        <Text style={styles.idText}>ID: 8821-X</Text>
                    </View>
                </View>
                <Text style={styles.title}>Operator Manifest</Text>
                <Text style={styles.subtitle}>Update your digital identity parameters.</Text>
            </Animated.View>

            {/* Avatar */}
            <View style={styles.avatarSection}>
                <View style={styles.avatarWrapper}>
                    <AvatarScanner />
                    <Image 
                        source={{ uri: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400' }} 
                        style={styles.avatar}
                    />
                    <Pressable style={styles.cameraBtn}>
                        <Camera size={14} color="#000" />
                    </Pressable>
                </View>
            </View>

            {/* Form */}
            <View style={styles.formContainer}>
                
                {/* Section 1 */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>IDENTITY DATA</Text>
                    <View style={styles.sectionLine} />
                </View>

                <DataInput label="Full Name" value={name} onChangeText={setName} icon={User} placeholder="Enter Name" delay={100} />
                <DataInput label="Secure Email" value={email} onChangeText={setEmail} icon={Mail} placeholder="email@webora.com" editable={false} delay={200} />
                <DataInput label="Contact Uplink" value={phone} onChangeText={setPhone} icon={Phone} placeholder="+1 234..." delay={300} />

                {/* Section 2 */}
                <View style={[styles.sectionHeader, { marginTop: 24 }]}>
                    <Text style={styles.sectionTitle}>ASSIGNMENT DATA</Text>
                    <View style={styles.sectionLine} />
                </View>

                <DataInput label="Designation" value={role} onChangeText={setRole} icon={Briefcase} placeholder="Job Title" delay={400} />
                <DataInput label="Affiliation" value={company} onChangeText={setCompany} icon={Building} placeholder="Company" delay={500} />
                <DataInput label="Base Station" value={location} onChangeText={setLocation} icon={MapPin} placeholder="Location" delay={600} />

            </View>
        </ScrollView>

        {/* Footer */}
        <Animated.View 
            entering={FadeInUp.delay(800)}
            style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}
        >
            <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
            <Pressable onPress={handleSave}>
                <Animated.View style={[styles.saveBtn, btnStyle]}>
                    <Save size={18} color="#000" />
                    <Text style={styles.saveText}>COMMIT CHANGES</Text>
                </Animated.View>
            </Pressable>
        </Animated.View>

      </KeyboardAvoidingView>
    </View>
  );
}

// --- STYLES ---

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  content: { },
  
  // Header
  header: { paddingHorizontal: 24, marginBottom: 24 },
  navRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.05)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  idBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(234, 179, 8, 0.1)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(234, 179, 8, 0.2)' },
  idText: { color: '#eab308', fontSize: 10, fontWeight: '700', fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' },
  title: { color: '#FFF', fontSize: 32, fontWeight: '800', marginBottom: 4 },
  subtitle: { color: '#71717a', fontSize: 14 },

  // Avatar
  avatarSection: { alignItems: 'center', marginBottom: 32 },
  avatarWrapper: { width: 120, height: 120, position: 'relative', alignItems: 'center', justifyContent: 'center' },
  avatar: { width: 100, height: 100, borderRadius: 50, borderWidth: 2, borderColor: '#18181b' },
  scannerRing: { position: 'absolute', width: 120, height: 120, borderRadius: 60, borderWidth: 1, borderColor: 'rgba(234, 179, 8, 0.5)', borderStyle: 'dashed' },
  cameraBtn: { position: 'absolute', bottom: 10, right: 10, width: 32, height: 32, borderRadius: 16, backgroundColor: '#eab308', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#000' },

  // Form
  formContainer: { paddingHorizontal: 24 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 12 },
  sectionTitle: { color: '#52525b', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  sectionLine: { flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,0.1)' },

  // Input
  inputWrapper: { marginBottom: 16 },
  label: { color: '#71717a', fontSize: 10, fontWeight: '700', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)', height: 50, paddingHorizontal: 12 },
  inputFocused: { borderColor: '#eab308', backgroundColor: 'rgba(234, 179, 8, 0.02)' },
  inputDisabled: { opacity: 0.6, backgroundColor: 'rgba(0,0,0,0.2)' },
  iconBox: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginRight: 10, backgroundColor: 'rgba(255,255,255,0.05)' },
  textInput: { flex: 1, color: '#FFF', fontSize: 14, fontWeight: '500' },

  // Footer
  footer: { position: 'absolute', bottom: 0, width: '100%', paddingHorizontal: 24, paddingTop: 16 },
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#eab308', height: 56, borderRadius: 16, shadowColor: '#eab308', shadowOpacity: 0.2, shadowRadius: 10 },
  saveText: { color: '#000', fontSize: 14, fontWeight: '800', letterSpacing: 0.5 },
});
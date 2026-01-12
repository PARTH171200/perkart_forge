import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from 'expo-router';
import {
    ArrowLeft,
    Briefcase,
    Building,
    Camera,
    Mail,
    MapPin,
    Phone,
    Save,
    User
} from "lucide-react-native";
import { useState } from 'react';
import {
    Dimensions,
    Image,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View
} from 'react-native';
import Animated, {
    FadeInDown,
    FadeInUp,
    useAnimatedStyle,
    useSharedValue,
    withSpring
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width } = Dimensions.get('window');

// --- Reusable Premium Input ---
const ProfileInput = ({ 
    label, 
    value, 
    onChangeText, 
    icon: Icon, 
    placeholder,
    editable = true 
}: any) => {
    const [isFocused, setIsFocused] = useState(false);

    return (
        <View className="mb-5">
            <Text className={`text-xs font-bold uppercase tracking-widest mb-2 ${isFocused ? 'text-yellow-500' : 'text-zinc-500'}`}>
                {label}
            </Text>
            <View 
                className={`flex-row items-center px-4 py-3.5 rounded-2xl border transition-all ${
                    isFocused 
                    ? 'bg-zinc-900 border-yellow-500/50 shadow-sm shadow-yellow-500/10' 
                    : 'bg-zinc-900/50 border-white/5'
                } ${!editable ? 'opacity-60 bg-black/20' : ''}`}
            >
                <View className={`w-8 h-8 rounded-full items-center justify-center mr-3 ${isFocused ? 'bg-yellow-500/10' : 'bg-zinc-800'}`}>
                    <Icon size={16} color={isFocused ? "#eab308" : "#a1a1aa"} />
                </View>
                <TextInput
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    placeholderTextColor="#52525b"
                    editable={editable}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    className={`flex-1 text-white text-base font-medium ${!editable ? 'text-zinc-500' : ''}`}
                />
            </View>
        </View>
    );
};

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

  // Animation for Save Button
  const buttonScale = useSharedValue(1);

  const handleSave = () => {
    buttonScale.value = withSpring(0.95, {}, () => {
        buttonScale.value = withSpring(1);
    });
    // Add save logic here
    console.log("Saving profile...");
    setTimeout(() => router.back(), 500);
  };

  const animatedButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }]
  }));

  return (
    <View className="flex-1 bg-black">
      {/* Background Ambience */}
      <View className="absolute inset-0 z-0">
        <LinearGradient
          colors={['#000000', '#18181b', '#000000']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="flex-1"
        />
        <View className="absolute top-0 left-0 w-[400] h-[400] bg-blue-900/10 rounded-full blur-[100px]" />
        <View className="absolute bottom-0 right-0 w-[300] h-[300] bg-yellow-600/5 rounded-full blur-[100px]" />
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 120 }}
        >
            {/* --- Header --- */}
            <Animated.View 
                entering={FadeInDown.duration(600)} 
                style={{ paddingTop: insets.top + 10 }} 
                className="px-6 mb-6"
            >
                <View className="flex-row items-center justify-between mb-6">
                    <Pressable 
                        onPress={() => router.back()} 
                        className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 items-center justify-center"
                    >
                        <ArrowLeft size={20} color="white" />
                    </Pressable>
                    <Text className="text-zinc-500 text-xs font-bold uppercase tracking-widest">ID Record</Text>
                    <View className="w-10" /> 
                </View>
                <Text className="text-white text-3xl font-bold">Personal Info</Text>
                <Text className="text-zinc-500 mt-1">Manage your digital identity and contact details.</Text>
            </Animated.View>

            {/* --- Avatar Section --- */}
            <Animated.View entering={FadeInDown.delay(100).springify()} className="items-center mb-10">
                <View className="relative">
                    <View className="w-28 h-28 rounded-full overflow-hidden border-2 border-zinc-800">
                        <Image 
                            source={{ uri: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400&auto=format&fit=crop' }} 
                            className="w-full h-full"
                        />
                    </View>
                    <Pressable className="absolute bottom-0 right-0 bg-yellow-500 w-9 h-9 rounded-full items-center justify-center border-2 border-black shadow-lg">
                        <Camera size={16} color="black" />
                    </Pressable>
                </View>
            </Animated.View>

            {/* --- Form Fields --- */}
            <View className="px-6">
                
                {/* Section: Identity */}
                <Animated.View entering={FadeInUp.delay(200).springify()} className="mb-2">
                    <ProfileInput 
                        label="Full Name"
                        value={name}
                        onChangeText={setName}
                        icon={User}
                        placeholder="Your Name"
                    />
                    <ProfileInput 
                        label="Email Address"
                        value={email}
                        onChangeText={setEmail}
                        icon={Mail}
                        placeholder="email@address.com"
                        editable={false} // Often email is immutable or requires special flow
                    />
                    <ProfileInput 
                        label="Phone Number"
                        value={phone}
                        onChangeText={setPhone}
                        icon={Phone}
                        placeholder="+1 234 567 890"
                    />
                </Animated.View>

                <View className="h-[1px] bg-white/5 my-4 mx-2" />

                {/* Section: Professional */}
                <Animated.View entering={FadeInUp.delay(300).springify()}>
                    <ProfileInput 
                        label="Job Title"
                        value={role}
                        onChangeText={setRole}
                        icon={Briefcase}
                        placeholder="e.g. Engineer"
                    />
                    <ProfileInput 
                        label="Organization"
                        value={company}
                        onChangeText={setCompany}
                        icon={Building}
                        placeholder="Company Name"
                    />
                    <ProfileInput 
                        label="Base Location"
                        value={location}
                        onChangeText={setLocation}
                        icon={MapPin}
                        placeholder="City, Country"
                    />
                </Animated.View>

            </View>
        </ScrollView>

        {/* --- Floating Save Button --- */}
        <Animated.View 
            entering={FadeInUp.delay(500).springify()}
            className="absolute bottom-0 w-full px-6 pt-4 bg-black/80 blur-xl"
            style={{ paddingBottom: insets.bottom + 20 }}
        >
            <Pressable onPress={handleSave}>
                <Animated.View 
                    style={[animatedButtonStyle]}
                    className="w-full bg-yellow-500 h-14 rounded-2xl flex-row items-center justify-center shadow-lg shadow-yellow-500/20"
                >
                    <Save size={20} color="black" className="mr-2" />
                    <Text className="text-black text-lg font-bold">Save Changes</Text>
                </Animated.View>
            </Pressable>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}
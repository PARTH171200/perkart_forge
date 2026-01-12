import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Key,
  Lock,
  Mail
} from "lucide-react-native";
import { useState } from "react";
import {
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import Animated, {
  FadeInDown,
  FadeInUp,
  Layout
} from "react-native-reanimated";

const { width } = Dimensions.get("window");

export default function Signup() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accessCode, setAccessCode] = useState("");
  const [showAccessCode, setShowAccessCode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Focus states for animations
  const [focusedInput, setFocusedInput] = useState<string | null>(null);

  const handleSignup = () => {
    // Add haptic feedback or validation logic here
    console.log({ email, password, accessCode });
    router.replace("/home");
  };

  // Reusable Input Component to keep code clean
  const PremiumInput = ({ 
    icon: Icon, 
    placeholder, 
    value, 
    onChangeText, 
    secureTextEntry = false,
    fieldKey,
    isPasswordToggle = false
  }: any) => {
    const isFocused = focusedInput === fieldKey;
    
    return (
      <Animated.View 
        entering={FadeInDown.delay(fieldKey === 'email' ? 200 : fieldKey === 'password' ? 300 : 400).springify()}
        layout={Layout.springify()}
        className="mb-5"
      >
        <Text className={`text-xs font-medium mb-2 ml-1 ${isFocused ? 'text-yellow-400' : 'text-gray-400'}`}>
          {fieldKey === 'access' ? 'Corporate Access Code' : fieldKey.charAt(0).toUpperCase() + fieldKey.slice(1)}
        </Text>
        
        <View 
          className={`
            flex-row items-center px-4 py-4 rounded-2xl border
            ${isFocused ? 'border-yellow-500/50 bg-yellow-500/5' : 'border-white/10 bg-zinc-900/80'}
          `}
        >
          <Icon size={20} color={isFocused ? "#EAB308" : "#71717a"} />
          
          <TextInput
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            placeholderTextColor="#52525b"
            secureTextEntry={secureTextEntry && !showPassword}
            onFocus={() => setFocusedInput(fieldKey)}
            onBlur={() => setFocusedInput(null)}
            autoCapitalize="none"
            className="flex-1 ml-3 text-white text-base font-medium"
          />

          {isPasswordToggle && (
            <Pressable onPress={() => setShowPassword(!showPassword)}>
              {showPassword ? (
                <EyeOff size={20} color="#71717a" />
              ) : (
                <Eye size={20} color="#71717a" />
              )}
            </Pressable>
          )}
        </View>
      </Animated.View>
    );
  };

  return (
    <View className="flex-1 bg-black">
      {/* Background Gradient Mesh */}
      <View className="absolute inset-0 z-0">
        <LinearGradient
          colors={['#000000', '#1c1917', '#000000']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="flex-1"
        />
        {/* Subtle decorative orb */}
        <View className="absolute top-[-100] right-[-50] w-96 h-96 bg-yellow-600/20 rounded-full blur-3xl" />
        <View className="absolute bottom-[-100] left-[-50] w-96 h-96 bg-blue-900/10 rounded-full blur-3xl" />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1 z-10"
      >
        <View className="flex-1 px-6 justify-center">
          
          {/* Header Section */}
          <Animated.View entering={FadeInDown.delay(100).springify()} className="mb-10">
            <View className="w-12 h-12 bg-yellow-500 rounded-xl mb-6 items-center justify-center shadow-lg shadow-yellow-500/20">
               <View className="w-6 h-6 border-2 border-black rounded-md" />
            </View>
            <Text className="text-white text-4xl font-bold mb-2 tracking-tight">
              Create Account
            </Text>
            <Text className="text-zinc-400 text-base leading-6">
              Join the exclusive network of{"\n"}global innovators.
            </Text>
          </Animated.View>

          {/* Form Section */}
          <View>
            <PremiumInput 
              fieldKey="email"
              icon={Mail}
              placeholder="name@company.com"
              value={email}
              onChangeText={setEmail}
            />

            <PremiumInput 
              fieldKey="password"
              icon={Lock}
              placeholder="••••••••••••"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={true}
              isPasswordToggle={true}
            />

            {/* Conditional Access Code */}
            {showAccessCode ? (
              <PremiumInput 
                fieldKey="access"
                icon={Key}
                placeholder="Enter corporate code"
                value={accessCode}
                onChangeText={setAccessCode}
              />
            ) : (
              <Animated.View entering={FadeInUp} layout={Layout.springify()}>
                <Pressable
                  onPress={() => setShowAccessCode(true)}
                  className="mb-6 flex-row items-center self-start"
                >
                  <View className="w-1 h-1 rounded-full bg-yellow-500 mr-2" />
                  <Text className="text-yellow-500/80 text-sm font-medium">
                    I have a corporate access code
                  </Text>
                </Pressable>
              </Animated.View>
            )}

            {/* Premium Button */}
            <Animated.View 
              entering={FadeInDown.delay(500).springify()}
              className="mt-4"
            >
              <Pressable
                onPress={handleSignup}
                className="overflow-hidden rounded-2xl shadow-lg shadow-yellow-500/20"
              >
                <LinearGradient
                  colors={['#EAB308', '#CA8A04']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  className="py-4 px-6 flex-row items-center justify-center"
                >
                  <Text className="text-black text-lg font-bold mr-2">
                    Get Started
                  </Text>
                  <ArrowRight size={20} color="black" strokeWidth={2.5} />
                </LinearGradient>
              </Pressable>
            </Animated.View>

            {/* Footer */}
            <Animated.View 
              entering={FadeInDown.delay(600)} 
              className="flex-row justify-center mt-8"
            >
              <Text className="text-zinc-500 mr-2">
                Already a member?
              </Text>
              <Pressable onPress={() => router.push("/auth/login")}>
                <Text className="text-yellow-500 font-semibold border-b border-yellow-500/30">
                  Sign In
                </Text>
              </Pressable>
            </Animated.View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
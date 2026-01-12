import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
  ArrowRight,
  Chrome,
  Eye,
  EyeOff,
  Lock,
  Mail, // Using Chrome icon as a proxy for Google
  Smartphone // Using Smartphone icon as a proxy for Apple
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

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [focusedInput, setFocusedInput] = useState<string | null>(null);

  const handleLogin = () => {
    console.log({ email, password });
    router.replace("/home");
  };

  // Reusable Premium Input Component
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
        entering={FadeInDown.delay(fieldKey === 'email' ? 200 : 300).springify()}
        layout={Layout.springify()}
        className="mb-5"
      >
        <Text className={`text-xs font-medium mb-2 ml-1 ${isFocused ? 'text-yellow-400' : 'text-zinc-500'}`}>
          {fieldKey.charAt(0).toUpperCase() + fieldKey.slice(1)}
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
            keyboardType={fieldKey === 'email' ? 'email-address' : 'default'}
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
      {/* Cinematic Background Mesh (Same as Signup for consistency) */}
      <View className="absolute inset-0 z-0">
        <LinearGradient
          colors={['#000000', '#1c1917', '#000000']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="flex-1"
        />
        <View className="absolute top-[-50] left-[-50] w-96 h-96 bg-yellow-600/10 rounded-full blur-3xl" />
        <View className="absolute bottom-[-50] right-[-50] w-96 h-96 bg-indigo-900/20 rounded-full blur-3xl" />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1 z-10"
      >
        <View className="flex-1 px-6 justify-center">
          
          {/* Header */}
          <Animated.View entering={FadeInDown.delay(100).springify()} className="mb-10">
            <Text className="text-white text-4xl font-bold mb-2 tracking-tight">
              Welcome Back
            </Text>
            <Text className="text-zinc-400 text-base leading-6">
              Sign in to continue your journey{"\n"}with Global Innovations.
            </Text>
          </Animated.View>

          {/* Form */}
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

            {/* Forgot Password */}
            <Animated.View 
              entering={FadeInDown.delay(400)}
              className="items-end mb-8"
            >
              <Pressable>
                <Text className="text-zinc-400 text-sm hover:text-white">
                  Forgot Password?
                </Text>
              </Pressable>
            </Animated.View>

            {/* Main Action Button */}
            <Animated.View 
              entering={FadeInDown.delay(500).springify()}
            >
              <Pressable
                onPress={handleLogin}
                className="overflow-hidden rounded-2xl shadow-lg shadow-yellow-500/20 mb-8"
              >
                <LinearGradient
                  colors={['#EAB308', '#CA8A04']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  className="py-4 px-6 flex-row items-center justify-center"
                >
                  <Text className="text-black text-lg font-bold mr-2">
                    Sign In
                  </Text>
                  <ArrowRight size={20} color="black" strokeWidth={2.5} />
                </LinearGradient>
              </Pressable>
            </Animated.View>

            {/* Divider */}
            <Animated.View 
              entering={FadeInUp.delay(600)}
              className="flex-row items-center mb-8"
            >
              <View className="flex-1 h-[1px] bg-zinc-800" />
              <Text className="mx-4 text-zinc-500 text-xs uppercase tracking-widest">
                Or continue with
              </Text>
              <View className="flex-1 h-[1px] bg-zinc-800" />
            </Animated.View>

            {/* Social Buttons - Side by Side Glass Cards */}
            <Animated.View 
              entering={FadeInUp.delay(700).springify()}
              className="flex-row space-x-4 mb-8"
            >
              <Pressable className="flex-1 bg-zinc-900/50 border border-zinc-800 py-4 rounded-xl flex-row items-center justify-center space-x-2 active:bg-zinc-800">
                <Chrome size={20} color="white" />
                <Text className="text-white font-medium">Google</Text>
              </Pressable>
              
              <Pressable className="flex-1 bg-zinc-900/50 border border-zinc-800 py-4 rounded-xl flex-row items-center justify-center space-x-2 active:bg-zinc-800">
                <Smartphone size={20} color="white" />
                <Text className="text-white font-medium">Apple</Text>
              </Pressable>
            </Animated.View>

            {/* Footer */}
            <Animated.View 
              entering={FadeInUp.delay(800)} 
              className="flex-row justify-center"
            >
              <Text className="text-zinc-500 mr-2">
                Don’t have an account?
              </Text>
              <Pressable onPress={() => router.push("/auth/signup")}>
                <Text className="text-yellow-500 font-semibold border-b border-yellow-500/30">
                  Sign Up
                </Text>
              </Pressable>
            </Animated.View>
            
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
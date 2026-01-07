import { useRouter } from "expo-router";
import { useState } from "react";
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    Text,
    TextInput,
    View,
} from "react-native";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = () => {
    console.log({ email, password });
    router.replace("/home");
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-black"
    >
      <View className="flex-1 px-6 justify-center">
        {/* Header */}
        <Text className="text-white text-3xl font-bold mb-2">
          Welcome Back
        </Text>
        <Text className="text-gray-400 mb-10">
          Sign in to continue your journey
        </Text>

        {/* Email */}
        <View className="mb-4">
          <Text className="text-gray-400 mb-2">Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="your@email.com"
            placeholderTextColor="#6b7280"
            keyboardType="email-address"
            autoCapitalize="none"
            className="bg-zinc-900 text-white px-4 py-4 rounded-xl"
          />
        </View>

        {/* Password */}
        <View className="mb-6">
          <Text className="text-gray-400 mb-2">Password</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            placeholderTextColor="#6b7280"
            secureTextEntry
            className="bg-zinc-900 text-white px-4 py-4 rounded-xl"
          />
        </View>

        {/* Forgot */}
        <Pressable className="mb-6 self-end">
          <Text className="text-yellow-500 text-sm">Forgot Password?</Text>
        </Pressable>

        {/* Login Button */}
        <Pressable
          onPress={handleLogin}
          className="bg-yellow-500 py-4 rounded-full mb-6"
        >
          <Text className="text-black text-lg font-semibold text-center">
            Sign In
          </Text>
        </Pressable>

        {/* Divider */}
        <View className="flex-row items-center mb-6">
          <View className="flex-1 h-px bg-gray-800" />
          <Text className="mx-4 text-gray-500 text-sm">or continue with</Text>
          <View className="flex-1 h-px bg-gray-800" />
        </View>

        {/* Social */}
        <View className="space-y-3">
          <Pressable className="border border-gray-800 py-4 rounded-xl">
            <Text className="text-white text-center">Continue with Google</Text>
          </Pressable>
          <Pressable className="border border-gray-800 py-4 rounded-xl">
            <Text className="text-white text-center">Continue with Apple</Text>
          </Pressable>
        </View>

        {/* Signup link */}
        <View className="flex-row justify-center mt-8">
          <Text className="text-gray-400 mr-1">Don’t have an account?</Text>
          <Pressable onPress={() => router.push("/auth/signup")}>
            <Text className="text-yellow-500 font-semibold">Sign Up</Text>
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

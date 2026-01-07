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

export default function Signup() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accessCode, setAccessCode] = useState("");
  const [showAccessCode, setShowAccessCode] = useState(false);

  const handleSignup = () => {
    console.log({ email, password, accessCode });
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
          Create Account
        </Text>
        <Text className="text-gray-400 mb-10">
          Start discovering global innovations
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
        <View className="mb-4">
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

        {/* Access Code */}
        {showAccessCode ? (
          <View className="mb-4">
            <Text className="text-gray-400 mb-2">
              Corporate Access Code (optional)
            </Text>
            <TextInput
              value={accessCode}
              onChangeText={setAccessCode}
              placeholder="Enter code"
              placeholderTextColor="#6b7280"
              className="bg-zinc-900 text-white px-4 py-4 rounded-xl"
            />
          </View>
        ) : (
          <Pressable
            onPress={() => setShowAccessCode(true)}
            className="mb-6"
          >
            <Text className="text-yellow-500 text-sm">
              Have a corporate access code?
            </Text>
          </Pressable>
        )}

        {/* Signup Button */}
        <Pressable
          onPress={handleSignup}
          className="bg-yellow-500 py-4 rounded-full mb-6"
        >
          <Text className="text-black text-lg font-semibold text-center">
            Sign Up
          </Text>
        </Pressable>

        {/* Login link */}
        <View className="flex-row justify-center">
          <Text className="text-gray-400 mr-1">
            Already have an account?
          </Text>
          <Pressable onPress={() => router.push("/auth/login")}>
            <Text className="text-yellow-500 font-semibold">Sign In</Text>
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

import { View, Text, TextInput, Pressable, Alert } from "react-native";
import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) Alert.alert("Error", error.message);
    setLoading(false);
  }

  return (
    <View className="flex-1 bg-parchment-50 items-center justify-center px-6">
      <Text className="text-3xl font-serif font-bold text-gray-900 mb-2">Welcome back</Text>
      <Text className="text-gray-500 mb-8">Sign in to your commonplace book</Text>

      <View className="w-full space-y-4">
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="Email"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          className="w-full bg-white border border-gray-300 rounded-xl px-4 py-3 text-base"
          placeholderTextColor="#9ca3af"
        />
        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="Password"
          secureTextEntry
          autoComplete="password"
          className="w-full bg-white border border-gray-300 rounded-xl px-4 py-3 text-base mt-3"
          placeholderTextColor="#9ca3af"
        />
        <Pressable
          onPress={handleLogin}
          disabled={loading}
          className="bg-brand-600 rounded-xl py-3.5 items-center mt-4 active:opacity-80"
        >
          <Text className="text-white font-semibold text-base">
            {loading ? "Signing in…" : "Sign in"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

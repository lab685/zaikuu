// import { GoogleAuth } from "@/components/Auth";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { AnimatedIcons } from "@/components/ui/AnimatedIcon";
import { Colors } from "@/constants/Colors";
import { useAuth } from "@/contexts/AuthContext";
import { useColorScheme } from "@/hooks/useColorScheme";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import * as Animatable from "react-native-animatable";

export default function LoginScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    setIsLoading(true);
    const success = await login(email, password);
    setIsLoading(false);

    if (success) {
      Alert.alert("Success", "Login successful!", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } else {
      Alert.alert(
        "Error",
        "Invalid email or password. Try:\nEmail: john@example.com\nPassword: password123"
      );
    }
  };

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <LinearGradient
          colors={["#FF6B35", "#FF8A65", "#FFB74D"]}
          className="flex-1"
        >
          <ThemedView className="flex-1 bg-transparent">
            {/* Header */}
            <Animatable.View
              animation="slideInDown"
              className="pt-16 pb-8 px-6 items-center"
            >
              <TouchableOpacity
                onPress={() => router.back()}
                className="absolute left-6 top-16 bg-white/20 p-3 rounded-full"
              >
                <AnimatedIcons.FadeIn
                  name="chevron.right"
                  size={24}
                  color="white"
                />
              </TouchableOpacity>

              <View className="bg-white/20 p-6 rounded-full mb-6">
                <AnimatedIcons.Bounce
                  name="house.fill"
                  size={48}
                  color="white"
                />
              </View>

              <ThemedText type="title" className="text-white text-center mb-2">
                Welcome Back!
              </ThemedText>
              <ThemedText className="text-white/90 text-center">
                Sign in to continue to Zaikuu
              </ThemedText>
            </Animatable.View>

            {/* Login Form */}
            <Animatable.View
              animation="slideInUp"
              delay={300}
              className="flex-1 bg-white dark:bg-gray-900 rounded-t-3xl px-6 pt-8"
            >
              <ThemedText type="subtitle" className="mb-6 text-center">
                Sign In
              </ThemedText>

              {/* Email Input */}
              <Animatable.View
                animation="fadeInUp"
                delay={500}
                className="mb-4"
              >
                <ThemedText className="mb-2 font-medium">Email</ThemedText>
                <View
                  className="bg-gray-100 dark:bg-gray-800 rounded-2xl px-4 py-4 flex-row items-center"
                  style={{ gap: 12 }}
                >
                  <AnimatedIcons.FadeIn
                    name="house.fill"
                    size={20}
                    color={colors.icon}
                  />
                  <TextInput
                    value={email}
                    onChangeText={setEmail}
                    placeholder="Enter your email"
                    placeholderTextColor={colors.icon}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    className="flex-1 text-base"
                    style={{ color: colors.text }}
                  />
                </View>
              </Animatable.View>

              {/* Password Input */}
              <Animatable.View
                animation="fadeInUp"
                delay={600}
                className="mb-6"
              >
                <ThemedText className="mb-2 font-medium">Password</ThemedText>
                <View
                  className="bg-gray-100 dark:bg-gray-800 rounded-2xl px-4 py-4 flex-row items-center"
                  style={{ gap: 12 }}
                >
                  <AnimatedIcons.FadeIn
                    name="chevron.right"
                    size={20}
                    color={colors.icon}
                  />
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Enter your password"
                    placeholderTextColor={colors.icon}
                    secureTextEntry
                    className="flex-1 text-base"
                    style={{ color: colors.text }}
                  />
                </View>
              </Animatable.View>

              {/* Login Button */}
              <Animatable.View animation="fadeInUp" delay={700}>
                <TouchableOpacity
                  onPress={handleLogin}
                  disabled={isLoading}
                  className="bg-primary-500 py-4 rounded-2xl mb-4"
                  activeOpacity={0.8}
                >
                  <ThemedText className="text-white font-semibold text-center text-lg">
                    {isLoading ? "Signing In..." : "Sign In"}
                  </ThemedText>
                </TouchableOpacity>
              </Animatable.View>

              {/* <GoogleAuth /> */}

              {/* Forgot Password */}
              <Animatable.View
                animation="fadeInUp"
                delay={800}
                className="items-center mb-6"
              >
                <TouchableOpacity>
                  <ThemedText style={{ color: colors.primary }}>
                    Forgot Password?
                  </ThemedText>
                </TouchableOpacity>
              </Animatable.View>

              {/* Register Link */}
              <Animatable.View
                animation="fadeInUp"
                delay={900}
                className="flex-row justify-center"
              >
                <ThemedText className="opacity-70">
                  Don't have an account?{" "}
                </ThemedText>
                <TouchableOpacity onPress={() => router.push("/auth/register")}>
                  <ThemedText
                    style={{ color: colors.primary }}
                    className="font-semibold"
                  >
                    Sign Up
                  </ThemedText>
                </TouchableOpacity>
              </Animatable.View>
            </Animatable.View>
          </ThemedView>
        </LinearGradient>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

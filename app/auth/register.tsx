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
  ScrollView,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import * as Animatable from "react-native-animatable";

export default function RegisterScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { register } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async () => {
    if (
      !formData.name ||
      !formData.email ||
      !formData.phone ||
      !formData.password
    ) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }

    setIsLoading(true);
    const success = await register(
      formData.name,
      formData.email,
      formData.phone,
      formData.password,
    );
    setIsLoading(false);

    if (success) {
      Alert.alert("Success", "Account created successfully!", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } else {
      Alert.alert(
        "Error",
        "Email already exists. Please use a different email.",
      );
    }
  };

  const updateFormData = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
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
              className="pt-16 pb-6 px-6 items-center"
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

              <View className="bg-white/20 p-6 rounded-full mb-4">
                <AnimatedIcons.Bounce
                  name="house.fill"
                  size={48}
                  color="white"
                />
              </View>

              <ThemedText type="title" className="text-white text-center mb-2">
                Join Zaikuu
              </ThemedText>
              <ThemedText className="text-white/90 text-center">
                Create your account to get started
              </ThemedText>
            </Animatable.View>

            {/* Registration Form */}
            <Animatable.View
              animation="slideInUp"
              delay={300}
              className="flex-1 bg-white dark:bg-gray-900 rounded-t-3xl px-6 pt-6"
            >
              <ScrollView showsVerticalScrollIndicator={false}>
                <ThemedText type="subtitle" className="mb-6 text-center">
                  Create Account
                </ThemedText>

                {/* Name Input */}
                <Animatable.View
                  animation="fadeInUp"
                  delay={400}
                  className="mb-4"
                >
                  <ThemedText className="mb-2 font-medium">
                    Full Name
                  </ThemedText>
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
                      value={formData.name}
                      onChangeText={(value) => updateFormData("name", value)}
                      placeholder="Enter your full name"
                      placeholderTextColor={colors.icon}
                      className="flex-1 text-base"
                      style={{ color: colors.text }}
                    />
                  </View>
                </Animatable.View>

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
                      name="paperplane.fill"
                      size={20}
                      color={colors.icon}
                    />
                    <TextInput
                      value={formData.email}
                      onChangeText={(value) => updateFormData("email", value)}
                      placeholder="Enter your email"
                      placeholderTextColor={colors.icon}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      className="flex-1 text-base"
                      style={{ color: colors.text }}
                    />
                  </View>
                </Animatable.View>

                {/* Phone Input */}
                <Animatable.View
                  animation="fadeInUp"
                  delay={600}
                  className="mb-4"
                >
                  <ThemedText className="mb-2 font-medium">
                    Phone Number
                  </ThemedText>
                  <View
                    className="bg-gray-100 dark:bg-gray-800 rounded-2xl px-4 py-4 flex-row items-center"
                    style={{ gap: 12 }}
                  >
                    <AnimatedIcons.FadeIn
                      name="chevron.left.forwardslash.chevron.right"
                      size={20}
                      color={colors.icon}
                    />
                    <TextInput
                      value={formData.phone}
                      onChangeText={(value) => updateFormData("phone", value)}
                      placeholder="Enter your phone number"
                      placeholderTextColor={colors.icon}
                      keyboardType="phone-pad"
                      className="flex-1 text-base"
                      style={{ color: colors.text }}
                    />
                  </View>
                </Animatable.View>

                {/* Password Input */}
                <Animatable.View
                  animation="fadeInUp"
                  delay={700}
                  className="mb-4"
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
                      value={formData.password}
                      onChangeText={(value) =>
                        updateFormData("password", value)
                      }
                      placeholder="Create a password"
                      placeholderTextColor={colors.icon}
                      secureTextEntry
                      className="flex-1 text-base"
                      style={{ color: colors.text }}
                    />
                  </View>
                </Animatable.View>

                {/* Confirm Password Input */}
                <Animatable.View
                  animation="fadeInUp"
                  delay={800}
                  className="mb-6"
                >
                  <ThemedText className="mb-2 font-medium">
                    Confirm Password
                  </ThemedText>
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
                      value={formData.confirmPassword}
                      onChangeText={(value) =>
                        updateFormData("confirmPassword", value)
                      }
                      placeholder="Confirm your password"
                      placeholderTextColor={colors.icon}
                      secureTextEntry
                      className="flex-1 text-base"
                      style={{ color: colors.text }}
                    />
                  </View>
                </Animatable.View>

                {/* Register Button */}
                <Animatable.View animation="fadeInUp" delay={900}>
                  <TouchableOpacity
                    onPress={handleRegister}
                    disabled={isLoading}
                    className="bg-primary-500 py-4 rounded-2xl mb-4"
                    activeOpacity={0.8}
                  >
                    <ThemedText className="text-white font-semibold text-center text-lg">
                      {isLoading ? "Creating Account..." : "Create Account"}
                    </ThemedText>
                  </TouchableOpacity>
                </Animatable.View>

                {/* Login Link */}
                <Animatable.View
                  animation="fadeInUp"
                  delay={1000}
                  className="flex-row justify-center pb-6"
                >
                  <ThemedText className="opacity-70">
                    Already have an account?{" "}
                  </ThemedText>
                  <TouchableOpacity onPress={() => router.push("/auth/login")}>
                    <ThemedText
                      style={{ color: colors.primary }}
                      className="font-semibold"
                    >
                      Sign In
                    </ThemedText>
                  </TouchableOpacity>
                </Animatable.View>
              </ScrollView>
            </Animatable.View>
          </ThemedView>
        </LinearGradient>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

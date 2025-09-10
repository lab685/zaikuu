// app/auth/forgot-password.tsx

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Ionicons } from "@expo/vector-icons";
import { zodResolver } from "@hookform/resolvers/zod";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import * as Animatable from "react-native-animatable";
import { SafeAreaView } from "react-native-safe-area-context";
import { z } from "zod";

const forgotPasswordSchema = z.object({
  email: z.string().email("Enter a valid email"),
});

type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const [isLoading, setIsLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data: ForgotPasswordFormValues) => {
    router.push("/auth/verifycode");
    setIsLoading(true);
    // Simulate API call
    // setTimeout(() => {
    //   setIsLoading(false);
    //   Alert.alert(
    //     "Password Reset",
    //     `If an account exists for ${data.email}, a reset link has been sent.`
    //   );
    //   router.push("/auth/verifycode");
    // }, 1500);
  };

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        {/* Gradient background */}
        <LinearGradient
          colors={
            colorScheme === "dark"
              ? [colors.background, "#2C2C2C", colors.card]
              : [colors.primary, colors.secondary, colors.accent]
          }
          className="flex-1"
        >
          <ThemedView className="flex-1 bg-transparent">
            {/* Header */}
            <Animatable.View
              animation="fadeInDown"
              className="pt-16 pb-8 px-6 items-center"
            >
              <TouchableOpacity
                onPress={() => router.back()}
                className="absolute left-6 top-8 bg-black/20 dark:bg-white/20 p-3 rounded-full"
              >
                <Ionicons
                  name="chevron-back"
                  size={24}
                  color={colors.onSurface}
                />
              </TouchableOpacity>

              <View
                className="p-6 rounded-full mb-6"
                style={{ backgroundColor: colors.primary + "40" }}
              >
                <Ionicons
                  name="key-outline"
                  size={48}
                  color={colors.onSurface}
                />
              </View>

              <ThemedText
                type="title"
                className="text-center mb-2"
                style={{ color: colors.onSurface }}
              >
                Forgot Password
              </ThemedText>
              <ThemedText
                className="text-center"
                style={{ color: colors.onSurface + "CC" }}
              >
                Enter your email to reset your password
              </ThemedText>
            </Animatable.View>

            {/* Form */}
            <Animatable.View
              animation="slideInUp"
              delay={300}
              className="flex-1 rounded-t-3xl px-6 pt-8"
              style={{ backgroundColor: colors.surface }}
            >
              {/* Email Input */}
              <Animatable.View
                animation="fadeInUp"
                delay={400}
                className="mb-6"
              >
                <ThemedText
                  className="mb-2 font-medium"
                  style={{ color: colors.onSurface }}
                >
                  Email
                </ThemedText>
                <View
                  className="rounded-2xl px-4 py-4 flex-row items-center"
                  style={{ backgroundColor: colors.card, gap: 12 }}
                >
                  <Ionicons name="mail" size={20} color={colors.icon} />
                  <Controller
                    control={control}
                    name="email"
                    render={({ field: { onChange, value } }) => (
                      <TextInput
                        value={value}
                        onChangeText={onChange}
                        placeholder="Enter your email"
                        placeholderTextColor={colors.icon}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        className="flex-1 text-base"
                        style={{ color: colors.text }}
                      />
                    )}
                  />
                </View>
                {errors.email && (
                  <ThemedText className="text-red-500 mt-1 text-sm">
                    {errors.email.message}
                  </ThemedText>
                )}
              </Animatable.View>

              {/* Submit Button */}
              <Animatable.View animation="fadeInUp" delay={500}>
                <TouchableOpacity
                  onPress={handleSubmit(onSubmit)}
                  disabled={isLoading}
                  className="py-4 rounded-2xl mb-4"
                  style={{
                    backgroundColor: colors.primary,
                    opacity: isLoading ? 0.8 : 1,
                  }}
                  activeOpacity={0.9}
                >
                  {isLoading ? (
                    <ActivityIndicator color="white" />
                  ) : (
                    <ThemedText className="text-white font-semibold text-center text-lg">
                      Send Code
                    </ThemedText>
                  )}
                </TouchableOpacity>
              </Animatable.View>
            </Animatable.View>
          </ThemedView>
        </LinearGradient>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

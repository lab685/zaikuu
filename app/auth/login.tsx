// import { GoogleAuth } from "@/components/Auth";
import { TestCredentials } from "@/components/TestCredentials";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { VendorLoginVerification } from "@/components/VendorLoginVerification";
import { Colors } from "@/constants/Colors";
import { useGoogleAuth, useLogin } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import { showErrorToast, showSuccessToast } from "@/utils/toastUtils";
import { FontAwesome5, Ionicons } from "@expo/vector-icons";
import { zodResolver } from "@hookform/resolvers/zod";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const [showPassword, setShowPassword] = useState(false);
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { mutateAsync: signIn, isPending: isLoading } = useLogin();
  const { mutateAsync: googleSignIn } = useGoogleAuth();

  // React Hook Form
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormValues) => {
    const success = await signIn({
      email: data.email,
      password: data.password,
    });

    if (success) {
      showSuccessToast("Success", "Login successful!");
      router.navigate('/(tabs)');
    } else {
      showErrorToast(
        "Login Failed",
        "Invalid email or password. Try:\n\nStudent: john@example.com / password123\nVendor: vendor@example.com / vendor123"
      );
    }
  };

  const handleGoogleSignIn = async () => {
    // try {
    // const result = await googleSignIn({});
    //   if (result.success && result.user) {
    //     // Check if user exists in our system
    //     const { data: existingUser } = await supabase
    //       .from("users")
    //       .select("*")
    //       .eq("email", result.user.email)
    //       .single();
    //     if (existingUser) {
    //       // User exists, complete sign-in
    //       showSuccessToast("Success", "Welcome back!");
    //       router.replace("/(tabs)");
    //     } else {
    //       // New user, redirect to role selection
    //       router.push({
    //         pathname: "/auth/role-selection",
    //         params: { googleUser: JSON.stringify(result.user) },
    //       });
    //     }
    //   } else {
    //     showErrorToast(
    //       "Sign-in Failed",
    //       result.error || "Google sign-in failed"
    //     );
    //   }
    // } catch (error) {
    //   console.error("Google sign-in error:", error);
    //   showErrorToast(
    //     "Error",
    //     "An unexpected error occurred. Please try again."
    //   );
    // }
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
            <View className="pt-16 pb-8 px-6 items-center">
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
                <Ionicons name="home" size={48} color={colors.onSurface} />
              </View>

              <ThemedText
                type="title"
                className="text-center mb-2"
                style={{ color: colors.onSurface }}
              >
                Welcome Back!
              </ThemedText>
              <ThemedText
                className="text-center"
                style={{ color: colors.onSurface + "CC" }}
              >
                Sign in to continue to Zaikuu
              </ThemedText>
            </View>

            {/* Login Form */}
            <View
              className="flex-1 rounded-t-3xl"
              style={{ backgroundColor: colors.surface }}
            >
              <ScrollView
                contentContainerStyle={{
                  paddingHorizontal: 24,
                  paddingTop: 32,
                  paddingBottom: 40,
                }}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                <ThemedText
                  type="subtitle"
                  className="mb-6 text-center"
                  style={{ color: colors.onSurface }}
                >
                  Sign In
                </ThemedText>

                {/* Test Credentials */}
                <TestCredentials />

                {/* Vendor Login Verification */}
                <VendorLoginVerification />

                {/* Email Input */}
                <View className="mb-4">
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
                </View>

                {/* Password Input */}
                <View className="mb-6">
                  <ThemedText
                    className="mb-2 font-medium"
                    style={{ color: colors.onSurface }}
                  >
                    Password
                  </ThemedText>
                  <View
                    className="rounded-2xl px-4 py-4 flex-row items-center"
                    style={{ backgroundColor: colors.card, gap: 12 }}
                  >
                    <FontAwesome5 name="lock" size={20} color={colors.icon} />
                    <Controller
                      control={control}
                      name="password"
                      render={({ field: { onChange, value } }) => (
                        <View className="flex-1 flex-row items-center">
                          <TextInput
                            value={value}
                            onChangeText={onChange}
                            placeholder="Enter your password"
                            placeholderTextColor={colors.icon}
                            secureTextEntry={!showPassword}
                            className="flex-1 text-base"
                            style={{ color: colors.text }}
                          />
                          <TouchableOpacity
                            onPress={() => setShowPassword(!showPassword)}
                          >
                            <Ionicons
                              name={showPassword ? "eye-off" : "eye"}
                              size={22}
                              color={colors.icon}
                            />
                          </TouchableOpacity>
                        </View>
                      )}
                    />
                  </View>
                  {errors.password && (
                    <ThemedText className="text-red-500 mt-1 text-sm">
                      {errors.password.message}
                    </ThemedText>
                  )}
                </View>

                {/* Login Button */}
                <View>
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
                        Sign In
                      </ThemedText>
                    )}
                  </TouchableOpacity>
                </View>

                {/* Divider */}
                <View className="flex-row items-center mb-4">
                  <View
                    className="flex-1 h-px"
                    style={{ backgroundColor: colors.border }}
                  />
                  <ThemedText
                    className="mx-4 text-sm"
                    style={{ color: colors.onSurface + "AA" }}
                  >
                    OR
                  </ThemedText>
                  <View
                    className="flex-1 h-px"
                    style={{ backgroundColor: colors.border }}
                  />
                </View>

                {/* Google Sign-In Button */}
                <View>
                  <TouchableOpacity
                    onPress={handleGoogleSignIn}
                    disabled={isLoading}
                    className="py-4 rounded-2xl mb-4 flex-row items-center justify-center"
                    style={{
                      backgroundColor: colors.card,
                      borderWidth: 1,
                      borderColor: colors.border,
                      opacity: isLoading ? 0.8 : 1,
                    }}
                    activeOpacity={0.9}
                  >
                    <FontAwesome5 name="google" size={20} color="#4285F4" />
                    <ThemedText
                      className="ml-3 font-semibold text-lg"
                      style={{ color: colors.onSurface }}
                    >
                      Continue with Google
                    </ThemedText>
                  </TouchableOpacity>
                </View>

                {/* Forgot Password */}
                <View className="items-center mb-6">
                  <TouchableOpacity
                    onPress={() => router.push("/auth/forgetpassword")}
                  >
                    <ThemedText style={{ color: colors.primary }}>
                      Forgot Password?
                    </ThemedText>
                  </TouchableOpacity>
                </View>

                {/* Register Link */}
                <View className="flex-row justify-center">
                  <ThemedText
                    className="opacity-70"
                    style={{ color: colors.onSurface + "AA" }}
                  >
                    Don&apos;t have an account?{" "}
                  </ThemedText>
                  <TouchableOpacity
                    onPress={() => router.push("/auth/register")}
                  >
                    <ThemedText
                      style={{ color: colors.primary }}
                      className="font-semibold"
                    >
                      Sign Up
                    </ThemedText>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </ThemedView>
        </LinearGradient>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

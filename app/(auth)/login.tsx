import { ThemedText } from "@/components/theme/ThemedText";
import { ThemedView } from "@/components/theme/ThemedView";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  View,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  useColorScheme,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FontAwesome5, Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Controller, useForm } from "react-hook-form";
import { Colors } from "@/constants/Colors";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLogin } from "@/hooks/useAuth";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const Login = () => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { mutateAsync: login, isPending: isLoginPending } = useLogin();
  const [showPassword, setShowPassword] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormValues) => {
    await login({
      email: data.email,
      password: data.password,
    });
  };

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <LinearGradient
          colors={
            colorScheme === "dark"
              ? [colors.background, "#2C2C2C", colors.card]
              : [colors.primary, colors.secondary, colors.accent]
          }
          className="flex-1"
        >
          <ThemedView className="flex-1 bg-transparent">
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

                <View>
                  <TouchableOpacity
                    onPress={handleSubmit(onSubmit)}
                    disabled={isLoginPending}
                    className="py-4 rounded-2xl mb-4"
                    style={{
                      backgroundColor: colors.primary,
                      opacity: isLoginPending ? 0.8 : 1,
                    }}
                    activeOpacity={0.9}
                  >
                    {isLoginPending ? (
                      <ActivityIndicator color="white" />
                    ) : (
                      <ThemedText className="text-white font-semibold text-center text-lg">
                        Sign In
                      </ThemedText>
                    )}
                  </TouchableOpacity>
                </View>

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

                <View className="items-center mb-6">
                  <TouchableOpacity onPress={() => router.push("/register")}>
                    <ThemedText style={{ color: colors.primary }}>
                      Forgot Password?
                    </ThemedText>
                  </TouchableOpacity>
                </View>

                <View className="flex-row justify-center">
                  <ThemedText
                    className="opacity-70"
                    style={{ color: colors.onSurface + "AA" }}
                  >
                    Don&apos;t have an account?{" "}
                  </ThemedText>
                  <TouchableOpacity onPress={() => router.push("/register")}>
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
};

export default Login;

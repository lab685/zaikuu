import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import {
  useCreateProfile,
  useLogin,
  useRegister,
  useUpdateProfile,
} from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import { UserType } from "@/models";
import { supabase } from "@/utils/supabase";
import { showErrorToast, showSuccessToast } from "@/utils/toastUtils";
import {
  Entypo,
  FontAwesome5,
  Ionicons,
  MaterialIcons,
} from "@expo/vector-icons";
import { zodResolver } from "@hookform/resolvers/zod";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Linking,
  Platform,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { SafeAreaView } from "react-native-safe-area-context";
import { z } from "zod";

// --- Zod Validation Schema ---
const registerSchema = z
  .object({
    name: z.string().min(1, "Full name is required"),
    email: z.string().email("Invalid email"),
    phone: z.string().min(10, "Invalid phone number"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { mutateAsync: registerUser } = useRegister();
  const { mutateAsync: signIn, isPending: isLoading } = useLogin();
  const { mutateAsync: updateProfile } = useUpdateProfile();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const inputRefs = useRef<{ [key: string]: TextInput | null }>({});

  const onSubmit = async (data: RegisterFormData) => {
    if (!acceptedTerms) {
      showErrorToast(
        "Terms Required",
        "You must accept Terms and Conditions and Privacy Policy."
      );
      return;
    }

    console.log("registering with data: ", data);

    const authResponse = await registerUser({
      first_name: data.name.split(" ")[0],
      last_name: data.name.split(" ")[1] ?? "",
      email: data.email,
      phone_no: data.phone,
      user_type: UserType.STUDENT,
      password: data.password,
    });
    if (authResponse.session) {
      showSuccessToast("Success", "Account created successfully!");
      console.log("authResponse is: ", authResponse);
      await updateProfile({
        userId: authResponse.user.id,
        data: {
          first_name: data.name.split(" ")[0],
          last_name: data.name.split(" ")[1] ?? "",
          email: data.email,
          phone_no: data.phone,
        },
      });
      router.push({
        pathname: "/auth/role-selection",
        params: {
          googleUser: JSON.stringify({
            given_name: "Deepanshu",
            name: "Depanshu",
          }),
        },
      });
    } else {
      showErrorToast(
        "Registration Failed",
        "Email already exists. Please use a different email."
      );
    }
  };

  const handleGoogleSignIn = async () => {
    if (!acceptedTerms) {
      showErrorToast(
        "Terms Required",
        "You must accept Terms and Conditions and Privacy Policy."
      );
      return;
    }

    // try {
    //   const result = await signInWithGoogle();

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

  const RenderInput = ({
    controlName,
    placeholder,
    icon,
    keyboardType = "default",
    secureTextEntry = false,
    isPasswordField = false,
    toggleVisibility,
    visible,
  }: {
    controlName: keyof RegisterFormData;
    placeholder: string;
    icon: React.ReactNode;
    keyboardType?: any;
    secureTextEntry?: boolean;
    isPasswordField?: boolean;
    toggleVisibility?: () => void;
    visible?: boolean;
  }) => (
    <Controller
      control={control}
      name={controlName}
      render={({ field: { value, onChange } }) => (
        <View className="mb-4">
          <ThemedText
            className="mb-2 font-medium"
            style={{ color: colors.text }}
          >
            {placeholder}
          </ThemedText>
          <View
            className="rounded-2xl px-4 py-4 flex-row items-center"
            style={{
              gap: 12,
              backgroundColor:
                colorScheme === "dark" ? colors.card : colors.surface,
            }}
          >
            {icon}
            <TextInput
              ref={(ref) => {
                inputRefs.current[controlName] = ref;
              }}
              value={value}
              onChangeText={onChange}
              placeholder={placeholder}
              placeholderTextColor={colors.icon}
              className="flex-1 text-base"
              keyboardType={keyboardType}
              secureTextEntry={secureTextEntry && !visible}
              style={{ color: colors.text }}
            />
            {isPasswordField && (
              <TouchableOpacity onPress={toggleVisibility}>
                <Ionicons
                  name={visible ? "eye-off" : "eye"}
                  size={20}
                  color={colors.icon}
                />
              </TouchableOpacity>
            )}
          </View>
          {errors[controlName] && (
            <ThemedText className="mt-1" style={{ color: colors.error }}>
              {errors[controlName]?.message}
            </ThemedText>
          )}
        </View>
      )}
    />
  );

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <LinearGradient
        colors={
          colorScheme === "dark"
            ? [colors.primary, colors.secondary, colors.accent]
            : ["#FF6B35", "#FF8A65", "#FFB74D"]
        }
        className="flex-1"
      >
        <ThemedView className="flex-1 bg-transparent">
          {/* Header */}
          <View className="pt-16 pb-6 px-6 items-center">
            <TouchableOpacity
              onPress={() => router.back()}
              className="absolute left-6 top-8 p-3 rounded-full"
              style={{
                backgroundColor:
                  colorScheme === "dark"
                    ? "rgba(255,255,255,0.1)"
                    : "rgba(255,255,255,0.2)",
              }}
            >
              <Ionicons name="chevron-back" size={24} color={colors.icon} />
            </TouchableOpacity>

            <View
              className="p-6 rounded-full mb-4"
              style={{
                backgroundColor:
                  colorScheme === "dark"
                    ? "rgba(255,255,255,0.1)"
                    : "rgba(255,255,255,0.2)",
              }}
            >
              <Entypo name="home" size={48} color={colors.icon} />
            </View>

            <ThemedText
              type="title"
              className="text-center mb-2"
              style={{ color: colors.text }}
            >
              Join Zaikuu
            </ThemedText>
            <ThemedText
              className="text-center"
              style={{ color: colors.onSurface + "CC" }}
            >
              Create your account to get started
            </ThemedText>
          </View>

          {/* Registration Form */}
          <View
            className="flex-1 rounded-t-3xl px-6 pt-6"
            style={{
              backgroundColor:
                colorScheme === "dark" ? colors.card : colors.surface,
            }}
          >
            <KeyboardAwareScrollView
              showsVerticalScrollIndicator={false}
              bounces={false}
              keyboardShouldPersistTaps="handled"
              enableOnAndroid={true}
              extraScrollHeight={Platform.OS === "ios" ? 20 : 0}
              contentContainerStyle={{ flexGrow: 1 }}
            >
              <ThemedText
                type="subtitle"
                className="mb-6 text-center"
                style={{ color: colors.text }}
              >
                Create Account
              </ThemedText>

              <RenderInput
                controlName="name"
                placeholder="Full Name"
                icon={<Ionicons name="person" size={20} color={colors.icon} />}
              />
              <RenderInput
                controlName="email"
                placeholder="Email"
                icon={
                  <MaterialIcons name="email" size={20} color={colors.icon} />
                }
                keyboardType="email-address"
              />
              <RenderInput
                controlName="phone"
                placeholder="Phone Number"
                icon={<Ionicons name="call" size={20} color={colors.icon} />}
                keyboardType="phone-pad"
              />
              <RenderInput
                controlName="password"
                placeholder="Password"
                icon={
                  <Ionicons name="lock-closed" size={20} color={colors.icon} />
                }
                secureTextEntry
                isPasswordField
                visible={showPassword}
                toggleVisibility={() => setShowPassword(!showPassword)}
              />
              <RenderInput
                controlName="confirmPassword"
                placeholder="Confirm Password"
                icon={
                  <Ionicons name="lock-closed" size={20} color={colors.icon} />
                }
                secureTextEntry
                isPasswordField
                visible={showConfirmPassword}
                toggleVisibility={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
              />

              {/* Terms */}
              <View className="flex-row items-start mb-6">
                <TouchableOpacity
                  onPress={() => setAcceptedTerms(!acceptedTerms)}
                  className="mr-3 mt-1"
                >
                  <Ionicons
                    name={acceptedTerms ? "checkbox" : "square-outline"}
                    size={22}
                    color={colors.primary}
                  />
                </TouchableOpacity>
                <ThemedText style={{ color: colors.text, flex: 1 }}>
                  I have read{" "}
                  <ThemedText
                    style={{
                      color: colors.primary,
                      textDecorationLine: "underline",
                    }}
                    onPress={() => Linking.openURL("https://example.com/terms")}
                  >
                    Terms and Conditions
                  </ThemedText>{" "}
                  and{" "}
                  <ThemedText
                    style={{
                      color: colors.primary,
                      textDecorationLine: "underline",
                    }}
                    onPress={() =>
                      Linking.openURL("https://example.com/privacy")
                    }
                  >
                    Privacy Policy
                  </ThemedText>{" "}
                  and accept them.
                </ThemedText>
              </View>

              {/* Register Button */}
              <View>
                <TouchableOpacity
                  onPress={handleSubmit(onSubmit)}
                  disabled={isSubmitting}
                  className="py-4 rounded-2xl mb-4"
                  style={{ backgroundColor: colors.primary }}
                  activeOpacity={0.8}
                >
                  <ThemedText
                    className="text-center font-semibold text-lg"
                    style={{ color: colors.onSurface }}
                  >
                    {isSubmitting ? "Creating Account..." : "Create Account"}
                  </ThemedText>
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
                  disabled={isSubmitting}
                  className="py-4 rounded-2xl mb-4 flex-row items-center justify-center"
                  style={{
                    backgroundColor: colors.card,
                    borderWidth: 1,
                    borderColor: colors.border,
                    opacity: isSubmitting ? 0.8 : 1,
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

              {/* Login Link */}
              <View className="flex-row justify-center pb-6">
                <ThemedText
                  className="opacity-70"
                  style={{ color: colors.onSurface + "99" }}
                >
                  Already have an account?{" "}
                </ThemedText>
                <TouchableOpacity onPress={() => router.push("/auth/login")}>
                  <ThemedText
                    className="font-semibold"
                    style={{ color: colors.primary }}
                  >
                    Sign In
                  </ThemedText>
                </TouchableOpacity>
              </View>
            </KeyboardAwareScrollView>
          </View>
        </ThemedView>
      </LinearGradient>
    </SafeAreaView>
  );
}

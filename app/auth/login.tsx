import AuthBackground from "@/components/Auth/AuthBackground";
import AuthDivider from "@/components/Auth/AuthDivider";
import AuthFooter from "@/components/Auth/AuthFooter";
import AuthHeader from "@/components/Auth/AuthHeader";
import ForgotPasswordLink from "@/components/Auth/ForgotPasswordLink";
import LoginForm from "@/components/Auth/LoginForm";
import SocialLoginButton from "@/components/Auth/SocialLoginButton";
import { ActionButton, FormInput } from "@/components/Common";
import { useLogin } from "@/hooks";
import { UserType } from "@/models/enums";
import { showErrorToast, showSuccessToast } from "@/utils/toastUtils";
import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import React from "react";
import { useForm } from "react-hook-form";
import { KeyboardAvoidingView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const { mutateAsync: signIn, isPending: isLoading } = useLogin();

  // React Hook Form
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormValues) => {
    try {
      const authResponse = await signIn({
        email: data.email,
        password: data.password,
      });

      if (authResponse) {
        showSuccessToast("Success", "Welcome back!");
        if (authResponse.user.user_type === UserType.VENDOR) {
          router.navigate("/(vendor-tabs)/dashboard");
        } else {
          router.navigate("/(tabs)");
        }
      } else {
        showErrorToast(
          "Login Failed",
          "Invalid credentials. Please try again."
        );
      }
    } catch (error) {
      showErrorToast(
        "Login Failed",
        error instanceof Error && error.message
          ? error.message
          : "Something went wrong. Please try again."
      );
    }
  };

  const handleGoogleSignIn = async () => {
    // TODO: Implement Google Sign-In
    showErrorToast("Coming Soon", "Google Sign-In will be available soon!");
  };

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <AuthBackground>
          <AuthHeader
            title="Welcome Back!"
            subtitle="Sign in to continue to Zaikuu"
          />

          <LoginForm>
            <FormInput
              control={control}
              name="email"
              label="Email"
              icon="mail"
              keyboardType="email-address"
              autoComplete="email"
              error={errors.email}
            />

            <FormInput
              control={control}
              name="password"
              label="Password"
              icon="lock-closed"
              secureTextEntry
              autoComplete="current-password"
              error={errors.password}
            />

            <ActionButton
              onPress={handleSubmit(onSubmit)}
              title="Sign In"
              loading={isLoading}
              size="large"
              className="w-full mb-4"
            />

            <AuthDivider />

            <SocialLoginButton
              onPress={handleGoogleSignIn}
              isLoading={isLoading}
              provider="google"
            />

            <ForgotPasswordLink />
            <AuthFooter
              text="Don't have an account?"
              linkText="Sign Up"
              onLinkPress={() => router.push("/auth/register")}
            />
          </LoginForm>
        </AuthBackground>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

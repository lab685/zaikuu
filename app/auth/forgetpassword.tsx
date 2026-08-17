import AuthBackground from "@/components/Auth/AuthBackground";
import AuthFooter from "@/components/Auth/AuthFooter";
import AuthHeader from "@/components/Auth/AuthHeader";
import LoginForm from "@/components/Auth/LoginForm";
import { ActionButton, FormInput } from "@/components/Common";
import { useResetPassword } from "@/hooks";
import { showErrorToast, showSuccessToast } from "@/utils/toastUtils";
import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import React from "react";
import { useForm } from "react-hook-form";
import { KeyboardAvoidingView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { z } from "zod";

const forgotPasswordSchema = z.object({
  email: z.string().email("Enter a valid email address"),
});

type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordScreen() {
  const { mutateAsync: resetPassword, isPending: isLoading } =
    useResetPassword();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (data: ForgotPasswordFormValues) => {
    try {
      await resetPassword({ email: data.email.trim() });
      showSuccessToast(
        "Code Sent",
        "A verification code has been sent to your email."
      );
      router.push({
        pathname: "/auth/verifycode",
        params: { email: data.email.trim() },
      });
    } catch (error) {
      showErrorToast(
        "Request Failed",
        error instanceof Error
          ? error.message
          : "Failed to send verification code. Please try again."
      );
    }
  };

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <AuthBackground>
          <AuthHeader
            title="Forgot Password"
            subtitle="Enter your email to receive a password reset code"
            icon="key-outline"
          />

          <LoginForm title="Reset Password">
            <FormInput
              control={control}
              name="email"
              label="Email Address"
              placeholder="Enter your registered email"
              icon="mail"
              keyboardType="email-address"
              autoComplete="email"
              error={errors.email}
            />

            <ActionButton
              onPress={handleSubmit(onSubmit)}
              title="Send Verification Code"
              loading={isLoading}
              size="large"
              className="w-full mt-2 mb-4"
            />

            <AuthFooter
              text="Remember your password?"
              linkText="Sign In"
              onLinkPress={() => router.push("/auth/login")}
            />
          </LoginForm>
        </AuthBackground>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

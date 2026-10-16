import AuthBackground from "@/components/Auth/AuthBackground";
import AuthDivider from "@/components/Auth/AuthDivider";
import AuthFooter from "@/components/Auth/AuthFooter";
import AuthHeader from "@/components/Auth/AuthHeader";
import LoginForm from "@/components/Auth/LoginForm";
import SocialLoginButton from "@/components/Auth/SocialLoginButton";
import { FormInput, CheckboxField, ActionButton } from "@/components/Common";
import { ThemedText } from "@/components/ThemedText";
import { Colors } from "@/constants/Colors";
import { useRegister, useUpdateProfile } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import { UserType } from "@/models/enums";
import { showErrorToast, showSuccessToast } from "@/utils/toastUtils";
import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Linking } from "react-native";
import { KeyboardAvoidingView } from "@/components/Common/AppKeyboardAvoidingView";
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
  const { mutateAsync: updateProfile } = useUpdateProfile();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const onSubmit = async (data: RegisterFormData) => {
    if (!acceptedTerms) {
      showErrorToast(
        "Terms Required",
        "You must accept Terms and Conditions and Privacy Policy."
      );
      return;
    }

    try {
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

        await updateProfile({
          userId: authResponse.user.id,
          data: {
            first_name: data.name.split(" ")[0],
            last_name: data.name.split(" ")[1] ?? "",
            // email: data.email,
            phone_no: data.phone,
          },
        });

        router.push({
          pathname: "/auth/role-selection",
          params: {
            googleUser: JSON.stringify({
              given_name: data.name.split(" ")[0],
              name: data.name,
            }),
          },
        });
      } else {
        showErrorToast(
          "Registration Failed",
          "Email already exists. Please use a different email."
        );
      }
    } catch (error) {
      showErrorToast(
        "Registration Failed",
        error instanceof Error && error.message
          ? error.message
          : "Something went wrong. Please try again."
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

    // TODO: Implement Google Sign-In
    showErrorToast("Coming Soon", "Google Sign-In will be available soon!");
  };

  return (
    <SafeAreaView
      className="flex-1"
      edges={["top", "bottom"]}
      style={{
        // The keyboard controller lifts content by keyboardHeight + 24px.
        // That reserved strip sits outside AuthBackground's gradient, so
        // without a fill here it exposes the navigator's black background
        // as a band above the keyboard. Matches the gradient's final stop.
        backgroundColor: colorScheme === "dark" ? colors.card : colors.accent,
      }}
    >
      <KeyboardAvoidingView behavior="padding" className="flex-1">
        <AuthBackground>
          <AuthHeader
            title="Join Zaikuu"
            subtitle="Create your account to get started"
          />

          <LoginForm title="Sign Up">
            <FormInput
              control={control}
              name="name"
              label="Full Name"
              icon="person"
              autoComplete="name"
              error={errors.name}
            />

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
              name="phone"
              label="Phone Number"
              icon="call"
              keyboardType="phone-pad"
              autoComplete="tel"
              error={errors.phone}
            />

            <FormInput
              control={control}
              name="password"
              label="Password"
              icon="lock-closed"
              secureTextEntry
              autoComplete="new-password"
              error={errors.password}
            />

            <FormInput
              control={control}
              name="confirmPassword"
              label="Confirm Password"
              icon="lock-closed"
              secureTextEntry
              autoComplete="new-password"
              error={errors.confirmPassword}
            />

            <CheckboxField
              checked={acceptedTerms}
              onToggle={() => setAcceptedTerms(!acceptedTerms)}
              className="mb-6"
            >
              <ThemedText>
                I have read{" "}
                <ThemedText
                  className="text-primary-500 underline"
                  onPress={() =>
                    Linking.openURL("https://zaikuu-landing.vercel.app/terms")
                  }
                >
                  Terms and Conditions
                </ThemedText>{" "}
                and{" "}
                <ThemedText
                  className="text-primary-500 underline"
                  onPress={() =>
                    Linking.openURL(
                      "https://zaikuu-landing.vercel.app/privacy-policy"
                    )
                  }
                >
                  Privacy Policy
                </ThemedText>{" "}
                and accept them.
              </ThemedText>
            </CheckboxField>

            <ActionButton
              onPress={handleSubmit(onSubmit)}
              title={isSubmitting ? "Creating Account..." : "Create Account"}
              loading={isSubmitting}
              size="large"
              className="w-full mb-4"
            />

            <AuthDivider />

            <SocialLoginButton
              onPress={handleGoogleSignIn}
              isLoading={isSubmitting}
              provider="google"
            />

            <AuthFooter
              text="Already have an account?"
              linkText="Sign In"
              onLinkPress={() => router.push("/auth/login")}
            />
          </LoginForm>
        </AuthBackground>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

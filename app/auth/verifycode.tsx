import AuthBackground from "@/components/Auth/AuthBackground";
import AuthFooter from "@/components/Auth/AuthFooter";
import AuthHeader from "@/components/Auth/AuthHeader";
import LoginForm from "@/components/Auth/LoginForm";
import { ActionButton, FormInput } from "@/components/Common";
import { ThemedText } from "@/components/ThemedText";
import { Colors } from "@/constants/Colors";
import {
  useResetPassword,
  useUpdatePassword,
  useVerifyOtp,
} from "@/hooks/useAuth";
import { useColorScheme } from "@/hooks/useColorScheme";
import { supabase } from "@/utils/supabase";
import {
  showErrorToast,
  showInfoToast,
  showSuccessToast,
} from "@/utils/toastUtils";
import { zodResolver } from "@hookform/resolvers/zod";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { z } from "zod";

/**
 * NOTE: For OTP verification to work end-to-end, the Supabase project's
 * Reset Password email template must render `{{ .Token }}` instead of `{{ .ConfirmationURL }}`.
 * Refer to docs/PASSWORD_RESET_OTP_SETUP.md for setup instructions.
 */

// --- Validation Schema for Step 2: New Password ---
const newPasswordSchema = z
  .object({
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type NewPasswordFormValues = z.infer<typeof newPasswordSchema>;

const formatCooldown = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

// --- 6-Digit OTP Input Component ---
interface OTPInputProps {
  code: string[];
  setCode: (code: string[]) => void;
  colors: any;
  onComplete?: (code: string[]) => void;
}

const OTPInput: React.FC<OTPInputProps> = ({
  code,
  setCode,
  colors,
  onComplete,
}) => {
  const inputRefs = useRef<(TextInput | null)[]>([]);
  const [focusedIndex, setFocusedIndex] = useState(-1);

  const handleChange = (text: string, index: number) => {
    // Handle paste of 6-digit code
    if (text.length > 1) {
      const digits = text.replace(/\D/g, "").slice(0, 6).split("");
      const newCode = [...code];
      for (let i = 0; i < 6; i++) {
        newCode[i] = digits[i] || "";
      }
      setCode(newCode);
      const nextFocus = Math.min(digits.length, 5);
      inputRefs.current[nextFocus]?.focus();
      if (digits.length === 6 && onComplete) {
        onComplete(newCode);
      }
      return;
    }

    const digit = text.replace(/\D/g, "");
    const newCode = [...code];
    newCode[index] = digit;
    setCode(newCode);

    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    if (newCode.every((d) => d !== "") && onComplete) {
      onComplete(newCode);
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === "Backspace") {
      if (!code[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
        const newCode = [...code];
        newCode[index - 1] = "";
        setCode(newCode);
      }
    }
  };

  return (
    <View className="flex-row justify-center gap-2 my-4">
      {code.map((digit, index) => {
        const isActive = focusedIndex === index || !!digit;
        return (
          <TextInput
            key={index}
            ref={(ref) => {
              inputRefs.current[index] = ref;
            }}
            value={digit}
            onChangeText={(text) => handleChange(text, index)}
            onKeyPress={(e) => handleKeyPress(e, index)}
            onFocus={() => setFocusedIndex(index)}
            onBlur={() => setFocusedIndex(-1)}
            keyboardType="number-pad"
            maxLength={index === 0 ? 6 : 1}
            selectTextOnFocus
            className="w-12 h-14 text-2xl font-bold text-center rounded-2xl"
            style={{
              backgroundColor: colors.card,
              color: colors.text,
              borderWidth: isActive ? 2 : 1,
              borderColor: isActive ? colors.primary : colors.border,
            }}
          />
        );
      })}
    </View>
  );
};

export default function VerifyCodeScreen() {
  const { email = "" } = useLocalSearchParams<{ email?: string }>();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const [step, setStep] = useState<1 | 2>(1);
  const [code, setCode] = useState<string[]>(["", "", "", "", "", ""]);
  const [cooldown, setCooldown] = useState(60);

  const { mutateAsync: verifyOtp, isPending: isVerifying } = useVerifyOtp();
  const { mutateAsync: updatePassword, isPending: isUpdating } =
    useUpdatePassword();
  const { mutateAsync: resendResetCode, isPending: isResending } =
    useResetPassword();

  // Cooldown countdown timer for resending OTP
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null;
    if (cooldown > 0) {
      timer = setInterval(() => {
        setCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [cooldown]);

  // Step 2 Form Hook
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<NewPasswordFormValues>({
    resolver: zodResolver(newPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  // Step 1: Verify 6-digit OTP
  const handleVerifyOtp = async (codeOverride?: string[]) => {
    if (isVerifying) return;
    const enteredCode = (codeOverride ?? code).join("");
    if (enteredCode.length !== 6) {
      showErrorToast(
        "Incomplete Code",
        "Please enter the complete 6-digit code."
      );
      return;
    }

    Keyboard.dismiss();

    try {
      await verifyOtp({
        email: email.trim(),
        token: enteredCode,
        type: "recovery",
      });

      showSuccessToast(
        "Code Verified",
        "Please enter your new password below."
      );
      setStep(2);
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      showErrorToast(
        "Verification Failed",
        /expired|invalid/i.test(message)
          ? "The code is incorrect or has expired. Please check your email or request a new code."
          : message || "Verification failed. Please try again."
      );
      setCode(["", "", "", "", "", ""]);
    }
  };

  // Resend OTP Code
  const handleResendCode = async () => {
    if (cooldown > 0 || isResending) return;
    if (!email) {
      showErrorToast("Error", "Email address is missing. Please go back.");
      return;
    }

    try {
      await resendResetCode({ email: email.trim() });
      setCooldown(60);
      showInfoToast("Code Resent", "A new 6-digit code has been sent.");
    } catch (error) {
      showErrorToast(
        "Resend Failed",
        error instanceof Error ? error.message : "Failed to resend code."
      );
    }
  };

  // Step 2: Set New Password
  const onSubmitNewPassword = async (data: NewPasswordFormValues) => {
    Keyboard.dismiss();

    try {
      await updatePassword({ new_password: data.password });

      // Sign out to guarantee clean login with new password
      await supabase.auth.signOut();

      showSuccessToast(
        "Password Updated",
        "Your password has been reset successfully. Please sign in."
      );
      router.replace("/auth/login");
    } catch (error) {
      showErrorToast(
        "Update Failed",
        error instanceof Error
          ? error.message
          : "Failed to update password. Please try again."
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
            title={step === 1 ? "Verify Code" : "Set New Password"}
            subtitle={
              step === 1
                ? email
                  ? `Enter the 6-digit code sent to ${email}`
                  : "Enter the 6-digit verification code sent to your email"
                : "Create a new strong password for your account"
            }
            icon={step === 1 ? "keypad-outline" : "lock-closed-outline"}
          />

          <LoginForm title={step === 1 ? "Enter Code" : "New Password"}>
            {step === 1 ? (
              // Step 1: 6-Digit OTP
              <View>
                <ThemedText
                  className="mb-1 font-medium"
                  style={{ color: colors.onSurface }}
                >
                  Verification Code
                </ThemedText>

                <OTPInput
                  code={code}
                  setCode={setCode}
                  colors={colors}
                  onComplete={handleVerifyOtp}
                />

                <ActionButton
                  onPress={handleVerifyOtp}
                  title="Verify Code"
                  loading={isVerifying}
                  size="large"
                  className="w-full mt-2 mb-4"
                />

                {/* Resend Code */}
                <View className="items-center mb-6">
                  <TouchableOpacity
                    onPress={handleResendCode}
                    disabled={cooldown > 0 || isResending}
                    className="py-1"
                  >
                    <ThemedText
                      style={{
                        color:
                          cooldown > 0
                            ? colors.onSurface + "99"
                            : colors.primary,
                      }}
                      className={
                        cooldown > 0 ? "font-medium" : "font-medium underline"
                      }
                    >
                      {isResending
                        ? "Sending..."
                        : cooldown > 0
                          ? `Resend Code (${formatCooldown(cooldown)})`
                          : "Resend Code"}
                    </ThemedText>
                  </TouchableOpacity>
                </View>

                <AuthFooter
                  text="Wrong email address?"
                  linkText="Change Email"
                  onLinkPress={() => router.back()}
                />
              </View>
            ) : (
              // Step 2: New Password Form
              <View>
                <FormInput
                  control={control}
                  name="password"
                  label="New Password"
                  placeholder="Enter new password"
                  icon="lock-closed"
                  secureTextEntry
                  autoComplete="new-password"
                  error={errors.password}
                />

                <FormInput
                  control={control}
                  name="confirmPassword"
                  label="Confirm Password"
                  placeholder="Confirm new password"
                  icon="lock-closed"
                  secureTextEntry
                  autoComplete="new-password"
                  error={errors.confirmPassword}
                />

                <ActionButton
                  onPress={handleSubmit(onSubmitNewPassword)}
                  title="Reset Password"
                  loading={isUpdating}
                  size="large"
                  className="w-full mt-2 mb-4"
                />

                <AuthFooter
                  text="Remember your password?"
                  linkText="Sign In"
                  onLinkPress={() => router.replace("/auth/login")}
                />
              </View>
            )}
          </LoginForm>
        </AuthBackground>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

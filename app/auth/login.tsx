import AuthBackground from "@/components/Auth/AuthBackground";
import AuthDivider from "@/components/Auth/AuthDivider";
import AuthFooter from "@/components/Auth/AuthFooter";
import AuthHeader from "@/components/Auth/AuthHeader";
import ForgotPasswordLink from "@/components/Auth/ForgotPasswordLink";
import LoginForm from "@/components/Auth/LoginForm";
import SocialLoginButton from "@/components/Auth/SocialLoginButton";
import { ActionButton, FormInput } from "@/components/Common";
import { Colors } from "@/constants/Colors";
import { useLogin } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import { UserType } from "@/models/enums";
import { showErrorToast, showSuccessToast } from "@/utils/toastUtils";
import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { useForm } from "react-hook-form";
import { KeyboardAvoidingView } from "@/components/Common/AppKeyboardAvoidingView";
import { SafeAreaView } from "react-native-safe-area-context";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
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

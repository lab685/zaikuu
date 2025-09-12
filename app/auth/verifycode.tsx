import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import * as Animatable from "react-native-animatable";
import { SafeAreaView } from "react-native-safe-area-context";

const OTPInput = ({
  length = 4,
  code,
  setCode,
  colors,
  handleVerify,
}: {
  length?: number;
  code: string[];
  setCode: React.Dispatch<React.SetStateAction<string[]>>;
  colors: any;
  handleVerify: () => void;
}) => {
  const inputRef = useRef<TextInput | null>(null);
  const colorScheme = useColorScheme();

  const handleChange = (text: string) => {
    const digits = text.replace(/\D/g, "").slice(0, length).split("");
    const newCode = Array(length).fill("");
    for (let i = 0; i < digits.length; i++) {
      newCode[i] = digits[i];
    }
    setCode(newCode);

    if (digits.length === length) {
      Keyboard.dismiss();
      handleVerify();
    }
  };

  return (
    <View className="w-full items-center mt-8">
      <TextInput
        ref={inputRef}
        value={code.join("")}
        onChangeText={handleChange}
        keyboardType="number-pad"
        maxLength={length}
        placeholder="••••"
        placeholderTextColor={colorScheme === "dark" ? "#666" : "#bbb"}
        className="w-64 h-16 text-3xl font-bold rounded-2xl shadow-lg"
        style={{
          backgroundColor: colors.card,
          color: colors.text,
          borderWidth: 2,
          borderColor:
            code.join("").length === length ? colors.primary : "transparent",
          letterSpacing: 16,
          elevation: 4,
          textAlign: "center", 
          textAlignVertical: "center",
        }}
        onFocus={() => {
          if (!code.join("")) {
            inputRef.current?.setSelection(0, 0);
          }
        }}
      />
      <ThemedText
        className="mt-3 text-center"
        style={{
          color: colors.text,
          fontSize: 15,
          opacity: 0.7,
        }}
      >
        Enter the 4-digit code sent to your phone
      </ThemedText>
    </View>
  );
};

export default function VerifyCodeScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const [code, setCode] = useState(["", "", "", ""]);
  const [isLoading, setIsLoading] = useState(false);

  const handleVerify = () => {
    const enteredCode = code.join("");
    if (enteredCode.length !== 4) {
      alert("Please enter the 4-digit code.");
      return;
    }
    Keyboard.dismiss();
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      if (enteredCode === "1234") {
        alert("Code verified successfully!");
        router.replace("/auth/login");
      } else {
        alert("Invalid code. Try again.");
        setCode(["", "", "", ""]);
      }
    }, 1500);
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
            {/* Header */}
            <Animatable.View
              animation="fadeInDown"
              className="pt-16 pb-10 px-6 items-center"
            >
              <TouchableOpacity
                onPress={() => router.back()}
                className="absolute left-6 top-8 bg-black/15 dark:bg-white/15 p-3 rounded-full"
              >
                <Ionicons
                  name="chevron-back"
                  size={24}
                  color={colors.onSurface}
                />
              </TouchableOpacity>

              <View
                className="p-6 rounded-3xl mb-6"
                style={{
                  backgroundColor: colors.primary + "30",
                }}
              >
                <Ionicons
                  name="keypad-outline"
                  size={54}
                  color={colors.onSurface}
                />
              </View>

              <ThemedText
                type="title"
                className="text-center mb-2 text-2xl font-bold"
                style={{ color: colors.onSurface }}
              >
                Verify Code
              </ThemedText>
              <ThemedText
                className="text-center text-base"
                style={{ color: colors.onSurface + "CC" }}
              >
                We’ve sent a verification code to your email
              </ThemedText>
            </Animatable.View>

            {/* OTP Input */}
            <Animatable.View
              animation="fadeInUp"
              delay={300}
              className="flex-1 rounded-t-3xl px-6 pt-10 items-center"
              style={{
                backgroundColor: colors.surface,
                shadowColor: "#000",
                shadowOpacity: 0.1,
                shadowOffset: { width: 0, height: -2 },
                shadowRadius: 6,
                elevation: 6,
              }}
            >
              <OTPInput
                code={code}
                setCode={setCode}
                colors={colors}
                handleVerify={handleVerify}
              />

              {/* Verify Button */}
              <TouchableOpacity
                onPress={handleVerify}
                disabled={isLoading}
                activeOpacity={0.9}
                className="w-full mt-10 rounded-2xl overflow-hidden shadow-md"
              >
                <LinearGradient
                  colors={[colors.primary, colors.accent]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  className="w-full py-4"
                >
                  {isLoading ? (
                    <ActivityIndicator color="white" />
                  ) : (
                    <ThemedText className="text-white font-bold text-center text-lg">
                      Verify Code
                    </ThemedText>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              {/* Resend code option */}
              <TouchableOpacity
                onPress={() => alert("Resent code!")}
                className="mt-6"
                activeOpacity={0.7}
              >
                <ThemedText
                  className="underline font-medium"
                  style={{ color: colors.primary }}
                >
                  Resend Code
                </ThemedText>
              </TouchableOpacity>
            </Animatable.View>
          </ThemedView>
        </LinearGradient>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

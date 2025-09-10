// app/auth/verify-code.tsx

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
}: {
  length?: number;
  code: string[];
  setCode: React.Dispatch<React.SetStateAction<string[]>>;
  colors: any;
}) => {
  const inputs = useRef<(TextInput | null)[]>([]);
  const colorScheme = useColorScheme();
  const handleChange = (text: string, index: number) => {
    if (text.length > 1) text = text.charAt(text.length - 1);
    const newCode = [...code];
    newCode[index] = text;
    setCode(newCode);

    if (text && index < length - 1) inputs.current[index + 1]?.focus();
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key === "Backspace" && !code[index] && index > 0) {
      const newCode = [...code];
      newCode[index - 1] = "";
      setCode(newCode);
      inputs.current[index - 1]?.focus();
    }
  };

  return (
    <View className="flex-row justify-center gap-4">
      {Array(length)
        .fill(0)
        .map((_, index) => (
          <TextInput
            key={index}
            ref={(el) => {
              inputs.current[index] = el;
            }}
            value={code[index]}
            onChangeText={(text) => handleChange(text, index)}
            onKeyPress={({ nativeEvent }) =>
              handleKeyPress(nativeEvent.key, index)
            }
            keyboardType="numeric"
            maxLength={1}
            placeholder="•"
            placeholderTextColor={
              colorScheme === "dark" ? "#888888" : "#999999"
            }
            className="w-14 h-14 text-center text-2xl rounded-xl"
            style={{
              backgroundColor: colors.card,
              color: colors.text,
              borderWidth: 1,
              borderColor: _ ? colors.primary : colors.border,
            }}
            returnKeyType={index === 3 ? "done" : "next"}
          />
        ))}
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
                  name="keypad-outline"
                  size={48}
                  color={colors.onSurface}
                />
              </View>

              <ThemedText
                type="title"
                className="text-center mb-2"
                style={{ color: colors.onSurface }}
              >
                Verify Code
              </ThemedText>
              <ThemedText
                className="text-center"
                style={{ color: colors.onSurface + "CC" }}
              >
                Enter the 4-digit code sent to your email
              </ThemedText>
            </Animatable.View>

            {/* OTP Input */}
            <Animatable.View
              animation="slideInUp"
              delay={300}
              className="flex-1 rounded-t-3xl px-6 pt-8 items-center"
              style={{ backgroundColor: colors.surface }}
            >
              <OTPInput code={code} setCode={setCode} colors={colors} />

              {/* Verify Button */}
              <TouchableOpacity
                onPress={handleVerify}
                disabled={isLoading}
                className="w-full py-4 rounded-2xl mt-8"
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
                    Verify Code
                  </ThemedText>
                )}
              </TouchableOpacity>
            </Animatable.View>
          </ThemedView>
        </LinearGradient>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

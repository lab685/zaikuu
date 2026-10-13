import ActionButton from "@/components/Common/ActionButton";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { ErrorHandler } from "@/utils/errorHandler";
import { supabase } from "@/utils/supabase";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  ScrollView,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "@/components/Common/AppKeyboardAvoidingView";
import { SafeAreaView } from "react-native-safe-area-context";

type FeedbackCategory = "bug" | "idea" | "general" | "other";

const CATEGORIES: { value: FeedbackCategory; label: string }[] = [
  { value: "bug", label: "Bug" },
  { value: "idea", label: "Idea" },
  { value: "general", label: "General" },
  { value: "other", label: "Other" },
];

const MAX_MESSAGE_LENGTH = 5000;

export default function FeedbackScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const [category, setCategory] = useState<FeedbackCategory>("general");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    const trimmed = message.trim();
    if (!trimmed || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const { error } = await supabase.from("feedback").insert({
        user_id: user?.id ?? null,
        category,
        message: trimmed,
      });

      if (error) throw error;

      Alert.alert("Thank you", "Your feedback has been submitted.", [
        {
          text: "OK",
          onPress: () => {
            setMessage("");
            setCategory("general");
          },
        },
      ]);
    } catch (error) {
      ErrorHandler.handle(error, "submitFeedback");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
      <ThemedView className="flex-1">
        <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-200 dark:border-gray-700">
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <ThemedText type="subtitle">Share feedback</ThemedText>
          <View style={{ width: 24 }} />
        </View>

        <KeyboardAvoidingView className="flex-1" behavior="padding">
          <ScrollView
            className="flex-1"
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
          >
            <ThemedText className="mb-6 opacity-70">
              Tell us what is working, what is broken, or what you would like to
              see next. Feedback helps us improve ZaiKuu.
            </ThemedText>

            <ThemedText type="defaultSemiBold" className="mb-3">
              Category
            </ThemedText>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="mb-6"
              contentContainerStyle={{ gap: 12 }}
            >
              {CATEGORIES.map((item) => {
                const isSelected = category === item.value;
                return (
                  <TouchableOpacity
                    key={item.value}
                    onPress={() => setCategory(item.value)}
                    className={`px-4 py-2 rounded-full border ${
                      isSelected
                        ? "bg-primary-500 border-primary-500"
                        : "bg-transparent border-gray-300 dark:border-gray-600"
                    }`}
                  >
                    <ThemedText
                      className={`font-medium ${isSelected ? "text-white" : ""}`}
                    >
                      {item.label}
                    </ThemedText>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <ThemedText type="defaultSemiBold" className="mb-3">
              Message
            </ThemedText>
            <TextInput
              value={message}
              onChangeText={setMessage}
              placeholder="Describe your feedback in detail..."
              placeholderTextColor={colors.text + "60"}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
              maxLength={MAX_MESSAGE_LENGTH}
              className="p-4 rounded-2xl border border-gray-200 dark:border-gray-700 text-base"
              style={{
                color: colors.text,
                backgroundColor: colors.background,
                minHeight: 140,
              }}
            />
            <ThemedText className="text-right text-sm opacity-50 mt-1 mb-6">
              {message.length}/{MAX_MESSAGE_LENGTH}
            </ThemedText>

            <ActionButton
              onPress={handleSubmit}
              title="Submit Feedback"
              loading={isSubmitting}
              disabled={!message.trim()}
            />
          </ScrollView>
        </KeyboardAvoidingView>
      </ThemedView>
    </SafeAreaView>
  );
}

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { ContactForm as ContactFormType } from "@/helpers/helpHelpers";
import { useColorScheme } from "@/hooks/useColorScheme";
import React from "react";
import { TextInput, TouchableOpacity, View } from "react-native";

interface ContactFormProps {
  contactForm: ContactFormType;
  onUpdateForm: (form: ContactFormType) => void;
  onSubmit: () => void;
}

export function ContactForm({
  contactForm,
  onUpdateForm,
  onSubmit,
}: ContactFormProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <View className="px-4 pb-8">
      <ThemedText type="defaultSemiBold" className="mb-4">
        Send us a Message
      </ThemedText>
      <ThemedView className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700">
        <View className="mb-4">
          <ThemedText className="mb-2 font-medium">Subject</ThemedText>
          <TextInput
            value={contactForm.subject}
            onChangeText={(text) =>
              onUpdateForm({ ...contactForm, subject: text })
            }
            placeholder="What can we help you with?"
            placeholderTextColor={colors.text + "60"}
            className="p-3 rounded-xl border border-gray-200 dark:border-gray-700"
            style={{
              color: colors.text,
              backgroundColor: colors.background,
            }}
          />
        </View>

        <View className="mb-4">
          <ThemedText className="mb-2 font-medium">Message</ThemedText>
          <TextInput
            value={contactForm.message}
            onChangeText={(text) =>
              onUpdateForm({ ...contactForm, message: text })
            }
            placeholder="Describe your issue or question in detail..."
            placeholderTextColor={colors.text + "60"}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            className="p-3 rounded-xl border border-gray-200 dark:border-gray-700"
            style={{
              color: colors.text,
              backgroundColor: colors.background,
              minHeight: 100,
            }}
          />
        </View>

        <TouchableOpacity
          onPress={onSubmit}
          className="py-3 rounded-xl"
          style={{ backgroundColor: colors.primary }}
          activeOpacity={0.8}
        >
          <ThemedText className="text-white font-semibold text-center">
            Send Message
          </ThemedText>
        </TouchableOpacity>
      </ThemedView>
    </View>
  );
}

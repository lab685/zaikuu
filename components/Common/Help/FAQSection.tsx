import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { IconSymbol } from "@/components/ui/IconSymbol";
import { Colors } from "@/constants/Colors";
import { FAQItem } from "@/helpers/helpHelpers";
import { useColorScheme } from "@/hooks/useColorScheme";
import React from "react";
import { TouchableOpacity, View } from "react-native";

interface FAQSectionProps {
  faqData: FAQItem[];
  expandedFAQ: number | null;
  onToggleFAQ: (index: number) => void;
}

export function FAQSection({
  faqData,
  expandedFAQ,
  onToggleFAQ,
}: FAQSectionProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <View className="px-4 pb-6">
      <ThemedText type="defaultSemiBold" className="mb-4">
        Frequently Asked Questions
      </ThemedText>
      <ThemedView className="rounded-2xl border border-gray-200 dark:border-gray-700">
        {faqData.map((faq, index) => (
          <View key={index}>
            <TouchableOpacity
              onPress={() => onToggleFAQ(index)}
              className="p-4"
              activeOpacity={0.7}
            >
              <View className="flex-row items-center justify-between">
                <ThemedText type="defaultSemiBold" className="flex-1 pr-4">
                  {faq.question}
                </ThemedText>
                <IconSymbol
                  name={
                    expandedFAQ === index
                      ? "keyboard-arrow-up"
                      : "keyboard-arrow-down"
                  }
                  size={20}
                  color={colors.text + "60"}
                />
              </View>
              {expandedFAQ === index && (
                <ThemedText className="mt-3 opacity-70 leading-6">
                  {faq.answer}
                </ThemedText>
              )}
            </TouchableOpacity>
            {index < faqData.length - 1 && (
              <View className="h-px bg-gray-200 dark:bg-gray-700 mx-4" />
            )}
          </View>
        ))}
      </ThemedView>
    </View>
  );
}

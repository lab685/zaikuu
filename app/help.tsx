import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useAuth } from "@/contexts/AuthContext";
import { useColorScheme } from "@/hooks/useColorScheme";
import { showSuccessToast } from "@/utils/toastUtils";
import { router } from "expo-router";
import React from "react";
import { Linking, ScrollView, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface FAQItem {
  question: string;
  answer: string;
}

export default function HelpScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { user } = useAuth();

  const faqItems: FAQItem[] = [
    {
      question: "How do I place an order?",
      answer:
        "Browse vendors in the Explore tab, select items you want, add them to your cart, and proceed to checkout. You'll need to be logged in to place orders.",
    },
    {
      question: "How can I track my order?",
      answer:
        "Go to the Orders tab to see all your orders and their current status. You'll receive notifications when your order status changes.",
    },
    {
      question: "What payment methods are accepted?",
      answer:
        "We accept all major credit cards, debit cards, and digital payment methods. Payment is processed securely through our platform.",
    },
    {
      question: "How do I add delivery addresses?",
      answer:
        "Go to Profile > Delivery Addresses to add, edit, or manage your delivery locations. You can set a default address for faster checkout.",
    },
    {
      question: "Can I cancel my order?",
      answer:
        "You can cancel orders that haven't been confirmed by the vendor yet. Once confirmed, please contact the vendor directly through the chat feature.",
    },
    {
      question: "How do I contact a vendor?",
      answer:
        "You can chat with vendors through the in-app messaging system available on order details pages.",
    },
    {
      question: "What if I have issues with my order?",
      answer:
        "Contact our support team through the app or email us at support@zaikuu.com. We're here to help resolve any issues.",
    },
  ];

  const handleContactSupport = () => {
    const email = "support@zaikuu.com";
    const subject = "Support Request - Help & Support";
    const body = `Hi ZaiKuu Support,\n\nI need help with:\n\n[Please describe your issue here]\n\n${
      user ? `User ID: ${user.id}\nEmail: ${user.email}` : "Not logged in"
    }`;

    const mailtoUrl = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    Linking.openURL(mailtoUrl).catch(() => {
      showSuccessToast("Contact Info", "Email: support@zaikuu.com");
    });
  };

  const handleCallSupport = () => {
    const phoneNumber = "tel:+1234567890";
    Linking.openURL(phoneNumber).catch(() => {
      showSuccessToast("Phone Number", "+1 (234) 567-8900");
    });
  };

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-200 dark:border-gray-700">
          <TouchableOpacity
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Go back to previous screen"
          >
            <ThemedText className="text-blue-500">Back</ThemedText>
          </TouchableOpacity>
          <ThemedText type="subtitle" accessibilityRole="header">
            Help & Support
          </ThemedText>
          <View className="w-12" />
        </View>

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {/* Contact Options */}
          <View className="px-4 pt-6">
            <ThemedText
              type="subtitle"
              className="mb-4"
              accessibilityRole="header"
            >
              Contact Support
            </ThemedText>

            <View className="space-y-3 mb-6">
              <TouchableOpacity
                onPress={handleContactSupport}
                className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700"
                accessibilityRole="button"
                accessibilityLabel="Contact support via email"
                accessibilityHint="Opens your email app to send a support request"
              >
                <ThemedView className="flex-row items-center">
                  <View
                    className="w-12 h-12 rounded-full items-center justify-center mr-4"
                    style={{ backgroundColor: colors.primary + "20" }}
                  >
                    <ThemedText className="text-lg">📧</ThemedText>
                  </View>
                  <View className="flex-1">
                    <ThemedText type="defaultSemiBold">
                      Email Support
                    </ThemedText>
                    <ThemedText className="text-sm opacity-70">
                      support@zaikuu.com
                    </ThemedText>
                  </View>
                  <ThemedText className="opacity-40">›</ThemedText>
                </ThemedView>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleCallSupport}
                className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700"
                accessibilityRole="button"
                accessibilityLabel="Call support phone number"
                accessibilityHint="Opens your phone app to call support"
              >
                <ThemedView className="flex-row items-center">
                  <View
                    className="w-12 h-12 rounded-full items-center justify-center mr-4"
                    style={{ backgroundColor: colors.primary + "20" }}
                  >
                    <ThemedText className="text-lg">📞</ThemedText>
                  </View>
                  <View className="flex-1">
                    <ThemedText type="defaultSemiBold">
                      Phone Support
                    </ThemedText>
                    <ThemedText className="text-sm opacity-70">
                      +1 (234) 567-8900
                    </ThemedText>
                  </View>
                  <ThemedText className="opacity-40">›</ThemedText>
                </ThemedView>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() =>
                  showSuccessToast(
                    "Coming Soon",
                    "In-app chat support will be available soon!"
                  )
                }
                className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700"
                accessibilityRole="button"
                accessibilityLabel="Start support chat"
                accessibilityHint="Opens in-app chat with support team"
              >
                <ThemedView className="flex-row items-center">
                  <View
                    className="w-12 h-12 rounded-full items-center justify-center mr-4"
                    style={{ backgroundColor: colors.primary + "20" }}
                  >
                    <ThemedText className="text-lg">💬</ThemedText>
                  </View>
                  <View className="flex-1">
                    <ThemedText type="defaultSemiBold">
                      Live Chat Support
                    </ThemedText>
                    <ThemedText className="text-sm opacity-70">
                      Chat with our support team
                    </ThemedText>
                  </View>
                  <ThemedText className="opacity-40">›</ThemedText>
                </ThemedView>
              </TouchableOpacity>
            </View>
          </View>

          {/* FAQ Section */}
          <View className="px-4">
            <ThemedText
              type="subtitle"
              className="mb-4"
              accessibilityRole="header"
            >
              Frequently Asked Questions
            </ThemedText>

            <View className="space-y-3">
              {faqItems.map((item, index) => (
                <ThemedView
                  key={index}
                  className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700"
                  accessibilityRole="text"
                  accessibilityLabel={`FAQ item ${index + 1}: ${item.question}`}
                >
                  <ThemedText
                    type="defaultSemiBold"
                    className="mb-2"
                    accessibilityRole="header"
                  >
                    {item.question}
                  </ThemedText>
                  <ThemedText className="text-sm opacity-70 leading-5">
                    {item.answer}
                  </ThemedText>
                </ThemedView>
              ))}
            </View>
          </View>

          {/* Additional Resources */}
          <View className="px-4 pt-6 pb-8">
            <ThemedText
              type="subtitle"
              className="mb-4"
              accessibilityRole="header"
            >
              Additional Resources
            </ThemedText>

            <ThemedView className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700">
              <ThemedText type="defaultSemiBold" className="mb-2">
                Business Hours
              </ThemedText>
              <ThemedText className="text-sm opacity-70 mb-1">
                Monday - Friday: 9:00 AM - 6:00 PM EST
              </ThemedText>
              <ThemedText className="text-sm opacity-70 mb-1">
                Saturday: 10:00 AM - 4:00 PM EST
              </ThemedText>
              <ThemedText className="text-sm opacity-70">
                Sunday: Closed
              </ThemedText>
            </ThemedView>
          </View>
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}

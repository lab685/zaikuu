import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { IconSymbol } from "@/components/ui/IconSymbol";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Linking,
  ScrollView,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HelpScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const [expandedFAQ, setExpandedFAQ] = useState<number | null>(null);
  const [contactForm, setContactForm] = useState({
    subject: "",
    message: "",
  });

  const faqData = [
    {
      question: "How do I place an order?",
      answer:
        "Browse vendors, select items, add to cart, and proceed to checkout. You can track your order in real-time after placing it.",
    },
    {
      question: "What payment methods are accepted?",
      answer:
        "We accept UPI, credit/debit cards, net banking, and cash on delivery for most orders.",
    },
    {
      question: "How long does delivery take?",
      answer:
        "Delivery times vary by vendor and location, typically 15-45 minutes. You'll see estimated delivery time before ordering.",
    },
    {
      question: "Can I cancel my order?",
      answer:
        "Orders can be cancelled within 2 minutes of placing. After that, contact the vendor directly through the app.",
    },
    {
      question: "How do I become a vendor?",
      answer:
        "Download the vendor app, complete registration with required documents, and wait for approval. The process typically takes 2-3 business days.",
    },
    {
      question: "What if my order is wrong or missing items?",
      answer:
        "Contact support immediately through the app or call our helpline. We'll resolve the issue and provide appropriate compensation.",
    },
  ];

  const contactOptions = [
    {
      title: "Call Support",
      subtitle: "Speak with our support team",
      icon: "phone.fill",
      action: () => Linking.openURL("tel:+911234567890"),
    },
    {
      title: "Email Support",
      subtitle: "Send us an email",
      icon: "envelope.fill",
      action: () => Linking.openURL("mailto:support@zaikuu.com"),
    },
    {
      title: "WhatsApp Support",
      subtitle: "Chat with us on WhatsApp",
      icon: "message.fill",
      action: () => Linking.openURL("https://wa.me/911234567890"),
    },
    {
      title: "Live Chat",
      subtitle: "Chat with support in-app",
      icon: "bubble.left.and.bubble.right.fill",
      action: () => router.push("/chat"),
    },
  ];

  const handleSubmitContact = () => {
    if (!contactForm.subject.trim() || !contactForm.message.trim()) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    Alert.alert(
      "Message Sent",
      "Thank you for contacting us. We'll get back to you within 24 hours.",
      [
        {
          text: "OK",
          onPress: () => setContactForm({ subject: "", message: "" }),
        },
      ]
    );
  };

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-200 dark:border-gray-700">
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <ThemedText type="subtitle">Help & Support</ThemedText>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {/* Quick Contact */}
          <View className="px-4 py-6">
            <ThemedText type="defaultSemiBold" className="mb-4">
              Quick Contact
            </ThemedText>
            <View className="grid grid-cols-2 gap-3">
              {contactOptions.map((option, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={option.action}
                  className="flex-1"
                  activeOpacity={0.7}
                >
                  <ThemedView className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700 items-center">
                    <View
                      className="p-3 rounded-xl mb-3"
                      style={{ backgroundColor: colors.primary + "20" }}
                    >
                      <IconSymbol
                        name={option.icon as any}
                        size={24}
                        color={colors.primary}
                      />
                    </View>
                    <ThemedText
                      type="defaultSemiBold"
                      className="text-center mb-1"
                    >
                      {option.title}
                    </ThemedText>
                    <ThemedText className="text-xs opacity-70 text-center">
                      {option.subtitle}
                    </ThemedText>
                  </ThemedView>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* FAQ Section */}
          <View className="px-4 pb-6">
            <ThemedText type="defaultSemiBold" className="mb-4">
              Frequently Asked Questions
            </ThemedText>
            <ThemedView className="rounded-2xl border border-gray-200 dark:border-gray-700">
              {faqData.map((faq, index) => (
                <View key={index}>
                  <TouchableOpacity
                    onPress={() =>
                      setExpandedFAQ(expandedFAQ === index ? null : index)
                    }
                    className="p-4"
                    activeOpacity={0.7}
                  >
                    <View className="flex-row items-center justify-between">
                      <ThemedText
                        type="defaultSemiBold"
                        className="flex-1 pr-4"
                      >
                        {faq.question}
                      </ThemedText>
                      <IconSymbol
                        name={
                          expandedFAQ === index ? "chevron.up" : "chevron.down"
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

          {/* Contact Form */}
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
                    setContactForm((prev) => ({ ...prev, subject: text }))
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
                    setContactForm((prev) => ({ ...prev, message: text }))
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
                onPress={handleSubmitContact}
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

          {/* Emergency Contact */}
          <View className="px-4 pb-8">
            <ThemedView className="rounded-2xl p-4 border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20">
              <View className="flex-row items-center mb-3">
                <IconSymbol
                  name="exclamationmark.triangle.fill"
                  size={24}
                  color="#EF4444"
                />
                <ThemedText
                  type="defaultSemiBold"
                  className="ml-3 text-red-600 dark:text-red-400"
                >
                  Emergency Support
                </ThemedText>
              </View>
              <ThemedText className="mb-3 opacity-70">
                For urgent issues like food safety concerns or delivery
                emergencies, contact us immediately:
              </ThemedText>
              <TouchableOpacity
                onPress={() => Linking.openURL("tel:+911234567890")}
                className="bg-red-500 py-3 rounded-xl"
                activeOpacity={0.8}
              >
                <ThemedText className="text-white font-semibold text-center">
                  Call Emergency Helpline
                </ThemedText>
              </TouchableOpacity>
            </ThemedView>
          </View>
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}

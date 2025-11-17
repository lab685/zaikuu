import {
  ContactForm,
  EmergencyContact,
  FAQSection,
  HelpHeader,
  QuickContactSection,
} from "@/components/Common/Help";
import { ThemedView } from "@/components/ThemedView";
import {
  ContactForm as ContactFormType,
  getContactOptions,
  getFAQData,
  validateContactForm,
} from "@/helpers/helpHelpers";
import React, { useState } from "react";
import { Alert, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HelpScreen() {
  const [expandedFAQ, setExpandedFAQ] = useState<number | null>(null);
  const [contactForm, setContactForm] = useState<ContactFormType>({
    subject: "",
    message: "",
  });

  const faqData = getFAQData();
  const contactOptions = getContactOptions();

  const handleToggleFAQ = (index: number) => {
    setExpandedFAQ(expandedFAQ === index ? null : index);
  };

  const handleSubmitContact = () => {
    if (!validateContactForm(contactForm)) {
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
        <HelpHeader />

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          <QuickContactSection contactOptions={contactOptions} />

          <FAQSection
            faqData={faqData}
            expandedFAQ={expandedFAQ}
            onToggleFAQ={handleToggleFAQ}
          />

          <ContactForm
            contactForm={contactForm}
            onUpdateForm={setContactForm}
            onSubmit={handleSubmitContact}
          />

          <EmergencyContact />
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}

import { router } from "expo-router";
import { Linking } from "react-native";

export interface FAQItem {
  question: string;
  answer: string;
}

export interface ContactOption {
  title: string;
  subtitle: string;
  icon: string;
  action: () => void;
}

export interface ContactForm {
  subject: string;
  message: string;
}

/**
 * FAQ data for the help screen
 */
export const getFAQData = (): FAQItem[] => [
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

/**
 * Contact options for quick support
 */
export const getContactOptions = (): ContactOption[] => [
  {
    title: "Call Support",
    subtitle: "Speak with our support team",
    icon: "phone",
    action: () => Linking.openURL("tel:+911234567890"),
  },
  {
    title: "Email Support",
    subtitle: "Send us an email",
    icon: "mail",
    action: () => Linking.openURL("mailto:scientist.deepanshu@gmail.com"),
  },
  {
    title: "WhatsApp Support",
    subtitle: "Chat with us on WhatsApp",
    icon: "whatsapp",
    action: () => Linking.openURL("https://wa.me/911234567890"),
  },
  {
    title: "Live Chat",
    subtitle: "Chat with support in-app",
    icon: "wechat",
    action: () => router.push("/chat"),
  },
];

/**
 * Validate contact form
 */
export const validateContactForm = (form: ContactForm): boolean => {
  return form.subject.trim() !== "" && form.message.trim() !== "";
};

/**
 * Emergency contact action
 */
export const handleEmergencyContact = () => {
  Linking.openURL("tel:+911234567890");
};

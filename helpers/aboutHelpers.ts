import { Linking } from "react-native";

export interface Feature {
  icon: string;
  title: string;
  description: string;
}

export interface SocialLink {
  name: string;
  icon: string;
  url: string;
}

export interface TeamMember {
  name: string;
  role: string;
}

/**
 * App features for the about screen
 */
export const getAppFeatures = (): Feature[] => [
  {
    icon: "history",
    title: "Real-time Tracking",
    description: "Track your orders from preparation to delivery",
  },
  {
    icon: "location-on",
    title: "Campus Delivery",
    description: "Delivery right to your hostel or classroom",
  },
  {
    icon: "credit-card",
    title: "Multiple Payments",
    description: "UPI, cards, net banking, and cash on delivery",
  },
  {
    icon: "stars",
    title: "Quality Assured",
    description: "Verified vendors with quality ratings",
  },
  {
    icon: "chat",
    title: "Direct Communication",
    description: "Chat directly with vendors and support",
  },
  {
    icon: "favorite",
    title: "Favorites",
    description: "Save your favorite vendors and dishes",
  },
];

/**
 * Social media links
 */
export const getSocialLinks = (): SocialLink[] => [
  {
    name: "Website",
    icon: "globe",
    url: "https://zaikuu-landing.vercel.app",
  },
  {
    name: "Instagram",
    icon: "logo-instagram",
    url: "https://instagram.com/zaikuu",
  },
  {
    name: "Twitter",
    icon: "logo-twitter",
    url: "https://twitter.com/zaikuu",
  },
  {
    name: "LinkedIn",
    icon: "logo-linkedin",
    url: "https://linkedin.com/company/zaikuu",
  },
];

/**
 * Team members information
 */
export const getTeamMembers = (): TeamMember[] => [
  {
    name: "Development Team",
    role: "Building the future of campus food delivery",
  },
  {
    name: "Support Team",
    role: "Ensuring the best user experience",
  },
  {
    name: "Vendor Relations",
    role: "Connecting with local food vendors",
  },
];

/**
 * Legal links actions
 */
export const openPrivacyPolicy = () => {
  Linking.openURL("https://zaikuu-landing.vercel.app/privacy-policy");
};

export const openTermsOfService = () => {
  Linking.openURL("https://zaikuu-landing.vercel.app/terms");
};

export const openLicenses = () => {
  Linking.openURL("https://zaikuu-landing.vercel.app/terms");
};

import {
  AboutHeader,
  AppLogoInfo,
  CopyrightFooter,
  FeaturesSection,
  LegalSection,
  MissionStatement,
  SocialLinksSection,
  TeamSection,
} from "@/components/Common/About";
import { ThemedView } from "@/components/ThemedView";
import {
  getAppFeatures,
  getSocialLinks,
  getTeamMembers,
} from "@/helpers/aboutHelpers";
import React from "react";
import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AboutScreen() {
  const features = getAppFeatures();
  const socialLinks = getSocialLinks();
  const teamMembers = getTeamMembers();

  return (
    <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
      <ThemedView className="flex-1">
        <AboutHeader />

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          <AppLogoInfo />

          <MissionStatement />

          <FeaturesSection features={features} />

          <TeamSection teamMembers={teamMembers} />

          <SocialLinksSection socialLinks={socialLinks} />

          <LegalSection />

          <CopyrightFooter />
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}

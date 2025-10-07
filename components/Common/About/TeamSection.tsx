import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { TeamMember } from "@/helpers/aboutHelpers";
import React from "react";
import { View } from "react-native";

interface TeamSectionProps {
  teamMembers: TeamMember[];
}

export function TeamSection({ teamMembers }: TeamSectionProps) {
  return (
    <View className="px-4 pb-6">
      <ThemedText type="defaultSemiBold" className="mb-4">
        Our Team
      </ThemedText>
      <ThemedView className="rounded-2xl border border-gray-200 dark:border-gray-700">
        {teamMembers.map((member, index) => (
          <View key={index}>
            <View className="p-4">
              <ThemedText type="defaultSemiBold" className="mb-1">
                {member.name}
              </ThemedText>
              <ThemedText className="text-sm opacity-70">
                {member.role}
              </ThemedText>
            </View>
            {index < teamMembers.length - 1 && (
              <View className="h-px bg-gray-200 dark:bg-gray-700 mx-4" />
            )}
          </View>
        ))}
      </ThemedView>
    </View>
  );
}

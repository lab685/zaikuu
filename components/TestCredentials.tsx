import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import React from "react";
import { ScrollView } from "react-native";

export function TestCredentials() {
  return (
    <ThemedView className="p-4 bg-yellow-100 border border-yellow-300 rounded mb-4">
      <ThemedText className="text-yellow-800 font-bold text-lg mb-3">
        🧪 Test Credentials
      </ThemedText>

      <ScrollView className="max-h-40">
        <ThemedView className="mb-3">
          <ThemedText className="text-yellow-800 font-semibold">
            Student Account:
          </ThemedText>
          <ThemedText className="text-yellow-700 text-sm">
            Email: john@example.com
          </ThemedText>
          <ThemedText className="text-yellow-700 text-sm">
            Password: password123
          </ThemedText>
        </ThemedView>

        <ThemedView className="mb-3">
          <ThemedText className="text-yellow-800 font-semibold">
            Vendor Account:
          </ThemedText>
          <ThemedText className="text-yellow-700 text-sm">
            Email: vendor@example.com
          </ThemedText>
          <ThemedText className="text-yellow-700 text-sm">
            Password: vendor123
          </ThemedText>
          <ThemedText className="text-yellow-700 text-sm">
            Business: Raj's Food Corner
          </ThemedText>
        </ThemedView>

        <ThemedView>
          <ThemedText className="text-yellow-800 font-semibold">
            Another Student:
          </ThemedText>
          <ThemedText className="text-yellow-700 text-sm">
            Email: jane@example.com
          </ThemedText>
          <ThemedText className="text-yellow-700 text-sm">
            Password: password123
          </ThemedText>
        </ThemedView>
      </ScrollView>
    </ThemedView>
  );
}

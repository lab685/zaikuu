import { useAuth } from "@/contexts/AuthContext";
import { UserType } from "@/models/common";
import { showErrorToast } from "@/utils/toastUtils";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function RoleSelectionScreen() {
  const router = useRouter();
  const { googleUser } = useLocalSearchParams<{ googleUser: string }>();
  const { completeGoogleAuth } = useAuth();
  const [selectedRole, setSelectedRole] = useState<UserType | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const parsedGoogleUser = googleUser ? JSON.parse(googleUser) : null;

  const handleRoleSelection = (role: UserType) => {
    setSelectedRole(role);
  };

  const handleContinue = async () => {
    if (!selectedRole || !parsedGoogleUser) {
      showErrorToast("Role Required", "Please select a role to continue");
      return;
    }

    setIsLoading(true);
    try {
      const success = await completeGoogleAuth(parsedGoogleUser, selectedRole);
      if (success) {
        // Navigation will be handled by the auth context
        router.replace("/(tabs)");
      } else {
        showErrorToast(
          "Registration Failed",
          "Failed to complete registration. Please try again."
        );
      }
    } catch (error) {
      console.error("Role selection error:", error);
      showErrorToast(
        "Error",
        "An unexpected error occurred. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (!parsedGoogleUser) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Invalid authentication data</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.replace("/auth/login")}
          >
            <Text style={styles.backButtonText}>Back to Login</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Welcome to ZaiKuu!</Text>
          <Text style={styles.subtitle}>
            Hi {parsedGoogleUser.given_name || parsedGoogleUser.name}! Please
            select your role to get started.
          </Text>
        </View>

        <View style={styles.roleContainer}>
          <TouchableOpacity
            style={[
              styles.roleCard,
              selectedRole === "student" && styles.selectedCard,
            ]}
            onPress={() => handleRoleSelection("student")}
          >
            <View style={styles.roleIcon}>
              <Text style={styles.roleEmoji}>🎓</Text>
            </View>
            <Text style={styles.roleTitle}>Student</Text>
            <Text style={styles.roleDescription}>
              Browse vendors, place orders, and discover great deals on campus
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.roleCard,
              selectedRole === "vendor" && styles.selectedCard,
            ]}
            onPress={() => handleRoleSelection("vendor")}
          >
            <View style={styles.roleIcon}>
              <Text style={styles.roleEmoji}>🏪</Text>
            </View>
            <Text style={styles.roleTitle}>Vendor</Text>
            <Text style={styles.roleDescription}>
              Manage your store, process orders, and grow your business
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[
            styles.continueButton,
            !selectedRole && styles.disabledButton,
          ]}
          onPress={handleContinue}
          disabled={!selectedRole || isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.continueButtonText}>Continue</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: 48,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1a1a1a",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    lineHeight: 24,
  },
  roleContainer: {
    gap: 16,
    marginBottom: 32,
  },
  roleCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#e9ecef",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  selectedCard: {
    borderColor: "#007bff",
    backgroundColor: "#f8f9ff",
  },
  roleIcon: {
    marginBottom: 16,
  },
  roleEmoji: {
    fontSize: 48,
  },
  roleTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1a1a1a",
    marginBottom: 8,
  },
  roleDescription: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    lineHeight: 20,
  },
  continueButton: {
    backgroundColor: "#007bff",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    minHeight: 56,
    justifyContent: "center",
  },
  disabledButton: {
    backgroundColor: "#ccc",
  },
  continueButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  errorText: {
    fontSize: 18,
    color: "#dc3545",
    marginBottom: 24,
    textAlign: "center",
  },
  backButton: {
    backgroundColor: "#007bff",
    borderRadius: 12,
    padding: 16,
    paddingHorizontal: 32,
  },
  backButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});

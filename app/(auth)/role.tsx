import { useUpdateUser, useUserById } from "@/hooks/useUser";
import { showErrorToast } from "@/lib/toastUtils";
import { Role } from "@/models/userModel";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function RoleSelectionScreen() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const { data: profile } = useUserById();
  const { mutateAsync: updateUser, isPending } = useUpdateUser();

  const handleRoleSelection = (role: Role) => {
    setSelectedRole(role);
  };

  const handleContinue = async () => {
    if (!selectedRole || !profile) {
      showErrorToast("Role Required", "Please select a role to continue");
      return;
    }

    await updateUser({ userId: profile.id, request: { role: selectedRole } });
    router.push("/(protected)/(tabs)")
  };

  if (!profile) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Invalid authentication data</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.replace("/login")}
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
            Hi {profile.name}! Please select your role to get started. select
            your role to get started.
          </Text>
        </View>

        <View style={styles.roleContainer}>
          <TouchableOpacity
            style={[
              styles.roleCard,
              selectedRole === Role.STUDENT && styles.selectedCard,
            ]}
            onPress={() => handleRoleSelection(Role.STUDENT)}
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
              selectedRole === Role.VENDOR && styles.selectedCard,
            ]}
            onPress={() => handleRoleSelection(Role.VENDOR)}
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
          disabled={!selectedRole || isPending}
        >
          {isPending ? (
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

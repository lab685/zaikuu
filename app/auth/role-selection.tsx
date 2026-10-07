import { Colors } from "@/constants/Colors";
import { useCurrentUser, useUpdateProfile } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import { UserType } from "@/models/enums";
import { getUserTypeLabel } from "@/utils/commonUtils";
import { showErrorToast } from "@/utils/toastUtils";
import { useLocalSearchParams, useRouter } from "expo-router";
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
  const { googleUser } = useLocalSearchParams<{ googleUser: string }>();
  const [selectedRole, setSelectedRole] = useState<UserType>(UserType.STUDENT);

  const { data } = useCurrentUser();
  const { mutateAsync: updateProfile } = useUpdateProfile();
  const parsedGoogleUser = googleUser ? JSON.parse(googleUser) : null;
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const styles = createStyles(colors);

  const handleRoleSelection = (role: UserType) => {
    setSelectedRole(role);
  };

  const handleContinue = async () => {
    if (selectedRole === null || selectedRole === undefined || !parsedGoogleUser) {
      showErrorToast("Role Required", "Please select a role to continue");
      return;
    }

    if (!data?.user || !data.user.user_id) {
      console.log("cannot update, no user", data?.user);
      return;
    }

    await updateProfile({
      userId: data?.user?.user_id,
      data: {
        user_type: selectedRole,
      },
    });

    if (selectedRole === UserType.STUDENT) {
      router.replace("/(tabs)");
    } else if (selectedRole === UserType.VENDOR) {
      router.replace("/(vendor-tabs)/dashboard");
    }
    // try {
    //   const success = await completeGoogleAuth(parsedGoogleUser, selectedRole);
    //   if (success) {
    //     // Navigation will be handled by the auth context
    //     router.replace("/(tabs)");
    //   } else {
    //     showErrorToast(
    //       "Registration Failed",
    //       "Failed to complete registration. Please try again."
    //     );
    //   }
    // } catch (error) {
    //   console.error("Role selection error:", error);
    //   showErrorToast(
    //     "Error",
    //     "An unexpected error occurred. Please try again."
    //   );
    // }
  };

  if (!parsedGoogleUser || !data?.user) {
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
              selectedRole === UserType.STUDENT && styles.selectedCard,
            ]}
            onPress={() => handleRoleSelection(UserType.STUDENT)}
          >
            <View style={styles.roleIcon}>
              <Text style={styles.roleEmoji}>🎓</Text>
            </View>
            <Text style={styles.roleTitle}>{getUserTypeLabel(UserType.STUDENT)}</Text>
            <Text style={styles.roleDescription}>
              Browse vendors, place orders, and discover great deals on campus
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.roleCard,
              selectedRole === UserType.VENDOR && styles.selectedCard,
            ]}
            onPress={() => handleRoleSelection(UserType.VENDOR)}
          >
            <View style={styles.roleIcon}>
              <Text style={styles.roleEmoji}>🏪</Text>
            </View>
            <Text style={styles.roleTitle}>{getUserTypeLabel(UserType.VENDOR)}</Text>
            <Text style={styles.roleDescription}>
              Manage your store, process orders, and grow your business
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[
            styles.continueButton,
            (selectedRole === null || selectedRole === undefined) && styles.disabledButton,
          ]}
          onPress={handleContinue}
          disabled={selectedRole === null || selectedRole === undefined}
        >
          {/* // isLoading  */}
          {false ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.continueButtonText}>Continue</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const createStyles = (colors: (typeof Colors)["light"]) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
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
      color: colors.text,
      marginBottom: 8,
    },
    subtitle: {
      fontSize: 16,
      color: colors.textSecondary,
      textAlign: "center",
      lineHeight: 24,
    },
    roleContainer: {
      gap: 16,
      marginBottom: 32,
    },
    roleCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 24,
      alignItems: "center",
      borderWidth: 2,
      borderColor: colors.border,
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
      borderColor: colors.info,
      backgroundColor: colors.info + "10",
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
      color: colors.text,
      marginBottom: 8,
    },
    roleDescription: {
      fontSize: 14,
      color: colors.textSecondary,
      textAlign: "center",
      lineHeight: 20,
    },
    continueButton: {
      backgroundColor: colors.info,
      borderRadius: 12,
      padding: 16,
      alignItems: "center",
      minHeight: 56,
      justifyContent: "center",
    },
    disabledButton: {
      backgroundColor: colors.disabled,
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
      color: colors.error,
      marginBottom: 24,
      textAlign: "center",
    },
    backButton: {
      backgroundColor: colors.info,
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

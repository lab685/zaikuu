import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Shimmer } from "@/components/ui/Skeleton/Shimmer";
import UserAvatar from "@/components/UserAvatar";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useStoreByUser } from "@/hooks/useStores";
import { useUserPublicProfile } from "@/hooks/useUsers";
import { UserType } from "@/models/enums";
import { formatMonthYear } from "@/utils/timeUtils";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import {
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const AVATAR_RING = 4;

export default function UserPublicProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { data: profile, isLoading, error } = useUserPublicProfile(id);

  const isVendor = profile?.user_type === UserType.VENDOR;
  const { data: store, isLoading: isLoadingStore } = useStoreByUser(
    isVendor ? (profile?.user_id ?? null) : null
  );

  const fullName =
    [profile?.first_name, profile?.last_name].filter(Boolean).join(" ") ||
    "Anonymous";
  const memberSince = formatMonthYear(profile?.created_at);

  const backButton = (
    <View className="absolute top-4 left-4 z-20">
      <TouchableOpacity
        onPress={() => router.back()}
        className="bg-black/50 p-3 rounded-full"
        accessibilityLabel="Go back"
        activeOpacity={0.8}
      >
        <Ionicons name="arrow-back" size={24} color="white" />
      </TouchableOpacity>
    </View>
  );

  if (isLoading || (isVendor && isLoadingStore)) {
    return (
      <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
        <ThemedView className="flex-1">
          {backButton}
          <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
            <Shimmer width="100%" height={200} borderRadius={0} />
            <View className="items-center -mt-12 z-10">
              <Shimmer width={96} height={96} circle />
            </View>
            <View className="items-center px-6 mt-4 gap-2">
              <Shimmer width={160} height={24} />
              <Shimmer width={140} height={14} />
              <Shimmer width={120} height={14} />
            </View>
            <View className="px-4 mt-6 gap-3">
              <View className="rounded-2xl p-5 gap-2" style={{ backgroundColor: colors.surface }}>
                <Shimmer width="30%" height={18} />
                <Shimmer width="100%" height={12} />
                <Shimmer width="90%" height={12} />
              </View>
              <View className="rounded-2xl p-5 gap-2" style={{ backgroundColor: colors.surface }}>
                <Shimmer width="30%" height={18} />
                <Shimmer width={40} height={40} borderRadius={20} style={{ marginRight: 8 }} />
              </View>
            </View>
          </ScrollView>
          <View className="px-4 py-4 border-t" style={{ borderColor: colors.border }}>
            <Shimmer width="100%" height={48} borderRadius={12} />
          </View>
        </ThemedView>
      </SafeAreaView>
    );
  }

  if (error || !profile) {
    return (
      <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
        <ThemedView className="flex-1">
          {backButton}
          <View className="flex-1 justify-center items-center px-4">
            <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
            <ThemedText type="subtitle" className="mt-4 mb-2 text-center">
              Profile unavailable
            </ThemedText>
            <ThemedText className="text-center opacity-70">
              {error?.message || "User not found"}
            </ThemedText>
          </View>
        </ThemedView>
      </SafeAreaView>
    );
  }

  const avatarShadow = {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  };

  const renderAvatar = () => (
    <UserAvatar
      uri={profile.profile_image}
      name={fullName}
      size={96}
      ring={{ width: AVATAR_RING, color: colors.background }}
      style={avatarShadow}
    />
  );

  const renderCard = (children: React.ReactNode) => (
    <View
      className="rounded-2xl p-5 mb-4"
      style={{
        backgroundColor: colors.surface,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: colors.border,
      }}
    >
      {children}
    </View>
  );

  if (isVendor) {
    const coverImage = store?.store_images?.[0];
    const hasReviews = (store?.total_reviews ?? 0) > 0;

    return (
      <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
        <ThemedView className="flex-1">
          {backButton}
          <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
            <View className="relative" style={{ height: 200 }}>
              {coverImage ? (
                <>
                  <Image
                    source={{ uri: coverImage }}
                    style={StyleSheet.absoluteFill}
                    contentFit="cover"
                  />
                  <LinearGradient
                    colors={["transparent", "rgba(0,0,0,0.35)"]}
                    style={StyleSheet.absoluteFill}
                  />
                </>
              ) : (
                <View
                  style={[
                    StyleSheet.absoluteFill,
                    { backgroundColor: `${colors.tint}26` },
                  ]}
                />
              )}
            </View>

            <View className="items-center -mt-12 z-10">{renderAvatar()}</View>

            <View className="items-center px-6 mt-4">
              <View className="flex-row items-center justify-center">
                <ThemedText type="title" className="text-center">
                  {fullName}
                </ThemedText>
                {store?.is_verified && (
                  <Ionicons
                    name="checkmark-circle"
                    size={22}
                    color={colors.tint}
                    style={{ marginLeft: 8 }}
                  />
                )}
              </View>

              {store && (
                <View
                  className="flex-row items-center mt-3 px-4 py-2 rounded-full"
                  style={{
                    backgroundColor: colors.surface,
                    borderWidth: StyleSheet.hairlineWidth,
                    borderColor: colors.border,
                  }}
                >
                  <Ionicons
                    name="storefront-outline"
                    size={16}
                    color={colors.tint}
                  />
                  <ThemedText className="text-sm font-medium ml-2">
                    {store.name}
                  </ThemedText>
                </View>
              )}

              {hasReviews && store && (
                <View className="flex-row items-center mt-3">
                  <Ionicons name="star" size={16} color="#F59E0B" />
                  <ThemedText className="font-medium ml-1">
                    {store.average_rating.toFixed(1)}
                  </ThemedText>
                  <ThemedText className="opacity-60 ml-1">
                    ({store.total_reviews}{" "}
                    {store.total_reviews === 1 ? "review" : "reviews"})
                  </ThemedText>
                </View>
              )}

              {memberSince && (
                <ThemedText className="text-sm opacity-60 mt-3">
                  Member since {memberSince}
                </ThemedText>
              )}
            </View>

            <View className="px-4 mt-6 mb-2">
              {store?.description
                ? renderCard(
                    <>
                      <ThemedText type="subtitle" className="mb-2">
                        About
                      </ThemedText>
                      <ThemedText className="opacity-80 leading-6">
                        {store.description}
                      </ThemedText>
                    </>
                  )
                : null}

              {store &&
                renderCard(
                  <>
                    <ThemedText type="subtitle" className="mb-4">
                      Store Info
                    </ThemedText>
                    <View className="flex-row items-start">
                      <Ionicons
                        name="location-outline"
                        size={20}
                        color={colors.tint}
                      />
                      <ThemedText className="flex-1 ml-3 opacity-80 leading-6">
                        {store.address}
                      </ThemedText>
                    </View>
                    <View className="flex-row items-start mt-4">
                      <Ionicons
                        name="time-outline"
                        size={20}
                        color={colors.tint}
                      />
                      <ThemedText className="flex-1 ml-3 opacity-80">
                        Opens {store.opening_time} · Closes {store.closing_time}
                      </ThemedText>
                    </View>
                  </>
                )}
            </View>
          </ScrollView>

          {store && (
            <View
              className="px-4 py-4 border-t"
              style={{ borderColor: colors.border }}
            >
              <TouchableOpacity
                onPress={() => router.push(`/vendor/${store.id}`)}
                className="rounded-xl items-center justify-center"
                style={{ backgroundColor: colors.tint, minHeight: 48 }}
                activeOpacity={0.8}
                accessibilityLabel={`View ${store.name}`}
              >
                <ThemedText className="text-white font-semibold">
                  View Store
                </ThemedText>
              </TouchableOpacity>
            </View>
          )}
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
      <ThemedView className="flex-1">
        {backButton}
        <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
          <View style={{ height: 140, backgroundColor: `${colors.tint}26` }} />

          <View className="items-center -mt-12 z-10">{renderAvatar()}</View>

          <View className="items-center px-6 mt-4">
            <ThemedText type="title" className="text-center">
              {fullName}
            </ThemedText>
            {memberSince && (
              <ThemedText className="text-sm opacity-60 mt-3">
                Member since {memberSince}
              </ThemedText>
            )}
          </View>

          <View className="px-4 mt-6 mb-2">
            {renderCard(
              <>
                <View className="flex-row items-center mb-4">
                  <View
                    className="items-center justify-center rounded-full mr-3"
                    style={{
                      width: 40,
                      height: 40,
                      backgroundColor: `${colors.tint}26`,
                    }}
                  >
                    <Ionicons
                      name="school-outline"
                      size={22}
                      color={colors.tint}
                    />
                  </View>
                  <ThemedText type="subtitle">Zaikuu Member</ThemedText>
                </View>
                <View className="flex-row items-center">
                  <Ionicons
                    name="calendar-outline"
                    size={20}
                    color={colors.tint}
                  />
                  <ThemedText className="flex-1 ml-3 opacity-80">
                    {memberSince
                      ? `Member since ${memberSince}`
                      : "Join date unavailable"}
                  </ThemedText>
                </View>
              </>
            )}
          </View>
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}

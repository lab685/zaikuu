import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Shimmer } from "@/components/ui/Skeleton/Shimmer";
import { useCurrentUser } from "@/hooks";
import { useStoreByUser, useUpdateStore } from "@/hooks/useStores";
import { DayOfWeek } from "@/models/enums";
import { DaySchedule } from "@/models/vendorModels";
import { showErrorToast, showSuccessToast } from "@/utils/toastUtils";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Switch,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "@/components/Common/AppKeyboardAvoidingView";

export default function OperatingHoursScreen() {
  const { data } = useCurrentUser();
  const user = data?.user;
  const { data: store, isLoading } = useStoreByUser(user?.user_id || "");
  const updateStoreMutation = useUpdateStore();

  const [schedule, setSchedule] = useState<DaySchedule[]>([
    {
      day: DayOfWeek.MONDAY,
      displayName: "Monday",
      isActive: true,
      openTime: "09:00",
      closeTime: "21:00",
    },
    {
      day: DayOfWeek.TUESDAY,
      displayName: "Tuesday",
      isActive: true,
      openTime: "09:00",
      closeTime: "21:00",
    },
    {
      day: DayOfWeek.WEDNESDAY,
      displayName: "Wednesday",
      isActive: true,
      openTime: "09:00",
      closeTime: "21:00",
    },
    {
      day: DayOfWeek.THURSDAY,
      displayName: "Thursday",
      isActive: true,
      openTime: "09:00",
      closeTime: "21:00",
    },
    {
      day: DayOfWeek.FRIDAY,
      displayName: "Friday",
      isActive: true,
      openTime: "09:00",
      closeTime: "21:00",
    },
    {
      day: DayOfWeek.SATURDAY,
      displayName: "Saturday",
      isActive: false,
      openTime: "10:00",
      closeTime: "20:00",
    },
    {
      day: DayOfWeek.SUNDAY,
      displayName: "Sunday",
      isActive: false,
      openTime: "10:00",
      closeTime: "20:00",
    },
  ]);

  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (store) {
      const updatedSchedule = schedule.map((daySchedule) => ({
        ...daySchedule,
        isActive: store.active_days.includes(daySchedule.day),
        openTime: store.opening_time,
        closeTime: store.closing_time,
      }));
      setSchedule(updatedSchedule);
    }
  }, [store]);

  const toggleDay = (dayIndex: number) => {
    const updatedSchedule = [...schedule];
    updatedSchedule[dayIndex].isActive = !updatedSchedule[dayIndex].isActive;
    setSchedule(updatedSchedule);
  };

  const updateTime = (
    dayIndex: number,
    timeType: "openTime" | "closeTime",
    time: string
  ) => {
    const updatedSchedule = [...schedule];
    updatedSchedule[dayIndex][timeType] = time;
    setSchedule(updatedSchedule);
  };

  const copyToAllDays = (dayIndex: number) => {
    const sourceDay = schedule[dayIndex];
    const updatedSchedule = schedule.map((day) => ({
      ...day,
      openTime: sourceDay.openTime,
      closeTime: sourceDay.closeTime,
    }));
    setSchedule(updatedSchedule);
  };

  const handleSave = async () => {
    if (!store) {
      showErrorToast("Error", "Store not found");
      return;
    }

    const activeDays = schedule
      .filter((day) => day.isActive)
      .map((day) => day.day);

    if (activeDays.length === 0) {
      showErrorToast("Error", "Please select at least one active day");
      return;
    }

    // For simplicity, we'll use the first active day's hours as the store hours
    const firstActiveDay = schedule.find((day) => day.isActive);
    if (!firstActiveDay) {
      showErrorToast("Error", "Please set operating hours");
      return;
    }

    try {
      await updateStoreMutation.mutateAsync({
        storeId: store.id,
        data: {
          active_days: activeDays,
          opening_time: firstActiveDay.openTime,
          closing_time: firstActiveDay.closeTime,
        },
      });
      showSuccessToast("Success", "Operating hours updated successfully");
      setIsEditing(false);
    } catch (error) {
      showErrorToast("Error", "Failed to update operating hours");
    }
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(":");
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  if (isLoading || store === undefined) {
    return (
      <ThemedView className="flex-1 p-4">
        <ThemedText className="text-lg font-semibold mb-4">
          Set Your Operating Hours
        </ThemedText>
        <ThemedText className="text-gray-600 dark:text-gray-400 mb-6">
          Configure when your store is open to receive orders from students.
        </ThemedText>
        <ScrollView className="flex-1" keyboardShouldPersistTaps="handled">
          <View className="gap-3">
            {Array.from({ length: 7 }, (_, index) => (
              <View
                key={index}
                className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 gap-3"
              >
                <View className="flex-row items-center justify-between">
                  <Shimmer width="40%" height={18} />
                  <Shimmer width={52} height={32} borderRadius={16} />
                </View>
                <View className="flex-row gap-4">
                  <View className="flex-1 gap-2">
                    <Shimmer width="60%" height={12} />
                    <Shimmer width="100%" height={44} />
                  </View>
                  <View className="flex-1 gap-2">
                    <Shimmer width="60%" height={12} />
                    <Shimmer width="100%" height={44} />
                  </View>
                </View>
              </View>
            ))}
          </View>
          {/* Save bar — mirrors the non-editing full-width action button. */}
          <View className="mt-4 mb-6">
            <Shimmer width="100%" height={44} borderRadius={8} />
          </View>
        </ScrollView>
      </ThemedView>
    );
  }

  if (store === null) {
    return (
      <ThemedView className="flex-1 justify-center items-center p-4">
        <Ionicons
          name="storefront-outline"
          size={64}
          className="text-gray-400 dark:text-gray-500 mb-4"
        />
        <ThemedText className="text-lg font-semibold mb-2 text-center">
          Store Setup Required
        </ThemedText>
        <ThemedText className="text-gray-600 dark:text-gray-400 text-center mb-6">
          Please complete your store information first before setting operating
          hours.
        </ThemedText>
        <TouchableOpacity
          onPress={() => router.push("/vendor/store-info")}
          className="bg-orange-500 px-6 py-3 rounded-lg"
          activeOpacity={0.8}
        >
          <ThemedText className="text-white font-semibold text-center">
            Setup Store Now
          </ThemedText>
        </TouchableOpacity>
      </ThemedView>
    );
  }

  return (
    <ThemedView className="flex-1">
      <KeyboardAvoidingView className="flex-1" behavior="padding">
        <ScrollView className="flex-1 p-4" keyboardShouldPersistTaps="handled">
          <ThemedText className="text-lg font-semibold mb-4">
            Set Your Operating Hours
          </ThemedText>
          <ThemedText className="text-gray-600 dark:text-gray-400 mb-6">
            Configure when your store is open to receive orders from students.
          </ThemedText>

          {schedule.map((daySchedule, index) => (
            <ThemedView
              key={daySchedule.day}
              className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 mb-3"
            >
              <ThemedView className="flex-row items-center justify-between mb-3">
                <ThemedText className="text-lg font-medium">
                  {daySchedule.displayName}
                </ThemedText>
                <Switch
                  value={daySchedule.isActive}
                  onValueChange={() => toggleDay(index)}
                  disabled={!isEditing}
                />
              </ThemedView>

              {daySchedule.isActive && (
                <ThemedView>
                  <ThemedView className="flex-row items-center gap-x-4 mb-3">
                    <ThemedView className="flex-1">
                      <ThemedText className="text-sm font-medium mb-2">
                        Opening Time
                      </ThemedText>
                      <TextInput
                        value={daySchedule.openTime}
                        onChangeText={(time) =>
                          updateTime(index, "openTime", time)
                        }
                        placeholder="09:00"
                        className="bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-gray-900 dark:text-white"
                        editable={isEditing}
                      />
                      {!isEditing && (
                        <ThemedText className="text-xs text-gray-500 mt-1">
                          {formatTime(daySchedule.openTime)}
                        </ThemedText>
                      )}
                    </ThemedView>

                    <ThemedView className="flex-1">
                      <ThemedText className="text-sm font-medium mb-2">
                        Closing Time
                      </ThemedText>
                      <TextInput
                        value={daySchedule.closeTime}
                        onChangeText={(time) =>
                          updateTime(index, "closeTime", time)
                        }
                        placeholder="21:00"
                        className="bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-gray-900 dark:text-white"
                        editable={isEditing}
                      />
                      {!isEditing && (
                        <ThemedText className="text-xs text-gray-500 mt-1">
                          {formatTime(daySchedule.closeTime)}
                        </ThemedText>
                      )}
                    </ThemedView>
                  </ThemedView>

                  {isEditing && (
                    <Pressable
                      onPress={() => copyToAllDays(index)}
                      className="bg-orange-100 dark:bg-orange-900/30 px-3 py-2 rounded-lg"
                    >
                      <ThemedText className="text-orange-600 dark:text-orange-400 text-sm text-center">
                        Copy to All Days
                      </ThemedText>
                    </Pressable>
                  )}
                </ThemedView>
              )}
            </ThemedView>
          ))}

          {/* Quick Setup Options */}
          {isEditing && (
            <ThemedView className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg mb-6">
              <ThemedText className="font-semibold mb-3 text-orange-800 dark:text-orange-200">
                Quick Setup
              </ThemedText>
              <ThemedView className="flex-row gap-x-2">
                <Pressable
                  onPress={() => {
                    const weekdaySchedule = schedule.map((day, index) => ({
                      ...day,
                      isActive: index < 5, // Monday to Friday
                      openTime: "09:00",
                      closeTime: "17:00",
                    }));
                    setSchedule(weekdaySchedule);
                  }}
                  className="flex-1 bg-orange-500 py-2 px-3 rounded-lg"
                >
                  <ThemedText className="text-white text-sm text-center">
                    Weekdays Only
                  </ThemedText>
                </Pressable>
                <Pressable
                  onPress={() => {
                    const allDaysSchedule = schedule.map((day) => ({
                      ...day,
                      isActive: true,
                      openTime: "08:00",
                      closeTime: "22:00",
                    }));
                    setSchedule(allDaysSchedule);
                  }}
                  className="flex-1 bg-green-500 py-2 px-3 rounded-lg"
                >
                  <ThemedText className="text-white text-sm text-center">
                    All Days
                  </ThemedText>
                </Pressable>
              </ThemedView>
            </ThemedView>
          )}

          {/* Action Buttons */}
          <ThemedView className="flex-row gap-x-3 mt-4 mb-6">
            {!isEditing ? (
              <Pressable
                onPress={() => setIsEditing(true)}
                className="flex-1 bg-orange-500 py-3 rounded-lg"
              >
                <ThemedText className="text-white font-semibold text-center">
                  Edit Hours
                </ThemedText>
              </Pressable>
            ) : (
              <>
                <Pressable
                  onPress={() => {
                    setIsEditing(false);
                    // Reset to original values
                    if (store) {
                      const resetSchedule = schedule.map((daySchedule) => ({
                        ...daySchedule,
                        isActive: store.active_days.includes(daySchedule.day),
                        openTime: store.opening_time,
                        closeTime: store.closing_time,
                      }));
                      setSchedule(resetSchedule);
                    }
                  }}
                  className="flex-1 bg-gray-500 py-3 rounded-lg"
                >
                  <ThemedText className="text-white font-semibold text-center">
                    Cancel
                  </ThemedText>
                </Pressable>
                <Pressable
                  onPress={handleSave}
                  className="flex-1 bg-green-500 py-3 rounded-lg"
                  disabled={updateStoreMutation.isPending}
                >
                  {updateStoreMutation.isPending ? (
                    <ActivityIndicator size="small" color="white" />
                  ) : (
                    <ThemedText className="text-white font-semibold text-center">
                      Save Hours
                    </ThemedText>
                  )}
                </Pressable>
              </>
            )}
          </ThemedView>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

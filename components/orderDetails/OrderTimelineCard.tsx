// OrderTimelineCard.tsx
import { useThemeColor } from "@/hooks/useThemeColor";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, View } from "react-native";

interface TimelineEvent {
  label: string;
  date: string;
  time: string;
}

interface OrderTimelineCardProps {
  events: TimelineEvent[];
}

export const OrderTimelineCard: React.FC<OrderTimelineCardProps> = ({
  events,
}) => {
  const surfaceColor = useThemeColor({}, "background");
  const textPrimary = useThemeColor({}, "text");
  const textSecondary = useThemeColor({}, "secondary");
  const borderColor = useThemeColor(
    { light: "#FED7AA", dark: "#374151" },
    "border"
  );

  const getTimelineIcon = (index: number) => {
    if (index === 0) return "checkmark-circle";
    if (index === 1) return "hourglass";
    return "ellipse-outline";
  };

  const getStatusConfig = (index: number) => {
    if (index === 0)
      return {
        status: "Completed",
        iconBg: "#10B981",
        iconColor: "white",
        statusBg: "#D1FAE5",
        statusText: "#047857",
        cardColor: "#10B981",
        bgOpacity: "rgba(16, 185, 129, 0.1)",
      };
    if (index === 1)
      return {
        status: "In Progress",
        iconBg: "#F59E0B",
        iconColor: "white",
        statusBg: "#FEF3C7",
        statusText: "#D97706",
        cardColor: "#F59E0B",
        bgOpacity: "rgba(245, 158, 11, 0.1)",
      };
    return {
      status: "Pending",
      iconBg: "#6B7280",
      iconColor: "white",
      statusBg: "#F3F4F6",
      statusText: "#4B5563",
      cardColor: "#9CA3AF",
      bgOpacity: "rgba(156, 163, 175, 0.1)",
    };
  };

  const completedCount = events.filter((_, index) => index === 0).length;
  const progressPercentage = Math.round((completedCount / events.length) * 100);

  return (
    <View
      className="rounded-3xl shadow-lg border overflow-hidden"
      style={{
        backgroundColor: surfaceColor,
        borderColor: borderColor,
      }}
    >
      {/* Header */}
      <View
        className="rounded-t-3xl p-6 pb-4"
        style={{ backgroundColor: "rgba(251,146,60,0.1)" }}
      >
        <View className="flex-row items-center justify-between mb-4">
          <View className="flex-row items-center">
            <View className="w-12 h-12 bg-orange-100 rounded-2xl items-center justify-center mr-4 shadow-sm">
              <Ionicons name="time" size={20} color="#EA580C" />
            </View>
            <View>
              <Text
                className="text-xl font-bold"
                style={{ color: textPrimary }}
              >
                Order Timeline
              </Text>
              <Text className="text-sm mt-1" style={{ color: textSecondary }}>
                Track your order progress
              </Text>
            </View>
          </View>
          <View className="bg-orange-600 rounded-full px-4 py-2">
            <Text className="text-white font-bold text-xs">
              {events.length} Steps
            </Text>
          </View>
        </View>
      </View>

      {/* Timeline Items */}
      <View className="px-6">
        {events.map((event, index) => {
          const config = getStatusConfig(index);
          const isLast = index === events.length - 1;

          return (
            <View
              key={index}
              className="py-4 border-b"
              style={{ borderBottomColor: borderColor }}
            >
              <View className="flex-row items-center justify-between">
                {/* Left side: Event info */}
                <View className="flex-row items-center flex-1">
                  <View
                    className="w-10 h-10 rounded-xl items-center justify-center mr-3"
                    style={{ backgroundColor: config.bgOpacity }}
                  >
                    <Ionicons
                      name={getTimelineIcon(index) as any}
                      size={16}
                      color={config.cardColor}
                    />
                  </View>
                  <View className="flex-1">
                    <Text
                      className="text-base font-medium"
                      style={{ color: textPrimary }}
                    >
                      {event.label}
                    </Text>
                    <View className="flex-row items-center mt-1">
                      <Ionicons
                        name="calendar-outline"
                        size={12}
                        color={textSecondary}
                      />
                      <Text
                        className="text-xs ml-1 mr-3"
                        style={{ color: textSecondary }}
                      >
                        {event.date}
                      </Text>
                      <Ionicons
                        name="time-outline"
                        size={12}
                        color={textSecondary}
                      />
                      <Text
                        className="text-xs ml-1"
                        style={{ color: textSecondary }}
                      >
                        {event.time}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Right side: Status badge */}
                <View
                  className="rounded-lg px-3 py-2"
                  style={{ backgroundColor: config.statusBg }}
                >
                  <Text
                    className="text-sm font-bold"
                    style={{ color: config.statusText }}
                  >
                    {config.status}
                  </Text>
                </View>
              </View>

              {/* Timeline connector */}
              {!isLast && (
                <View className="flex-row">
                  <View className="w-10 items-center">
                    <View
                      className="w-0.5 h-4 mt-2"
                      style={{
                        backgroundColor:
                          index === 0 ? config.cardColor : "#E5E7EB",
                        opacity: 0.4,
                      }}
                    />
                  </View>
                </View>
              )}
            </View>
          );
        })}
      </View>

      <View
        className="rounded-b-3xl p-6 shadow-md"
        style={{ backgroundColor: surfaceColor }}
      >
        <View className="flex-row justify-between items-center">
          {/* Left side: progress info */}
          <View className="flex-row items-center">
            <View>
              <Text
                className="text-xl font-bold"
                style={{ color: textPrimary }}
              >
                Progress Status
              </Text>
              <Text className="text-sm mt-1" style={{ color: textSecondary }}>
                {completedCount} of {events.length} steps completed
              </Text>
            </View>
          </View>

          {/* Right side: progress indicator */}
          <View className="flex-row items-center bg-gray-100 rounded-2xl px-5 py-3 shadow-sm">
            <Ionicons name="trending-up" size={22} color="#10B981" />
            <Text className="text-2xl font-bold ml-2 text-gray-800">
              {progressPercentage}%
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

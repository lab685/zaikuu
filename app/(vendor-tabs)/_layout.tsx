import { HapticTab } from "@/components/HapticTab";
import { NavigationGuard } from "@/components/NavigationGuard";
import NotificationBadge from "@/components/NotificationBadge";
import { StaticBottomTabIcon } from "@/components/StaticBottomTabIcon";
import TabBarBackground from "@/components/ui/TabBarBackground";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { UserType } from "@/models/common";
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import React from "react";
import { Platform } from "react-native";
import { View } from "react-native-animatable";

export default function VendorTabLayout() {
  const colorScheme = useColorScheme();
  const themeColors = Colors[colorScheme ?? "light"];

  return (
    <NavigationGuard requireAuth={true} allowedRoles={[UserType.VENDOR]}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarButton: HapticTab,
          tabBarBackground: TabBarBackground,
          tabBarActiveTintColor: themeColors.tint,
          tabBarInactiveTintColor: themeColors.tabIconDefault,
          tabBarStyle: Platform.select({
            ios: {
              position: "absolute",
              borderTopWidth: 0,
              backgroundColor: "transparent",
            },
            default: {
              borderTopWidth: 0,
              elevation: 4,
              backgroundColor: themeColors.background,
            },
          }),
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: "600",
          },
        }}
      >
        <Tabs.Screen
          name="dashboard"
          options={{
            title: "Dashboard",
            tabBarIcon: ({ color, focused }) => (
              <StaticBottomTabIcon focused={focused}>
                <View className="relative">
                  <Ionicons
                    name={focused ? "analytics" : "analytics-outline"}
                    color={color}
                    size={24}
                  />
                  <View className="absolute -top-2 -right-2">
                    <NotificationBadge size="small" />
                  </View>
                </View>
              </StaticBottomTabIcon>
            ),
          }}
        />
        <Tabs.Screen
          name="menu"
          options={{
            title: "Menu",
            tabBarIcon: ({ color, focused }) => (
              <StaticBottomTabIcon focused={focused}>
                <Ionicons
                  name={focused ? "restaurant" : "restaurant-outline"}
                  color={color}
                  size={24}
                />
              </StaticBottomTabIcon>
            ),
          }}
        />
        <Tabs.Screen
          name="orders"
          options={{
            title: "Orders",
            tabBarIcon: ({ color, focused }) => (
              <StaticBottomTabIcon focused={focused}>
                <Ionicons
                  name={focused ? "list" : "list-outline"}
                  color={color}
                  size={24}
                />
              </StaticBottomTabIcon>
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: "Profile",
            tabBarIcon: ({ color, focused }) => (
              <StaticBottomTabIcon focused={focused}>
                <Ionicons
                  name={focused ? "storefront" : "storefront-outline"}
                  color={color}
                  size={24}
                />
              </StaticBottomTabIcon>
            ),
          }}
        />
      </Tabs>
    </NavigationGuard>
  );
}

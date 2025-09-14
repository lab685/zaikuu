import { AnimatedTabIcon } from "@/components/AnimatedBottomTabIcon";
import { HapticTab } from "@/components/HapticTab";
import { NavigationGuard } from "@/components/NavigationGuard";
import TabBarBackground from "@/components/ui/TabBarBackground";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { UserType } from "@/models/common";
import { Tabs } from "expo-router";
import React from "react";
import { Platform } from "react-native";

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
              <AnimatedTabIcon
                name={focused ? "analytics" : "analytics-outline"}
                color={color}
                focused={focused}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="menu"
          options={{
            title: "Menu",
            tabBarIcon: ({ color, focused }) => (
              <AnimatedTabIcon
                name={focused ? "restaurant" : "restaurant-outline"}
                color={color}
                focused={focused}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="orders"
          options={{
            title: "Orders",
            tabBarIcon: ({ color, focused }) => (
              <AnimatedTabIcon
                name={focused ? "list" : "list-outline"}
                color={color}
                focused={focused}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: "Profile",
            tabBarIcon: ({ color, focused }) => (
              <AnimatedTabIcon
                name={focused ? "storefront" : "storefront-outline"}
                color={color}
                focused={focused}
              />
            ),
          }}
        />
      </Tabs>
    </NavigationGuard>
  );
}

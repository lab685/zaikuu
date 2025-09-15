import { HapticTab } from "@/components/HapticTab";
import { NavigationGuard } from "@/components/NavigationGuard";
import NotificationBadge from "@/components/NotificationBadge";
import { StaticBottomTabIcon } from "@/components/StaticBottomTabIcon";
import TabBarBackground from "@/components/ui/TabBarBackground";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { UserType } from "@/models";
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import React from "react";
import { Platform, View } from "react-native";

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const themeColors = Colors[colorScheme ?? "light"];

  return (
    <NavigationGuard requireAuth={true} allowedRoles={[UserType.STUDENT]}>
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
          name="index"
          options={{
            title: "Home",
            tabBarIcon: ({ color, focused }) => (
              <StaticBottomTabIcon focused={focused}>
                <Ionicons
                  name={focused ? "home" : "home-outline"}
                  color={color}
                  size={24}
                />
              </StaticBottomTabIcon>
            ),
          }}
        />
        <Tabs.Screen
          name="explore"
          options={{
            title: "Explore",
            tabBarIcon: ({ color, focused }) => (
              <StaticBottomTabIcon focused={focused}>
                <Ionicons
                  name={focused ? "compass" : "compass-outline"}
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
                <View className="relative">
                  <Ionicons
                    name={focused ? "person" : "person-outline"}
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
      </Tabs>
    </NavigationGuard>
  );
}

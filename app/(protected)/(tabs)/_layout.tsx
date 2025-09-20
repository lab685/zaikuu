import { HapticTab } from "@/components/shared/HapticTab";
import { StaticBottomTabIcon } from "@/components/shared/StaticBottomTabIcon";
import TabBarBackground from "@/components/shared/TabBarBackground";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/theme/useColorScheme";
import { useUserById } from "@/hooks/useUser";
import { Role } from "@/models/userModel";
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import React from "react";
import { Platform, View } from "react-native";

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const themeColors = Colors[colorScheme ?? "light"];
  const { data: user } = useUserById();

  return (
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
        redirect={user?.role !== Role.STUDENT}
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
        redirect={user?.role !== Role.STUDENT}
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
        redirect={user?.role !== Role.STUDENT}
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
        name="vendorOrders"
        redirect={user?.role !== Role.VENDOR}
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
        name="menu"
        redirect={user?.role !== Role.VENDOR}
        options={{
          title: "Menu",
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
        name="store-info"
        redirect={user?.role !== Role.VENDOR}
        options={{
          title: "Store",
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
              </View>
            </StaticBottomTabIcon>
          ),
        }}
      />
    </Tabs>
  );
}

import { getMenuOptions } from "@/helpers/profileHelpers";
import React from "react";
import { View } from "react-native";
import { MenuOptionItem } from "./MenuOptionItem";

interface MenuOptionsListProps {
  isAuthenticated: boolean;
}

export function MenuOptionsList({ isAuthenticated }: MenuOptionsListProps) {
  const menuOptions = getMenuOptions(isAuthenticated);

  return (
    <View className="px-4">
      {menuOptions.map((option) => (
        <MenuOptionItem
          key={option.id}
          option={option}
          isAuthenticated={isAuthenticated}
        />
      ))}
    </View>
  );
}

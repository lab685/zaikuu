import { ThemedText } from "@/components/ThemedText";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Control, Controller, FieldError } from "react-hook-form";
import { TextInput, TouchableOpacity, View } from "react-native";

interface FormInputProps {
  control: Control<any>;
  name: string;
  label: string;
  placeholder?: string;
  icon?: string;
  keyboardType?: "default" | "email-address" | "phone-pad" | "numeric";
  secureTextEntry?: boolean;
  error?: FieldError;
  autoComplete?: string;
  className?: string;
}

export default function FormInput({
  control,
  name,
  label,
  placeholder,
  icon,
  keyboardType = "default",
  secureTextEntry = false,
  error,
  autoComplete,
  className = "",
}: FormInputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const isPasswordField = secureTextEntry;
  const actualSecureEntry = secureTextEntry && !showPassword;

  return (
    <View className={`mb-4 ${className}`}>
      <ThemedText
        className="mb-2 font-medium"
        style={{ color: colors.onSurface }}
      >
        {label}
      </ThemedText>
      <View
        className={`rounded-2xl px-4 py-4 flex-row items-center border ${
          error ? "border-red-500" : "border-gray-300 dark:border-gray-600"
        }`}
        style={{
          backgroundColor: colors.card,
          gap: 12,
        }}
      >
        {icon && <Ionicons name={icon as any} size={20} color={colors.icon} />}
        <Controller
          control={control}
          name={name}
          render={({ field: { onChange, value } }) => (
            <View className="flex-1 flex-row items-center">
              <TextInput
                value={value}
                onChangeText={onChange}
                placeholder={placeholder || label}
                placeholderTextColor={colors.icon}
                keyboardType={keyboardType}
                secureTextEntry={actualSecureEntry}
                autoComplete={autoComplete as any}
                className="flex-1 text-base"
                style={{ color: colors.text }}
              />
              {isPasswordField && (
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  className="p-1"
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons
                    name={showPassword ? "eye-off" : "eye"}
                    size={22}
                    color={colors.icon}
                  />
                </TouchableOpacity>
              )}
            </View>
          )}
        />
      </View>
      {error && (
        <ThemedText className="text-red-500 mt-1 text-sm">
          {error.message}
        </ThemedText>
      )}
    </View>
  );
}

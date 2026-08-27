import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import React, { useEffect } from "react";
import { TextInput, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";

interface SearchBarProps {
  value: string;
  /** Called with the debounced input when debounceMs is set, otherwise immediately */
  onChangeText: (text: string) => void;
  placeholder?: string;
  onSubmit?: () => void;
  /** Debounce delay in ms; omit for immediate updates */
  debounceMs?: number;
  className?: string;
}

export function SearchBar({
  value,
  onChangeText,
  placeholder = "Search...",
  onSubmit,
  debounceMs,
  className = "",
}: SearchBarProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const [input, setInput] = React.useState(value);
  const debouncedInput = useDebouncedValue(input, debounceMs ?? 0);

  useEffect(() => {
    if (debounceMs && debouncedInput !== value) {
      onChangeText(debouncedInput);
    }
  }, [debouncedInput]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keep the visible input in sync when the parent resets/clears `value`
  useEffect(() => {
    if (!debounceMs) return;
    if (value === "" && input !== "") {
      setInput("");
    }
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleChange = (text: string) => {
    setInput(text);
    if (!debounceMs) {
      onChangeText(text);
    }
  };

  const handleClear = () => {
    handleChange("");
    onSubmit?.();
  };

  return (
    <View
      className={`flex-row items-center bg-gray-100 dark:bg-gray-800 rounded-2xl px-4 py-3 ${className}`}
    >
      <Ionicons name="search-outline" size={20} color={colors.icon} />
      <TextInput
        value={input}
        onChangeText={handleChange}
        placeholder={placeholder}
        placeholderTextColor={colors.icon}
        className="flex-1 ml-3 text-base"
        style={{ color: colors.text }}
        onSubmitEditing={onSubmit}
        returnKeyType="search"
      />
      {input.length > 0 && (
        <TouchableOpacity onPress={handleClear} hitSlop={8}>
          <Ionicons name="close-circle" size={20} color={colors.icon} />
        </TouchableOpacity>
      )}
    </View>
  );
}

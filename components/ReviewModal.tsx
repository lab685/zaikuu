import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

interface ReviewModalProps {
    visible: boolean;
    onClose: () => void;
    onSubmit: () => void;
    rating: number | null;
    setRating: (rating: number) => void;
    reviewText: string;
    setReviewText: (text: string) => void;
    isSubmitting: boolean;
    isEditing: boolean;
}

export function ReviewModal({
    visible,
    onClose,
    onSubmit,
    rating,
    setRating,
    reviewText,
    setReviewText,
    isSubmitting,
    isEditing,
}: ReviewModalProps) {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? "light"];

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={onClose}
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={{ flex: 1 }}
            >
                <TouchableOpacity
                    activeOpacity={1}
                    onPress={onClose}
                    style={{
                        flex: 1,
                        justifyContent: "flex-end",
                        backgroundColor: "rgba(0,0,0,0.5)",
                    }}
                >
                    <TouchableOpacity
                        activeOpacity={1}
                        onPress={(e) => e.stopPropagation()}
                    >
                        <ThemedView className="bg-white dark:bg-gray-900 rounded-t-3xl">
                            <ScrollView
                                className="p-6"
                                showsVerticalScrollIndicator={false}
                                keyboardShouldPersistTaps="handled"
                                bounces={false}
                            >
                                <View className="flex-row justify-between items-center mb-6">
                                    <ThemedText type="subtitle">
                                        {isEditing ? "Edit Your Review" : "Write a Review"}
                                    </ThemedText>
                                    <TouchableOpacity onPress={onClose}>
                                        <Ionicons name="close" size={24} color={colors.text} />
                                    </TouchableOpacity>
                                </View>

                                {/* Rating Selection */}
                                <View className="mb-6">
                                    <ThemedText className="mb-3 font-medium">
                                        Rate your experience (0-10) *
                                    </ThemedText>
                                    <View className="flex-row flex-wrap gap-2">
                                        {[...Array(11)].map((_, i) => (
                                            <TouchableOpacity
                                                key={i}
                                                onPress={() => setRating(i)}
                                                className={`w-12 h-12 rounded-full items-center justify-center border-2 ${rating === i
                                                        ? "bg-primary-500 border-primary-500"
                                                        : "border-gray-300 dark:border-gray-600"
                                                    }`}
                                            >
                                                <ThemedText
                                                    className={`font-semibold ${rating === i ? "text-white" : ""
                                                        }`}
                                                >
                                                    {i}
                                                </ThemedText>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                </View>

                                {/* Review Text */}
                                <View className="mb-6">
                                    <ThemedText className="mb-2 font-medium">
                                        Share your thoughts (optional)
                                    </ThemedText>
                                    <TextInput
                                        value={reviewText}
                                        onChangeText={setReviewText}
                                        placeholder="Tell others about your experience..."
                                        placeholderTextColor={colors.text + "80"}
                                        multiline
                                        numberOfLines={4}
                                        className="border border-gray-300 dark:border-gray-600 rounded-xl p-4 text-base"
                                        style={{
                                            color: colors.text,
                                            minHeight: 100,
                                            textAlignVertical: "top",
                                        }}
                                    />
                                </View>

                                {/* Submit Button */}
                                <TouchableOpacity
                                    onPress={onSubmit}
                                    disabled={isSubmitting}
                                    className={`py-4 rounded-2xl mb-6 ${isSubmitting ? "bg-gray-400" : "bg-primary-500"
                                        }`}
                                >
                                    {isSubmitting ? (
                                        <ActivityIndicator color="white" />
                                    ) : (
                                        <ThemedText className="text-white text-center font-semibold">
                                            {isEditing ? "Update Review" : "Submit Review"}
                                        </ThemedText>
                                    )}
                                </TouchableOpacity>
                            </ScrollView>
                        </ThemedView>
                    </TouchableOpacity>
                </TouchableOpacity>
            </KeyboardAvoidingView>
        </Modal>
    );
}

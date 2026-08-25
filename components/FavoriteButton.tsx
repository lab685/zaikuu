import { useCurrentUser } from "@/hooks";
import {
  useAddFavorite,
  useIsFavorited,
  useRemoveFavorite,
} from "@/hooks/useUsers";
import { showErrorToast, showSuccessToast } from "@/utils/toastUtils";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { ActivityIndicator, TouchableOpacity } from "react-native";

interface FavoriteButtonProps {
  storeId?: string;
  productId?: string;
  size?: number;
  iconColor?: string;
  activeColor?: string;
}

export function FavoriteButton({
  storeId,
  productId,
  size = 24,
  iconColor = "#64748B",
  activeColor = "#EF4444",
}: FavoriteButtonProps) {
  const { data } = useCurrentUser();
  const user = data?.user;

  // Debugging: Log when neither ID is provided
  React.useEffect(() => {
    if (!storeId && !productId) {
      console.warn("FavoriteButton rendered without storeId or productId", {
        storeId,
        productId,
      });
    }
  }, [storeId, productId]);

  const { data: isFavorited, isLoading: checkingFavorite } = useIsFavorited(
    user?.user_id || "",
    storeId,
    productId
  );

  const addFavoriteMutation = useAddFavorite();
  const removeFavoriteMutation = useRemoveFavorite();

  const handleToggleFavorite = async (e: any) => {
    e.stopPropagation();

    if (!user) {
      showErrorToast("Login Required", "Please log in to add favorites");
      router.push("/auth/login");
      return;
    }

    // Validate that we have either storeId or productId
    if (!storeId && !productId) {
      console.error("FavoriteButton: Neither storeId nor productId provided");
      showErrorToast("Error", "Invalid favorite configuration");
      return;
    }

    try {
      if (isFavorited?.is_favorited && isFavorited?.favorite_id) {
        await removeFavoriteMutation.mutateAsync({
          favoriteId: isFavorited.favorite_id,
          userId: user.user_id,
          storeId,
          productId,
        });
        showSuccessToast("Removed", "Removed from favorites");
      } else {
        // Create data object with only the required fields
        const data: any = {};
        if (storeId) data.store_id = storeId;
        if (productId) data.product_id = productId;

        await addFavoriteMutation.mutateAsync({
          userId: user.user_id,
          data,
        });
        showSuccessToast("Added", "Added to favorites!");
      }
    } catch (error: any) {
      // Handle duplicate favorite error (409 conflict)
      if (
        error?.code === "23505" ||
        error?.message?.includes("duplicate") ||
        error?.message?.includes("409")
      ) {
        showSuccessToast(
          "Already Added",
          "This item is already in your favorites"
        );
      } else {
        console.error("Favorite toggle error:", error);
        showErrorToast("Error", "Failed to update favorites");
      }
    }
  };

  const isLoading =
    addFavoriteMutation.isPending || removeFavoriteMutation.isPending;

  if (checkingFavorite) {
    return (
      <TouchableOpacity
        onPress={(e) => e.stopPropagation()}
        className="p-2"
        activeOpacity={0.7}
      >
        <ActivityIndicator size="small" color={iconColor} />
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={handleToggleFavorite}
      className="p-2"
      activeOpacity={0.7}
      disabled={isLoading}
    >
      {isLoading ? (
        <ActivityIndicator size="small" color={activeColor} />
      ) : (
        <Ionicons
          name={isFavorited?.is_favorited ? "heart" : "heart-outline"}
          size={size}
          color={isFavorited?.is_favorited ? activeColor : iconColor}
        />
      )}
    </TouchableOpacity>
  );
}

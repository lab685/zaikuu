import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import {
  addToFavorites,
  removeFavorite,
  userFavorites,
} from "@/clients/favouritesClient";
import Toast from "react-native-toast-message";

export function useFavoritesByUserId() {
  return useQuery({
    queryKey: ["favourites"],
    queryFn: userFavorites,
  });
}

export function useAddToFavorites() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ productId }: { productId: string }) =>
      addToFavorites(productId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favourites"] });
      Toast.show({
        type: "success",
        text1: "Success",
        text2: "Added to favorites!",
      });
    },
    onError: (error) => {
      console.error("Favorite add error:", error);
      Toast.show({
        type: "error",
        text1: "Something went wrong",
      });
    },
  });
}

export function useRemoveFavorite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ productId }: { productId: string }) =>
      removeFavorite(productId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favourites"] });
      Toast.show({
        type: "success",
        text1: "Success",
        text2: "Removed from favorites!",
      });
    },
    onError: (error) => {
      console.error("Favorite remove error:", error);
      Toast.show({
        type: "error",
        text1: "Something went wrong",
      });
    },
  });
}

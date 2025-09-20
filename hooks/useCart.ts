import { getCartItems, addToCart, removeFromCart, clearCart, updateQuantity } from "@/lib/cartHelpers";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useGetCartItems = () => {
  return useQuery({
    queryKey: ["cartItems"],
    queryFn: async () => {
      const cartItems = await getCartItems();
      return cartItems;
    },
  });
};

export const useAddToCart = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: any) => addToCart(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cartItems"] });
    },
    onError: (error) => {
      console.error("Error adding to cart:", error);
    },
  });
};

export const useRemoveFromCart = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (itemId: string) => removeFromCart(itemId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cartItems"] });
    },
    onError: (error) => {
      console.error("Error removing from cart:", error);
    },
  });
};

export const useClearCart = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => clearCart(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cartItems"] });
    },
    onError: (error) => {
      console.error("Error clearing cart:", error);
    },
  });
};

export const useUpdateQuantity = () => {
  const queryClient = useQueryClient(); // Import the queryClient from the react-query library

  return useMutation({
    mutationFn: ({ itemId, quantity }: { itemId: string; quantity: number }) =>
      updateQuantity(itemId, quantity),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cartItems"] });
    },
    onError: (error) => {
      console.error("Error updating quantity:", error);
    },
  });
};

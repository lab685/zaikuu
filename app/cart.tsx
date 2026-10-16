import {
  CartEmptyState,
  CartHeader,
  CartItem,
  CartLoadingState,
  CartOrderSummary,
  CartSignInPrompt,
  CartUnavailableItemsNotice,
} from "@/components/Cart";
import { ThemedView } from "@/components/ThemedView";
import {
  useCart,
  useClearCart,
  useCurrentUser,
  useRemoveCartItem,
  useUpdateCartItem,
  useUserCarts,
} from "@/hooks";
import { CartItemResponse } from "@/models/cartModels";
import { showErrorToast, showSuccessToast } from "@/utils/toastUtils";
import { router } from "expo-router";
import React from "react";
import { Alert, FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function CartScreen() {
  const { data, isLoading: userLoading } = useCurrentUser();
  const user = data?.user;

  const { data: userCarts, isLoading: cartsLoading } = useUserCarts(
    user?.user_id || ""
  );
  const { data: cartData, isLoading: loadingCartData } = useCart(
    userCarts?.active_carts && userCarts?.active_carts.length > 0
      ? userCarts?.active_carts[0].cart_id
      : undefined
  );
  const { mutateAsync: updateCartItem, isPending: isUpdating } =
    useUpdateCartItem();
  const { mutateAsync: removeCartItem, isPending: isRemoving } =
    useRemoveCartItem();
  const { mutateAsync: clearCart, isPending: isClearing } = useClearCart();

  const cartItems = cartData?.items || [];
  const isProcessing = isUpdating || isRemoving || isClearing;

  const updateQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) {
      removeItem(itemId);
      return;
    }

    try {
      await updateCartItem({
        itemId,
        request: { quantity: newQuantity },
      });
      showSuccessToast("Updated", "Item quantity updated");
    } catch {
      showErrorToast("Error", "Failed to update item quantity");
    }
  };

  const removeItem = (itemId: string) => {
    Alert.alert(
      "Remove Item",
      "Are you sure you want to remove this item from your cart?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              await removeCartItem(itemId);
              showSuccessToast("Success", "Item removed from cart");
            } catch {
              showErrorToast("Error", "Failed to remove item");
            }
          },
        },
      ]
    );
  };

  const clearAllCarts = () => {
    Alert.alert(
      "Clear Cart",
      "Are you sure you want to remove all items from your cart?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear",
          style: "destructive",
          onPress: async () => {
            try {
              if (userCarts?.active_carts) {
                for (const cart of userCarts.active_carts) {
                  await clearCart(cart.cart_id);
                }
              }
              showSuccessToast("Success", "Cart cleared");
            } catch {
              showErrorToast("Error", "Failed to clear cart");
            }
          },
        },
      ]
    );
  };

  // Customizations are chosen on the product page, so the card only opens
  // it — nothing about them is editable here.
  // Carrying the cart item lets the product page pre-select what is already
  // chosen and update that line instead of adding a duplicate.
  const openProduct = (item: CartItemResponse) => {
    router.push({
      pathname: "/product/[id]",
      params: {
        id: item.product_id,
        cartItemId: item.id,
        cartItemQuantity: String(item.quantity),
        cartItemCustomizations: item.special_instructions ?? "",
      },
    });
  };

  const availableItems = cartItems.filter((item) => item.is_available);
  const unavailableItems = cartItems.filter((item) => !item.is_available);

  const subtotal = availableItems.reduce(
    (sum, item) =>
      sum +
      Number(
        item?.item_total ??
          (item?.discounted_price ?? 0) * (item?.quantity ?? 1)
      ),
    0
  );
  const deliveryFee = subtotal > 0 && subtotal < 500 ? 50 : 0;
  const tax = subtotal * 0.05;
  const total = subtotal + deliveryFee + tax;

  const handleCheckout = () => {
    if (availableItems.length === 0) {
      showErrorToast("Error", "No available items in cart");
      return;
    }

    // Navigate to checkout with cart data
    router.push({
      pathname: "/checkout",
      params: {
        cartId: JSON.stringify(cartData?.id),
        total: total.toString(),
      },
    });
  };

  const renderCartItem = ({ item }: { item: CartItemResponse }) => (
    <CartItem
      item={item}
      onUpdateQuantity={updateQuantity}
      onRemoveItem={removeItem}
      onPress={openProduct}
      storeName={cartData?.store?.name}
    />
  );

  // Show loading state while fetching user data
  if (userLoading || cartsLoading || loadingCartData) {
    return <CartLoadingState />;
  }

  // Show sign in prompt if user is not authenticated
  if (!user) {
    return <CartSignInPrompt />;
  }

  return (
    <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
      <ThemedView className="flex-1">
        <CartHeader itemCount={cartItems.length} onClearAll={clearAllCarts} />

        {cartItems.length === 0 ? (
          <CartEmptyState />
        ) : (
          <>
            <FlatList
              data={cartItems}
              renderItem={renderCartItem}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ padding: 16 }}
              showsVerticalScrollIndicator={false}
              ListFooterComponent={
                <CartUnavailableItemsNotice
                  unavailableItemsCount={unavailableItems.length}
                />
              }
            />

            <CartOrderSummary
              availableItemsCount={availableItems.length}
              subtotal={subtotal}
              deliveryFee={deliveryFee}
              tax={tax}
              total={total}
              isLoading={isProcessing}
              onCheckout={handleCheckout}
            />
          </>
        )}
      </ThemedView>
    </SafeAreaView>
  );
}

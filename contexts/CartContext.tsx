// ==================================================================
// CART CONTEXT
// ==================================================================

import { useCurrentUser } from "@/hooks";
import { useUserCarts } from "@/hooks/useCart";
import React, { createContext, useContext, useEffect, useState } from "react";

interface CartContextType {
  cartCount: number;
  totalAmount: number;
  hasActiveCart: boolean;
  isLoading: boolean;
  refreshCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { data: currentUser } = useCurrentUser();
  const user = currentUser?.user;
  const userId = user?.user_id;

  const {
    data: userCarts,
    isLoading,
    refetch: refreshCart,
  } = useUserCarts(userId || "");

  const [cartCount, setCartCount] = useState(0);
  const [totalAmount, setTotalAmount] = useState(0);
  const [hasActiveCart, setHasActiveCart] = useState(false);

  useEffect(() => {
    if (userCarts) {
      setCartCount(userCarts.total_items);
      setTotalAmount(userCarts.total_amount);
      setHasActiveCart(userCarts.active_carts.length > 0);
    } else {
      setCartCount(0);
      setTotalAmount(0);
      setHasActiveCart(false);
    }
  }, [userCarts]);

  const value: CartContextType = {
    cartCount,
    totalAmount,
    hasActiveCart,
    isLoading,
    refreshCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCartContext() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCartContext must be used within a CartProvider");
  }
  return context;
}

// Hook for cart badge count
export function useCartBadge() {
  const { cartCount } = useCartContext();
  return cartCount;
}

// Hook for cart total
export function useCartTotalAmount() {
  const { totalAmount } = useCartContext();
  return totalAmount;
}

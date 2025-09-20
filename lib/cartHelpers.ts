import AsyncStorage from "@react-native-async-storage/async-storage";

export interface CartItem {
  product_id: string;
  quantity: number;
  price: number
}

export const getCartItems = async (): Promise<CartItem[]> => {
  const cartItemsStr = await AsyncStorage.getItem("cartItems");
  if (!cartItemsStr) {
    return [];
  }

  try {
    const cartItems = JSON.parse(cartItemsStr);
    return cartItems as CartItem[];
  } catch (error) {
    console.error("Error parsing cart items:", error);
    return [];
  }
};

export const addToCart = async (item: CartItem) => {
  const cartItems = await getCartItems();
  const updatedCartItems = [...cartItems, item];

  await AsyncStorage.setItem("cartItems", JSON.stringify(updatedCartItems));
};

export const removeFromCart = async (itemId: string) => {
  const cartItems = await getCartItems();
  const updatedCartItems = cartItems.filter(
    (item) => item.product_id !== itemId
  );

  await AsyncStorage.setItem("cartItems", JSON.stringify(updatedCartItems));
};

export const clearCart = async () => {
  await AsyncStorage.removeItem("cartItems");
};

export const updateQuantity = async (itemId: string, newQuantity: number) => {
  const cartItems = await getCartItems();
  const updatedCartItems = cartItems.map((item) =>
    item.product_id === itemId
      ? {
          ...item,
          quantity: newQuantity,
        }
      : item
  );

  await AsyncStorage.setItem("cartItems", JSON.stringify(updatedCartItems));
};

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Product } from "@/models/productsModels";
import {
  getEffectiveDiscountPercent,
  getEffectivePrice,
} from "@/utils/dealPricing";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Text, TouchableOpacity, View } from "react-native";

const FALLBACK_PRODUCT_IMAGE =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&h=200&fit=crop";

export interface CartItemRef {
  itemId: string;
  quantity: number;
}

interface VendorProductListItemProps {
  product: Product;
  cartItem?: CartItemRef;
  onAddToCart: (product: Product) => void;
  onIncreaseQuantity: (cartItem: CartItemRef) => void;
  onDecreaseQuantity: (cartItem: CartItemRef) => void;
}

export function VendorProductListItem({
  product,
  cartItem,
  onAddToCart,
  onIncreaseQuantity,
  onDecreaseQuantity,
}: VendorProductListItemProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  // Deal wins only when it actually lowers the permanent discounted price
  const deal = product.active_deal ?? null;
  const dealPrice = getEffectivePrice(
    product.price,
    product.discounted_price,
    deal
  );
  const showDealPrice =
    deal !== null && dealPrice < (product.discounted_price ?? product.price);
  const dealPercent = showDealPrice
    ? getEffectiveDiscountPercent(product.price, dealPrice)
    : 0;

  return (
    <View className="mb-4">
      <ThemedView className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
        <View className="flex-row">
          <Image
            source={{
              uri:
                product.product_images && product.product_images.length > 0
                  ? product.product_images[0]
                  : FALLBACK_PRODUCT_IMAGE,
            }}
            style={{ width: 100, height: 100 }}
            contentFit="cover"
          />

          <View className="flex-1 p-4">
            <View className="flex-row justify-between items-start mb-2">
              <View className="flex-1">
                <ThemedText type="defaultSemiBold" className="mb-1">
                  {product.name}
                </ThemedText>
                <ThemedText
                  className="text-sm opacity-70 mb-2"
                  numberOfLines={2}
                >
                  {product.description}
                </ThemedText>

                <View className="flex-row items-center">
                  {showDealPrice ? (
                    <View className="flex-row items-center">
                      <ThemedText className="text-sm line-through opacity-60 mr-2">
                        ₹{product.price}
                      </ThemedText>
                      <ThemedText
                        type="defaultSemiBold"
                        style={{ color: colors.primary }}
                      >
                        ₹{dealPrice}
                      </ThemedText>
                      <View className="bg-green-100 dark:bg-green-900/30 px-2 py-1 rounded ml-2">
                        <Text className="text-green-600 text-xs font-medium">
                          {dealPercent}% OFF
                        </Text>
                      </View>
                    </View>
                  ) : product.discount_percentage &&
                    product.discount_percentage > 0 ? (
                    <View className="flex-row items-center">
                      <ThemedText className="text-sm line-through opacity-60 mr-2">
                        ₹{product.price}
                      </ThemedText>
                      <ThemedText
                        type="defaultSemiBold"
                        style={{ color: colors.primary }}
                      >
                        ₹{product.discounted_price}
                      </ThemedText>
                      <View className="bg-green-100 dark:bg-green-900/30 px-2 py-1 rounded ml-2">
                        <Text className="text-green-600 text-xs font-medium">
                          {product.discount_percentage}% OFF
                        </Text>
                      </View>
                    </View>
                  ) : (
                    <ThemedText
                      type="defaultSemiBold"
                      style={{ color: colors.primary }}
                    >
                      ₹{product.price}
                    </ThemedText>
                  )}
                </View>
              </View>

              {cartItem ? (
                // Quantity controls when the item is already in the cart
                <View className="flex-row items-center bg-primary-500 rounded-xl overflow-hidden">
                  <TouchableOpacity
                    onPress={() => onDecreaseQuantity(cartItem)}
                    className="px-3 py-2"
                  >
                    <Ionicons name="remove" size={18} color="white" />
                  </TouchableOpacity>
                  <Text className="text-white font-semibold text-sm min-w-[24px] text-center">
                    {cartItem.quantity}
                  </Text>
                  <TouchableOpacity
                    onPress={() => onIncreaseQuantity(cartItem)}
                    className="px-3 py-2"
                  >
                    <Ionicons name="add" size={18} color="white" />
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  onPress={() => onAddToCart(product)}
                  disabled={!product.is_available}
                  className={`px-4 py-2 rounded-xl ${
                    product.is_available
                      ? "bg-primary-500"
                      : "bg-gray-300 dark:bg-gray-600"
                  }`}
                >
                  <Text
                    className={`font-medium text-sm ${
                      product.is_available ? "text-white" : "text-gray-500"
                    }`}
                  >
                    {product.is_available ? "Add" : "N/A"}
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {!product.is_available && (
              <View className="bg-red-100 dark:bg-red-900/30 px-2 py-1 rounded-lg self-start">
                <Text className="text-red-600 text-xs">
                  Currently unavailable
                </Text>
              </View>
            )}
          </View>
        </View>
      </ThemedView>
    </View>
  );
}

// OrderItemsList.tsx
import { useThemeColor } from "@/hooks/useThemeColor";
import { OrderItem } from "@/models";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import React, { useState } from "react";
import { Dimensions, Text, View } from "react-native";
import Carousel from "react-native-reanimated-carousel";

interface OrderItemsListProps {
  items: OrderItem[];
  itemsCount: number;
}

const { width: screenWidth } = Dimensions.get("window");
const imageCarouselWidth = 60;
const imageCarouselHeight = 60;

export const OrderItemsList: React.FC<OrderItemsListProps> = ({
  items,
  itemsCount,
}) => {
  const surfaceColor = useThemeColor({}, "background");
  const textPrimary = useThemeColor({}, "text");
  const textSecondary = useThemeColor({}, "secondary");
  const borderColor = useThemeColor({}, "border");

  // Track current image index for each item
  const [currentImageIndices, setCurrentImageIndices] = useState<{
    [key: number]: number;
  }>({});

  const updateImageIndex = (itemIndex: number, imageIndex: number) => {
    setCurrentImageIndices((prev) => ({
      ...prev,
      [itemIndex]: imageIndex,
    }));
  };

  return (
    <View
      className="rounded-xl border"
      style={{ backgroundColor: surfaceColor, borderColor: borderColor }}
    >
      {/* Header */}
      <View
        className="px-4 py-3 flex-row justify-between items-center border-b"
        style={{ borderBottomColor: borderColor }}
      >
        <View className="flex-row items-center">
          <View className="w-8 h-8 bg-gray-100 rounded-lg items-center justify-center mr-3">
            <Ionicons name="bag-handle" size={16} color="#6B7280" />
          </View>
          <View>
            <Text
              className="text-base font-semibold"
              style={{
                fontSize: 18,
                fontWeight: "700",
                color: textPrimary,
              }}
            >
              Items Ordered
            </Text>
            {/* <Text className="text-xs" style={{ color: textSecondary }}>
              {itemsCount} {itemsCount === 1 ? "item" : "items"}
            </Text> */}
          </View>
        </View>
        <View className="bg-gray-100 px-3 py-1 rounded-md">
          <Text
            className="text-xs font-medium"
            style={{ color: textSecondary }}
          >
            {itemsCount} {itemsCount === 1 ? "item" : "items"}
          </Text>
        </View>
      </View>

      {/* Items List */}
      <View className="divide-y" style={{ borderColor: borderColor }}>
        {items.map((item, index) => {
          const productImages = item.product?.product_images || [];
          const hasMultipleImages = productImages.length > 1;

          return (
            <View
              key={index}
              className="flex-row items-center px-4 py-3"
              style={{
                borderBottomWidth: index < items.length - 1 ? 1 : 0,
                borderBottomColor: borderColor,
              }}
            >
              {/* Product Image Carousel */}
              <View className="relative mr-3">
                <View
                  className="rounded-lg overflow-hidden border bg-gray-50"
                  style={{
                    borderColor: borderColor,
                    width: imageCarouselWidth,
                    height: imageCarouselHeight,
                  }}
                >
                  {hasMultipleImages ? (
                    <Carousel
                      loop
                      width={imageCarouselWidth}
                      height={imageCarouselHeight}
                      autoPlay
                      autoPlayInterval={3000}
                      data={productImages}
                      onSnapToItem={(imageIndex) =>
                        updateImageIndex(index, imageIndex)
                      }
                      renderItem={({ item: imageUri }) => (
                        <Image
                          source={{ uri: imageUri }}
                          style={{ width: "100%", height: "100%" }}
                          contentFit="cover"
                        />
                      )}
                    />
                  ) : (
                    <Image
                      source={{ uri: productImages[0] }}
                      style={{ width: "100%", height: "100%" }}
                      contentFit="cover"
                    />
                  )}
                </View>

                {/* Quantity Badge */}
                <View className="absolute -top-1 -right-1 w-5 h-5 bg-blue-500 rounded-full items-center justify-center">
                  <Text className="text-white font-semibold text-xs">
                    {item.quantity}
                  </Text>
                </View>

                {/* Image Indicators for multiple images */}
                {hasMultipleImages && (
                  <View className="absolute bottom-1 left-1 right-1 flex-row justify-center">
                    <View className="flex-row bg-black/30 rounded-full px-1 py-0.5">
                      {productImages.map((_, imgIndex) => (
                        <View
                          key={imgIndex}
                          className="w-1 h-1 rounded-full mx-0.5"
                          style={{
                            backgroundColor:
                              (currentImageIndices[index] || 0) === imgIndex
                                ? "#FFFFFF"
                                : "#FFFFFF60",
                          }}
                        />
                      ))}
                    </View>
                  </View>
                )}
              </View>

              {/* Product Info */}
              <View className="flex-1 mr-3">
                <Text
                  className="text-sm font-medium mb-1"
                  numberOfLines={2}
                  style={{ color: textPrimary }}
                >
                  {item.product?.name}
                </Text>
                <Text className="text-xs" style={{ color: textSecondary }}>
                  ${item.unit_price.toFixed(2)} each
                  {hasMultipleImages && (
                    <Text
                      className="text-xs ml-1"
                      style={{ color: textSecondary }}
                    >
                      • {productImages.length} photos
                    </Text>
                  )}
                </Text>
              </View>

              {/* Price Section */}
              <View className="items-end">
                <Text
                  className="text-base font-semibold"
                  style={{ color: textPrimary }}
                >
                  ${item.item_total.toFixed(2)}
                </Text>
                {item.quantity > 1 && (
                  <Text className="text-xs" style={{ color: textSecondary }}>
                    {item.quantity} × ${item.unit_price.toFixed(2)}
                  </Text>
                )}
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
};

import { useThemeColor } from "@/hooks/useThemeColor";
import { Store } from "@/models";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import React, { useState } from "react";
import { Dimensions, Text, View } from "react-native";
import Carousel from "react-native-reanimated-carousel";

interface StoreCardProps {
  store: Store;
  orderId: string;
}

const { width: screenWidth } = Dimensions.get("window");

export const StoreCard: React.FC<StoreCardProps> = ({ store, orderId }) => {
  const surfaceColor = useThemeColor({}, "background"); // adapt to light/dark
  const cardBackground = useThemeColor(
    { light: surfaceColor, dark: surfaceColor },
    "background"
  );
  const textPrimary = useThemeColor(
    { light: "#111827", dark: "#F9FAFB" },
    "text"
  );
  const textSecondary = useThemeColor(
    { light: "#6B7280", dark: "#D1D5DB" },
    "secondary"
  );
  const borderColor = useThemeColor(
    { light: "#FCD34D", dark: "#374151" },
    "border"
  );

  const [currentIndex, setCurrentIndex] = useState(0);

  if (!store.store_images || store.store_images.length === 0) return null;

  return (
    <View
      style={{
        backgroundColor: cardBackground,
        borderRadius: 20,
        marginBottom: 16,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: borderColor,
        padding: 1,
      }}
    >
      {/* Carousel */}
      <View style={{ width: screenWidth - 32, height: 200 }}>
        <Carousel
          loop
          width={screenWidth - 32}
          height={200}
          autoPlay
          autoPlayInterval={4000}
          data={store.store_images}
          onSnapToItem={(index) => setCurrentIndex(index)}
          renderItem={({ item }) => (
            <Image
              source={{ uri: item }}
              style={{ width: "100%", height: "100%" }}
              contentFit="cover"
            />
          )}
        />
      </View>

      {/* Dots */}
      <View
        style={{ flexDirection: "row", justifyContent: "center", marginTop: 8 }}
      >
        {store.store_images.map((_, i) => (
          <View
            key={i}
            style={{
              width: currentIndex === i ? 12 : 6,
              height: 6,
              borderRadius: 3,
              marginHorizontal: 4,
              backgroundColor: currentIndex === i ? "#F97316" : "#9CA3AF",
            }}
          />
        ))}
      </View>

      <View style={{ padding: 16 }}>
        {/* Store Name with Verified Tick */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 8,
          }}
        >
          <Text
            style={{
              fontSize: 18,
              fontWeight: "700",
              color: textPrimary,
            }}
          >
            {store.name}
          </Text>
          {store.is_verified && (
            <Ionicons
              name="checkmark-circle"
              size={20}
              color="#F97316"
              style={{ marginLeft: 6 }}
            />
          )}
        </View>

        {/* Rating */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 8,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: "#FEEBC8",
              paddingHorizontal: 12,
              paddingVertical: 4,
              borderRadius: 20,
            }}
          >
            <MaterialCommunityIcons
              name="star-circle"
              size={16}
              color="#F97316"
            />
            <Text
              style={{
                marginLeft: 6,
                fontWeight: "600",
                color: "#C2410C",
                fontSize: 12,
              }}
            >
              {store.average_rating.toFixed(1)}
            </Text>
            <Text style={{ marginLeft: 4, color: "#C2410C", fontSize: 12 }}>
              ({store.total_reviews})
            </Text>
          </View>
        </View>

        {/* Order ID */}
        <Text style={{ color: textSecondary, fontSize: 12, fontWeight: "500" }}>
          Order #{orderId.slice(-8).toUpperCase()}
        </Text>

        {/* Description */}
        {store.description && (
          <Text
            style={{
              marginTop: 8,
              color: textSecondary,
              fontSize: 12,
              lineHeight: 16,
            }}
            numberOfLines={2}
          >
            {store.description}
          </Text>
        )}
      </View>
    </View>
  );
};

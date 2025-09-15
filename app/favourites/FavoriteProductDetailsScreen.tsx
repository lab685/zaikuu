import { dummyFavorites } from "@/dummydata/dummyFavorites";
import {
  productFeatures,
  productImages,
  productReviews,
  similarProducts,
} from "@/dummydata/dummyFavouritesProduct";
import { useThemeColor } from "@/hooks/useThemeColor";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Dimensions,
  SafeAreaView,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width } = Dimensions.get("window");

export default function FavoriteProductDetailsScreen() {
  const { productId } = useLocalSearchParams();
  const [isFavorite, setIsFavorite] = useState(true);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  // Theme colors
  const textColor = useThemeColor({}, "text");
  const backgroundColor = useThemeColor({}, "background");
  const surfaceColor = useThemeColor({}, "surface");
  const primaryColor = useThemeColor({}, "primary");
  const accentColor = useThemeColor({}, "accent");
  const successColor = useThemeColor({}, "success");
  const errorColor = useThemeColor({}, "error");
  const iconColor = useThemeColor({}, "icon");
  const border = useThemeColor({}, "border");

  // Find product data - for demo, using first product
  const product =
    dummyFavorites.find((item) => item.type === "product") || dummyFavorites[1];

  const toggleFavorite = () => {
    setIsFavorite(!isFavorite);
    Alert.alert(
      isFavorite ? "Removed from Favorites" : "Added to Favorites",
      `${product.name} has been ${isFavorite ? "removed from" : "added to"} your favorites.`
    );
  };

  const updateQuantity = (increment: boolean) => {
    if (increment) {
      setQuantity((prev) => prev + 1);
    } else if (quantity > 1) {
      setQuantity((prev) => prev - 1);
    }
  };

  const addToCart = () => {
    Alert.alert(
      "Added to Cart",
      `${quantity} x ${product.name} has been added to your cart.`,
      [
        { text: "OK" },
        { text: "View Cart", onPress: () => router.push("/(tabs)") },
      ]
    );
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, index) => (
      <Ionicons
        key={index}
        name={
          index < Math.floor(rating)
            ? "star"
            : index < rating
              ? "star-half"
              : "star-outline"
        }
        size={16}
        color="#FFD700"
      />
    ));
  };

  const discountAmount =
    product.originalPrice && product.price
      ? product.originalPrice - product.price
      : 0;

  const allImages = [product.image, ...productImages];

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor }}>
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header Image Gallery */}
        <View className="relative h-80">
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(event) => {
              const index = Math.round(
                event.nativeEvent.contentOffset.x / width
              );
              setSelectedImageIndex(index);
            }}
          >
            {allImages.map((image, index) => (
              <Image
                key={index}
                source={{ uri: image }}
                style={{ width: width }}
                className="h-80"
                contentFit="cover"
              />
            ))}
          </ScrollView>

          {/* Header Buttons */}
          <View className="absolute top-12 left-0 right-0 flex-row justify-between px-5">
            <TouchableOpacity
              onPress={() => router.back()}
              className="w-11 h-11 rounded-full justify-center items-center shadow-lg"
              style={{ backgroundColor: surfaceColor }}
            >
              <Ionicons name="arrow-back" size={24} color={textColor} />
            </TouchableOpacity>

            <View className="flex-row">
              <TouchableOpacity
                className="w-11 h-11 rounded-full justify-center items-center shadow-lg mr-3"
                style={{ backgroundColor: surfaceColor }}
              >
                <Ionicons name="share-outline" size={24} color={iconColor} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={toggleFavorite}
                className="w-11 h-11 rounded-full justify-center items-center shadow-lg"
                style={{ backgroundColor: surfaceColor }}
              >
                <Ionicons
                  name={isFavorite ? "heart" : "heart-outline"}
                  size={24}
                  color={isFavorite ? errorColor : iconColor}
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Image Indicators */}
          <View className="absolute bottom-5 left-0 right-0 flex-row justify-center items-center">
            {allImages.map((_, index) => (
              <View
                key={index}
                className={`h-2 rounded-full mx-1 ${selectedImageIndex === index ? "w-6" : "w-2"}`}
                style={{
                  backgroundColor:
                    selectedImageIndex === index
                      ? primaryColor
                      : "rgba(255,255,255,0.5)",
                }}
              />
            ))}
          </View>

          {/* Discount Badge */}
          {product.discountPercentage && (
            <View
              className="absolute bottom-8 left-5 px-4 py-2 rounded-2xl"
              style={{ backgroundColor: errorColor }}
            >
              <Text className="text-white text-xs font-bold">
                {product.discountPercentage}% OFF
              </Text>
            </View>
          )}
        </View>

        {/* Product Info */}
        <View
          className="mx-5 mt-5 p-6 rounded-3xl shadow-lg"
          style={{ backgroundColor: surfaceColor }}
        >
          <Text
            className="text-3xl font-bold mb-2"
            style={{ color: textColor }}
          >
            {product.name}
          </Text>
          <Text
            className="text-base font-medium mb-4"
            style={{ color: iconColor }}
          >
            {product.subtitle}
          </Text>

          {/* Rating */}
          <View className="flex-row items-center mb-5">
            <View className="flex-row mr-2">
              {renderStars(product.rating || 0)}
            </View>
            <Text className="text-sm font-medium" style={{ color: iconColor }}>
              {product.rating?.toFixed(1)} (127 reviews)
            </Text>
          </View>

          {/* Pricing */}
          <View className="flex-row items-center flex-wrap mb-4">
            <Text
              className="text-4xl font-black mr-3"
              style={{ color: primaryColor }}
            >
              ₹{product.price}
            </Text>
            {product.originalPrice && (
              <>
                <Text
                  className="text-lg line-through mr-2"
                  style={{ color: iconColor }}
                >
                  ₹{product.originalPrice}
                </Text>
                <Text
                  className="text-base font-bold"
                  style={{ color: successColor }}
                >
                  You save ₹{discountAmount}
                </Text>
              </>
            )}
          </View>

          {/* Category Badge */}
          <View
            className="flex-row items-center self-start px-3 py-2 rounded-2xl"
            style={{ backgroundColor: accentColor }}
          >
            <Ionicons name="leaf-outline" size={16} color="white" />
            <Text className="text-white text-sm font-bold ml-1">
              {product.category}
            </Text>
          </View>
        </View>

        {/* Product Features */}
        <View
          className="mx-5 mt-5 p-5 rounded-3xl shadow-lg"
          style={{ backgroundColor: surfaceColor }}
        >
          <Text
            className="text-2xl font-bold mb-4"
            style={{ color: textColor }}
          >
            Key Features
          </Text>
          <View className="flex-row flex-wrap gap-3">
            {productFeatures.map((feature, index) => (
              <View
                key={index}
                className="flex-row items-center px-3 py-2 border rounded-xl"
                style={{ borderColor: border }}
              >
                <Ionicons
                  name="checkmark-circle"
                  size={18}
                  color={successColor}
                />
                <Text
                  className="text-sm font-semibold ml-2"
                  style={{ color: textColor }}
                >
                  {feature}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Quantity Selector */}
        <View
          className="mx-5 mt-5 p-5 rounded-3xl shadow-lg"
          style={{ backgroundColor: surfaceColor }}
        >
          <Text
            className="text-2xl font-bold mb-4"
            style={{ color: textColor }}
          >
            Quantity
          </Text>
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center">
              <TouchableOpacity
                onPress={() => updateQuantity(false)}
                className="w-11 h-11 rounded-full justify-center items-center"
                style={{ backgroundColor: primaryColor }}
                disabled={quantity <= 1}
              >
                <Ionicons name="remove" size={20} color="white" />
              </TouchableOpacity>

              <Text
                className="text-2xl font-black mx-5 min-w-10 text-center"
                style={{ color: textColor }}
              >
                {quantity}
              </Text>

              <TouchableOpacity
                onPress={() => updateQuantity(true)}
                className="w-11 h-11 rounded-full justify-center items-center"
                style={{ backgroundColor: primaryColor }}
              >
                <Ionicons name="add" size={20} color="white" />
              </TouchableOpacity>
            </View>

            <View className="items-end">
              <Text
                className="text-base font-medium"
                style={{ color: iconColor }}
              >
                Total:
              </Text>
              <Text
                className="text-2xl font-black"
                style={{ color: primaryColor }}
              >
                ₹{(product.price! * quantity).toLocaleString()}
              </Text>
            </View>
          </View>
        </View>

        {/* Reviews Section */}
        <View
          className="mx-5 mt-5 p-5 rounded-3xl shadow-lg"
          style={{ backgroundColor: surfaceColor }}
        >
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-2xl font-bold" style={{ color: textColor }}>
              Customer Reviews
            </Text>
            <TouchableOpacity>
              <Text
                className="text-base font-bold"
                style={{ color: primaryColor }}
              >
                View All
              </Text>
            </TouchableOpacity>
          </View>

          {productReviews.map((review, index) => (
            <View
              key={review.id}
              className={`pb-4 mb-4 ${index !== productReviews.length - 1 ? "border-b" : ""}`}
              style={{ borderBottomColor: border }}
            >
              <View className="flex-row justify-between items-start mb-2">
                <View>
                  <View className="flex-row items-center">
                    <Text
                      className="text-base font-bold"
                      style={{ color: textColor }}
                    >
                      {review.userName}
                    </Text>
                    {review.verified && (
                      <Ionicons
                        name="checkmark-circle"
                        size={16}
                        color={successColor}
                        className="ml-2"
                      />
                    )}
                  </View>
                  <Text className="text-sm mt-1" style={{ color: iconColor }}>
                    {review.date}
                  </Text>
                </View>
                <View className="flex-row">{renderStars(review.rating)}</View>
              </View>
              <Text
                className="text-base leading-6"
                style={{ color: textColor }}
              >
                {review.comment}
              </Text>
            </View>
          ))}
        </View>

        {/* Similar Products */}
        <View
          className="mx-5 mt-5 p-5 rounded-3xl shadow-lg"
          style={{ backgroundColor: surfaceColor }}
        >
          <Text
            className="text-2xl font-bold mb-4"
            style={{ color: textColor }}
          >
            Similar Products
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="pr-5"
          >
            {similarProducts.map((item) => (
              <TouchableOpacity
                key={item.id}
                className="w-36 mr-4 border rounded-2xl p-3"
                style={{ borderColor: border }}
              >
                <View className="relative mb-2">
                  <Image
                    source={{ uri: item.image }}
                    style={{
                      width: "100%",
                      height: 100,
                      borderRadius: 12,
                    }}
                    contentFit="cover"
                  />
                  {item.discountPercentage && (
                    <View
                      className="absolute top-2 right-2 px-2 py-1 rounded-lg"
                      style={{ backgroundColor: errorColor }}
                    >
                      <Text className="text-white text-xs font-bold">
                        {item.discountPercentage}% OFF
                      </Text>
                    </View>
                  )}
                </View>
                <Text
                  className="text-sm font-bold mb-1 h-9"
                  style={{ color: textColor }}
                  numberOfLines={2}
                >
                  {item.name}
                </Text>
                <View className="flex-row items-center">
                  <Text
                    className="text-base font-bold"
                    style={{ color: primaryColor }}
                  >
                    ₹{item.price}
                  </Text>
                  {item.originalPrice && (
                    <Text
                      className="text-xs line-through ml-2"
                      style={{ color: iconColor }}
                    >
                      ₹{item.originalPrice}
                    </Text>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Add to Cart Button */}
        <View className="px-5 pt-5 pb-10">
          <TouchableOpacity
            onPress={addToCart}
            className="flex-row justify-center items-center py-5 rounded-3xl shadow-lg"
            style={{ backgroundColor: primaryColor }}
          >
            <Ionicons name="bag-add" size={24} color="white" />
            <Text className="text-white text-lg font-bold ml-2 mr-3">
              Add to Cart
            </Text>
            <View className="bg-white/20 px-3 py-1 rounded-xl">
              <Text className="text-white text-lg font-black">
                ₹{(product.price! * quantity).toLocaleString()}
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

import { dummyFavorites } from "@/dummydata/dummyFavorites";
import { storeProducts, storeReviews } from "@/dummydata/dummyFavoriteStores";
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

export default function FavoriteStoreDetailsScreen() {
  const { storeId } = useLocalSearchParams();
  const [isFavorite, setIsFavorite] = useState(true);

  // Theme colors
  const textColor = useThemeColor({}, "text");
  const backgroundColor = useThemeColor({}, "background");
  const surfaceColor = useThemeColor({}, "surface");
  const primaryColor = useThemeColor({}, "primary");
  const secondaryColor = useThemeColor({}, "secondary");
  const successColor = useThemeColor({}, "success");
  const errorColor = useThemeColor({}, "error");
  const border = useThemeColor({}, "border");
  const iconColor = useThemeColor({}, "icon");

  // Find store data - for demo, using first store
  const store =
    dummyFavorites.find((item) => item.type === "store") || dummyFavorites[0];

  const toggleFavorite = () => {
    setIsFavorite(!isFavorite);
    Alert.alert(
      isFavorite ? "Removed from Favorites" : "Added to Favorites",
      `${store.name} has been ${isFavorite ? "removed from" : "added to"} your favorites.`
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

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor }}>
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header Image */}
        <View className="relative h-72">
          <Image
            source={{ uri: store.image }}
            style={{ width: width, height: 260 }}
            contentFit="cover"
          />

          {/* Header Buttons */}
          <View className="absolute top-12 left-0 right-0 flex-row justify-between px-5">
            <TouchableOpacity
              onPress={() => router.back()}
              className="w-11 h-11 rounded-full justify-center items-center shadow-lg"
              style={{ backgroundColor: surfaceColor }}
            >
              <Ionicons name="arrow-back" size={24} color={textColor} />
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

          {/* Store Status Badge */}
          <View
            className="absolute bottom-5 left-5 px-4 py-2 rounded-2xl"
            style={{
              backgroundColor: store.isOpen ? successColor : errorColor,
            }}
          >
            <Text className="text-white text-sm font-bold">
              {store.isOpen ? "Open" : "Closed"}
            </Text>
          </View>
        </View>

        {/* Store Info */}
        <View
          className="mx-5 mt-5 p-6 rounded-3xl shadow-lg"
          style={{ backgroundColor: surfaceColor }}
        >
          <View className="flex-row items-center mb-3">
            <Text
              className="text-3xl font-bold flex-1"
              style={{ color: textColor }}
            >
              {store.name}
            </Text>
            {store.isVerified && (
              <Ionicons
                name="checkmark-circle"
                size={24}
                color={successColor}
                className="ml-2"
              />
            )}
          </View>

          <View className="flex-row items-center mb-2">
            <View className="flex-row mr-2">
              {renderStars(store.rating || 0)}
            </View>
            <Text className="text-sm font-medium" style={{ color: iconColor }}>
              {store.rating?.toFixed(1)} (250+ reviews)
            </Text>
          </View>

          <Text
            className="text-base font-medium mb-5"
            style={{ color: iconColor }}
          >
            {store.subtitle}
          </Text>

          {/* Store Details */}
          <View className="gap-3">
            <View className="flex-row items-center">
              <Ionicons name="time-outline" size={20} color={primaryColor} />
              <Text
                className="text-base font-medium ml-3"
                style={{ color: textColor }}
              >
                {store.deliveryTime}
              </Text>
            </View>
            <View className="flex-row items-center">
              <Ionicons
                name="location-outline"
                size={20}
                color={primaryColor}
              />
              <Text
                className="text-base font-medium ml-3"
                style={{ color: textColor }}
              >
                {store.distance} km away
              </Text>
            </View>
            <View className="flex-row items-center">
              <Ionicons
                name="pricetag-outline"
                size={20}
                color={primaryColor}
              />
              <Text
                className="text-base font-medium ml-3"
                style={{ color: textColor }}
              >
                {store.category}
              </Text>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View
          className="mx-5 mt-5 p-5 rounded-3xl flex-row justify-between shadow-lg"
          style={{ backgroundColor: surfaceColor }}
        >
          <TouchableOpacity
            className="flex-row items-center justify-center px-6 py-4 rounded-2xl flex-1 mr-2"
            style={{ backgroundColor: primaryColor }}
          >
            <Ionicons name="call" size={22} color="white" />
            <Text className="text-white font-bold ml-2 text-base">
              Call Store
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-row items-center justify-center px-6 py-4 rounded-2xl flex-1 ml-2"
            style={{ backgroundColor: secondaryColor }}
          >
            <Ionicons name="navigate" size={22} color="white" />
            <Text className="text-white font-bold ml-2 text-base">
              Directions
            </Text>
          </TouchableOpacity>
        </View>

        {/* Popular Products */}
        <View
          className="mx-5 mt-3 p-4 rounded-3xl shadow-lg"
          style={{ backgroundColor: surfaceColor }}
        >
          <Text
            className="text-2xl font-bold mb-4"
            style={{ color: textColor }}
          >
            Popular Products
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="pr-3"
          >
            {storeProducts.map((product) => (
              <TouchableOpacity
                key={product.id}
                className="w-40 mr-4 border rounded-2xl p-3"
                style={{ borderColor: border }}
              >
                {/* Image with badge */}
                <View className="relative mb-4">
                  <Image
                    source={{ uri: product.image }}
                    style={{
                      width: "100%",
                      height: 120,
                      borderRadius: 12,
                    }}
                  />
                  {product.discountPercentage && (
                    <View
                      className="absolute top-2 right-2 px-2 py-1 rounded-lg items-center justify-center"
                      style={{ backgroundColor: errorColor }}
                    >
                      <Text className="text-white text-xs font-bold text-center">
                        {product.discountPercentage}% OFF
                      </Text>
                    </View>
                  )}
                </View>

                {/* Product Name */}
                <Text
                  className="text-sm font-bold mb-1 h-10"
                  style={{ color: textColor }}
                  numberOfLines={2}
                >
                  {product.name}
                </Text>

                {/* Price Row */}
                <View className="flex-row items-center">
                  <Text
                    className="text-lg font-bold"
                    style={{ color: primaryColor }}
                  >
                    ₹{product.price}
                  </Text>
                  {product.originalPrice && (
                    <Text
                      className="text-sm line-through ml-2"
                      style={{ color: iconColor }}
                    >
                      ₹{product.originalPrice}
                    </Text>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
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

          {storeReviews.map((review, index) => (
            <View
              key={review.id}
              className={`pb-4 mb-4 ${index !== storeReviews.length - 1 ? "border-b" : ""}`}
              style={{ borderBottomColor: border }}
            >
              <View className="flex-row justify-between items-start mb-2">
                <View>
                  <Text
                    className="text-base font-bold"
                    style={{ color: textColor }}
                  >
                    {review.userName}
                  </Text>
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

        {/* Browse Store Button */}
        <View className="px-5 pt-5 pb-10">
          <TouchableOpacity
            className="flex-row justify-center items-center py-5 rounded-3xl shadow-lg"
            style={{ backgroundColor: primaryColor }}
          >
            <Text className="text-white text-lg font-bold mr-2">
              Browse Store
            </Text>
            <Ionicons name="arrow-forward" size={22} color="white" />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

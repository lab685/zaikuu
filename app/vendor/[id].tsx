import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useCurrentUser } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import { showInfoToast, showSuccessToast } from "@/utils/toastUtils";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  Dimensions,
  FlatList,
  Linking,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  is_available: boolean;
  discount?: number;
}

interface VendorDetails {
  id: string;
  name: string;
  description: string;
  category: string;
  images: string[];
  rating: number;
  reviews: number;
  distance: number;
  estimatedDelivery: string;
  isOpen: boolean;
  openingTime: string;
  closingTime: string;
  phone: string;
  address: string;
  specialOffers?: string;
  products: Product[];
}

// Mock vendor data
const mockVendorDetails: VendorDetails = {
  id: "1",
  name: "Sharma Snacks",
  description:
    "Authentic Indian snacks and street food made fresh daily with traditional recipes",
  category: "Snacks",
  images: [
    "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&h=300&fit=crop",
    "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400&h=300&fit=crop",
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&h=300&fit=crop",
  ],
  rating: 4.5,
  reviews: 128,
  distance: 0.2,
  estimatedDelivery: "15-20 mins",
  isOpen: true,
  openingTime: "8:00 AM",
  closingTime: "10:00 PM",
  phone: "+91 9876543210",
  address: "Near Main Gate, University Campus, Block A",
  specialOffers: "20% off on orders above ₹100",
  products: [
    {
      id: "1",
      name: "Fresh Samosa",
      description: "Crispy and delicious samosas made fresh daily",
      price: 15,
      image:
        "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=300&h=200&fit=crop",
      category: "Snacks",
      is_available: true,
    },
    {
      id: "2",
      name: "Aloo Tikki",
      description: "Spiced potato patties served with chutneys",
      price: 20,
      image:
        "https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=300&h=200&fit=crop",
      category: "Snacks",
      is_available: true,
      discount: 10,
    },
    {
      id: "3",
      name: "Chole Bhature",
      description: "Spicy chickpeas with fluffy fried bread",
      price: 60,
      image:
        "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=300&h=200&fit=crop",
      category: "Meals",
      is_available: false,
    },
    {
      id: "4",
      name: "Masala Chai",
      description: "Authentic Indian tea with perfect spice blend",
      price: 10,
      image:
        "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=300&h=200&fit=crop",
      category: "Beverages",
      is_available: true,
    },
  ],
};

export default function VendorDetailScreen() {
  const { id } = useLocalSearchParams();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { data } = useCurrentUser();
  const user = data?.user;

  const [vendor] = useState<VendorDetails>(mockVendorDetails);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const categories = [
    "All",
    ...Array.from(new Set(vendor.products.map((p) => p.category))),
  ];
  const filteredProducts =
    selectedCategory === "All"
      ? vendor.products
      : vendor.products.filter((p) => p.category === selectedCategory);

  const handleAddToCart = (product: Product) => {
    if (!user) {
      showInfoToast(
        "Login Required",
        "Please log in to add items to your cart"
      );
      setTimeout(() => router.push("/auth/login"), 1000);
      return;
    }

    if (!product.is_available) {
      showInfoToast("Unavailable", "This item is currently unavailable");
      return;
    }

    showSuccessToast("Success", `${product.name} added to cart!`);
  };

  const handleCallVendor = () => {
    Linking.openURL(`tel:${vendor.phone}`);
  };

  const handleViewCart = () => {
    router.push("/cart");
  };

  const renderProductItem = ({ item: product }: { item: Product }) => (
    <View className="mb-4">
      <ThemedView className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
        <View className="flex-row">
          <Image
            source={{ uri: product.image }}
            style={{ width: 100, height: 100 }}
            contentFit="cover"
          />

          <View className="flex-1 p-4">
            <View className="flex-row justify-between items-start mb-2">
              <View className="flex-1">
                <ThemedText type="defaultSemiBold" className="mb-1">
                  {product.name}
                </ThemedText>
                <ThemedText className="text-sm opacity-70 mb-2">
                  {product.description}
                </ThemedText>

                <View className="flex-row items-center">
                  {product.discount ? (
                    <View className="flex-row items-center">
                      <ThemedText className="text-sm line-through opacity-60 mr-2">
                        ₹{product.price}
                      </ThemedText>
                      <ThemedText
                        type="defaultSemiBold"
                        style={{ color: colors.primary }}
                      >
                        ₹
                        {product.price -
                          (product.price * product.discount) / 100}
                      </ThemedText>
                      <View className="bg-green-100 dark:bg-green-900/30 px-2 py-1 rounded ml-2">
                        <ThemedText className="text-green-600 dark:text-green-400 text-xs font-medium">
                          {product.discount}% OFF
                        </ThemedText>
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

              <TouchableOpacity
                onPress={() => handleAddToCart(product)}
                disabled={!product.is_available}
                className={`px-4 py-2 rounded-xl ${
                  product.is_available
                    ? "bg-primary-500"
                    : "bg-gray-300 dark:bg-gray-600"
                }`}
              >
                <ThemedText
                  className={`font-medium text-sm ${
                    product.is_available ? "text-white" : "text-gray-500"
                  }`}
                >
                  {product.is_available ? "Add" : "N/A"}
                </ThemedText>
              </TouchableOpacity>
            </View>

            {!product.is_available && (
              <View className="bg-red-100 dark:bg-red-900/30 px-2 py-1 rounded-lg">
                <ThemedText className="text-red-600 dark:text-red-400 text-xs">
                  Currently unavailable
                </ThemedText>
              </View>
            )}
          </View>
        </View>
      </ThemedView>
    </View>
  );

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Header with Images */}
          <View className="relative">
            <FlatList
              data={vendor.images}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={(event) => {
                const index = Math.round(
                  event.nativeEvent.contentOffset.x / width
                );
                setCurrentImageIndex(index);
              }}
              renderItem={({ item }) => (
                <Image
                  source={{ uri: item }}
                  style={{ width, height: 250 }}
                  contentFit="cover"
                />
              )}
              keyExtractor={(item, index) => index.toString()}
            />

            {/* Back Button */}
            <TouchableOpacity
              onPress={() => router.back()}
              className="absolute top-4 left-4 bg-black/50 p-3 rounded-full"
            >
              <Ionicons name="arrow-back" size={24} color="white" />
            </TouchableOpacity>

            {/* Status Badge */}
            <View
              className={`absolute top-4 right-4 px-3 py-2 rounded-full ${
                vendor.isOpen ? "bg-green-500" : "bg-red-500"
              }`}
            >
              <ThemedText className="text-white font-medium">
                {vendor.isOpen ? "Open" : "Closed"}
              </ThemedText>
            </View>

            {/* Image Indicators */}
            <View className="absolute bottom-4 left-0 right-0 flex-row justify-center">
              {vendor.images.map((_, index) => (
                <View
                  key={index}
                  className={`w-2 h-2 rounded-full mx-1 ${
                    index === currentImageIndex ? "bg-white" : "bg-white/50"
                  }`}
                />
              ))}
            </View>
          </View>

          {/* Vendor Info */}
          <View className="px-4 py-6">
            <View className="flex-row justify-between items-start mb-4">
              <View className="flex-1">
                <ThemedText type="title" className="mb-2">
                  {vendor.name}
                </ThemedText>
                <ThemedText className="opacity-70 mb-2 leading-6">
                  {vendor.description}
                </ThemedText>
                <ThemedText className="text-sm opacity-60">
                  {vendor.category} • {vendor.distance} km away
                </ThemedText>
              </View>
            </View>

            {/* Rating and Reviews */}
            <View className="flex-row items-center mb-4">
              <View className="flex-row items-center bg-primary-100 dark:bg-primary-900/30 px-3 py-2 rounded-full mr-4">
                <Ionicons name="star" size={16} color={colors.primary} />
                <ThemedText
                  className="font-medium ml-1"
                  style={{ color: colors.primary }}
                >
                  {vendor.rating}
                </ThemedText>
              </View>
              <ThemedText className="opacity-70">
                {vendor.reviews} reviews
              </ThemedText>
            </View>

            {/* Timing and Delivery */}
            <View className="flex-row justify-between items-center mb-4">
              <View className="flex-row items-center">
                <Ionicons name="time-outline" size={20} color={colors.text} />
                <ThemedText className="ml-2">
                  {vendor.openingTime} - {vendor.closingTime}
                </ThemedText>
              </View>

              <View className="flex-row items-center">
                <Ionicons
                  name="bicycle-outline"
                  size={20}
                  color={colors.primary}
                />
                <ThemedText
                  className="ml-2 font-medium"
                  style={{ color: colors.primary }}
                >
                  {vendor.estimatedDelivery}
                </ThemedText>
              </View>
            </View>

            {/* Contact Info */}
            <View className="flex-row items-center justify-between mb-6">
              <View className="flex-row items-center flex-1">
                <Ionicons
                  name="location-outline"
                  size={20}
                  color={colors.text}
                />
                <ThemedText className="ml-2 flex-1 opacity-70">
                  {vendor.address}
                </ThemedText>
              </View>

              <TouchableOpacity
                onPress={handleCallVendor}
                className="bg-primary-500 p-3 rounded-full ml-4"
              >
                <Ionicons name="call" size={20} color="white" />
              </TouchableOpacity>
            </View>

            {/* Special Offer */}
            {vendor.specialOffers && (
              <View className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-2xl mb-6">
                <View className="flex-row items-center">
                  <Ionicons name="gift-outline" size={20} color="#F97316" />
                  <ThemedText className="text-orange-600 dark:text-orange-400 font-medium ml-2">
                    Special Offer
                  </ThemedText>
                </View>
                <ThemedText className="text-orange-600 dark:text-orange-400 mt-1">
                  {vendor.specialOffers}
                </ThemedText>
              </View>
            )}
          </View>

          {/* Menu Section */}
          <View className="px-4 pb-6">
            <ThemedText type="subtitle" className="mb-4">
              Menu
            </ThemedText>

            {/* Category Filter */}
            <FlatList
              data={categories}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8, marginBottom: 16 }}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => setSelectedCategory(item)}
                  className={`px-4 py-2 rounded-full border ${
                    selectedCategory === item
                      ? "bg-primary-500 border-primary-500"
                      : "border-gray-300 dark:border-gray-600"
                  }`}
                >
                  <ThemedText
                    className={`text-sm font-medium ${
                      selectedCategory === item ? "text-white" : "opacity-70"
                    }`}
                  >
                    {item}
                  </ThemedText>
                </TouchableOpacity>
              )}
              keyExtractor={(item) => item}
            />

            {/* Products List */}
            <FlatList
              data={filteredProducts}
              renderItem={renderProductItem}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              ListEmptyComponent={
                <View className="py-12 items-center">
                  <Ionicons
                    name="restaurant-outline"
                    size={48}
                    color={colors.text}
                  />
                  <ThemedText className="mt-4 opacity-70 text-center">
                    No items available in this category
                  </ThemedText>
                </View>
              }
            />
          </View>
        </ScrollView>

        {/* Bottom Action Bar */}
        <View className="px-4 py-4 border-t border-gray-200 dark:border-gray-700">
          <View className="flex-row gap-x-3">
            <TouchableOpacity
              onPress={handleCallVendor}
              className="flex-1 border border-primary-500 py-3 rounded-2xl"
            >
              <ThemedText
                className="text-center font-medium"
                style={{ color: colors.primary }}
              >
                Call Vendor
              </ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleViewCart}
              className="flex-1 bg-primary-500 py-3 rounded-2xl"
            >
              <ThemedText className="text-white text-center font-medium">
                View Cart
              </ThemedText>
            </TouchableOpacity>
          </View>
        </View>
      </ThemedView>
    </SafeAreaView>
  );
}

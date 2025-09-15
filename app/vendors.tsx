import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  RefreshControl,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface Vendor {
  id: string;
  name: string;
  description: string;
  category: string;
  image: string;
  rating: number;
  reviews: number;
  distance: number;
  estimatedDelivery: string;
  isOpen: boolean;
  openingTime: string;
  closingTime: string;
  specialOffers?: string;
}

const mockVendors: Vendor[] = [
  {
    id: "1",
    name: "Sharma Snacks",
    description: "Authentic Indian snacks and street food",
    category: "Snacks",
    image:
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&h=300&fit=crop",
    rating: 4.5,
    reviews: 128,
    distance: 0.2,
    estimatedDelivery: "15-20 mins",
    isOpen: true,
    openingTime: "8:00 AM",
    closingTime: "10:00 PM",
    specialOffers: "20% off on orders above ₹100",
  },
  {
    id: "2",
    name: "Chai Corner",
    description: "Fresh tea and beverages",
    category: "Beverages",
    image:
      "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=400&h=300&fit=crop",
    rating: 4.8,
    reviews: 89,
    distance: 0.1,
    estimatedDelivery: "10-15 mins",
    isOpen: true,
    openingTime: "6:00 AM",
    closingTime: "11:00 PM",
  },
  {
    id: "3",
    name: "Home Kitchen",
    description: "Homestyle meals and thalis",
    category: "Meals",
    image:
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400&h=300&fit=crop",
    rating: 4.3,
    reviews: 156,
    distance: 0.3,
    estimatedDelivery: "25-30 mins",
    isOpen: false,
    openingTime: "11:00 AM",
    closingTime: "9:00 PM",
  },
  {
    id: "4",
    name: "Street Delights",
    description: "Chaat, pani puri and street food",
    category: "Street Food",
    image:
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&h=300&fit=crop",
    rating: 4.6,
    reviews: 203,
    distance: 0.4,
    estimatedDelivery: "20-25 mins",
    isOpen: true,
    openingTime: "4:00 PM",
    closingTime: "11:00 PM",
    specialOffers: "Buy 2 Get 1 Free on Pani Puri",
  },
  {
    id: "5",
    name: "Juice Junction",
    description: "Fresh fruit juices and smoothies",
    category: "Beverages",
    image:
      "https://images.unsplash.com/photo-1613478223719-2ab802602423?w=400&h=300&fit=crop",
    rating: 4.4,
    reviews: 67,
    distance: 0.5,
    estimatedDelivery: "15-20 mins",
    isOpen: true,
    openingTime: "7:00 AM",
    closingTime: "10:00 PM",
  },
];

const categories = [
  "All",
  "Snacks",
  "Beverages",
  "Meals",
  "Street Food",
  "Desserts",
];

export default function VendorsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const [vendors, setVendors] = useState<Vendor[]>(mockVendors);
  const [filteredVendors, setFilteredVendors] = useState<Vendor[]>(mockVendors);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState<"distance" | "rating" | "name">(
    "distance"
  );
  const [refreshing, setRefreshing] = useState(false);

  React.useEffect(() => {
    let filtered = vendors;

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(
        (vendor) =>
          vendor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          vendor.description
            .toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          vendor.category.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by category
    if (selectedCategory !== "All") {
      filtered = filtered.filter(
        (vendor) => vendor.category === selectedCategory
      );
    }

    // Sort vendors
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "distance":
          return a.distance - b.distance;
        case "rating":
          return b.rating - a.rating;
        case "name":
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });

    setFilteredVendors(filtered);
  }, [searchQuery, selectedCategory, sortBy, vendors]);

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  const handleVendorPress = (vendor: Vendor) => {
    router.push(`/vendor/${vendor.id}`);
  };

  const renderVendorItem = ({ item: vendor }: { item: Vendor }) => (
    <TouchableOpacity
      onPress={() => handleVendorPress(vendor)}
      className="mb-4"
      activeOpacity={0.8}
    >
      <ThemedView className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
        {/* Vendor Image */}
        <View className="relative">
          <Image
            source={{ uri: vendor.image }}
            style={{ width: "100%", height: 160 }}
            contentFit="cover"
          />

          {/* Status Badge */}
          <View
            className={`absolute top-3 left-3 px-2 py-1 rounded-full ${
              vendor.isOpen ? "bg-green-500" : "bg-red-500"
            }`}
          >
            <ThemedText className="text-white text-xs font-medium">
              {vendor.isOpen ? "Open" : "Closed"}
            </ThemedText>
          </View>

          {/* Special Offer Badge */}
          {vendor.specialOffers && (
            <View className="absolute top-3 right-3 bg-orange-500 px-2 py-1 rounded-full">
              <ThemedText className="text-white text-xs font-medium">
                Offer
              </ThemedText>
            </View>
          )}

          {/* Distance Badge */}
          <View className="absolute bottom-3 right-3 bg-black/70 px-2 py-1 rounded-full">
            <ThemedText className="text-white text-xs">
              {vendor.distance} km
            </ThemedText>
          </View>
        </View>

        {/* Vendor Info */}
        <View className="p-4">
          <View className="flex-row justify-between items-start mb-2">
            <View className="flex-1">
              <ThemedText type="defaultSemiBold" className="mb-1">
                {vendor.name}
              </ThemedText>
              <ThemedText className="text-sm opacity-70 mb-1">
                {vendor.description}
              </ThemedText>
              <ThemedText className="text-xs opacity-60">
                {vendor.category}
              </ThemedText>
            </View>

            <View className="items-end">
              <View className="flex-row items-center mb-1">
                <Ionicons name="star" size={14} color="#FFC107" />
                <ThemedText className="text-sm font-medium ml-1">
                  {vendor.rating}
                </ThemedText>
                <ThemedText className="text-xs opacity-60 ml-1">
                  ({vendor.reviews})
                </ThemedText>
              </View>
            </View>
          </View>

          {/* Timing and Delivery */}
          <View className="flex-row justify-between items-center mb-3">
            <View className="flex-row items-center">
              <Ionicons name="time-outline" size={14} color={colors.text} />
              <ThemedText className="text-xs opacity-70 ml-1">
                {vendor.openingTime} - {vendor.closingTime}
              </ThemedText>
            </View>

            <View className="flex-row items-center">
              <Ionicons
                name="bicycle-outline"
                size={14}
                color={colors.primary}
              />
              <ThemedText
                className="text-xs font-medium ml-1"
                style={{ color: colors.primary }}
              >
                {vendor.estimatedDelivery}
              </ThemedText>
            </View>
          </View>

          {/* Special Offer */}
          {vendor.specialOffers && (
            <View className="bg-orange-50 dark:bg-orange-900/20 p-2 rounded-lg">
              <ThemedText className="text-orange-600 dark:text-orange-400 text-xs">
                🎉 {vendor.specialOffers}
              </ThemedText>
            </View>
          )}
        </View>
      </ThemedView>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        {/* Header */}
        <View className="flex-row items-center px-4 py-4 border-b border-gray-200 dark:border-gray-700">
          <TouchableOpacity onPress={() => router.back()} className="mr-4">
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <ThemedText type="title">All Vendors</ThemedText>
        </View>

        {/* Search Bar */}
        <View className="px-4 py-4">
          <View className="flex-row items-center bg-gray-100 dark:bg-gray-800 rounded-2xl px-4 py-3">
            <Ionicons name="search-outline" size={20} color={colors.text} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search vendors..."
              placeholderTextColor={colors.text + "80"}
              className="flex-1 ml-3 text-base"
              style={{ color: colors.text }}
            />
          </View>
        </View>

        {/* Filters */}
        <View className="px-4 pb-4">
          {/* Categories */}
          <FlatList
            data={categories}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8 }}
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

          {/* Sort Options */}
          <View className="flex-row items-center justify-between mt-4">
            <ThemedText className="opacity-70">
              {filteredVendors.length} vendors found
            </ThemedText>

            <View className="flex-row items-center">
              <ThemedText className="text-sm opacity-70 mr-2">
                Sort by:
              </ThemedText>
              <TouchableOpacity
                onPress={() => {
                  const options = ["distance", "rating", "name"] as const;
                  const currentIndex = options.indexOf(sortBy);
                  const nextIndex = (currentIndex + 1) % options.length;
                  setSortBy(options[nextIndex]);
                }}
                className="flex-row items-center bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-lg"
              >
                <ThemedText className="text-sm font-medium capitalize">
                  {sortBy}
                </ThemedText>
                <Ionicons name="chevron-down" size={16} color={colors.text} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Vendors List */}
        <FlatList
          data={filteredVendors}
          renderItem={renderVendorItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, paddingTop: 0 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <View className="flex-1 justify-center items-center py-12">
              <Ionicons
                name="storefront-outline"
                size={64}
                color={colors.text}
              />
              <ThemedText type="title" className="mt-4 mb-2 text-center">
                No vendors found
              </ThemedText>
              <ThemedText className="text-center opacity-70">
                Try adjusting your search or filters
              </ThemedText>
            </View>
          }
        />
      </ThemedView>
    </SafeAreaView>
  );
}

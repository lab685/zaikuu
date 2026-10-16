import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useCurrentUser } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useRemoveFavorite, useUserFavorites } from "@/hooks/useUsers";
import { Product } from "@/models/productsModels";
import { Store } from "@/models/storesModels";
import { UserFavorite } from "@/models/usersModels";
import {
  getProductCategoryLabel,
  getStoreCategoryLabel,
} from "@/utils/commonUtils";
import { showErrorToast, showSuccessToast } from "@/utils/toastUtils";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type FavoriteTab = "stores" | "products";

// Type for favorite with relations
interface FavoriteWithRelations extends UserFavorite {
  store?: Store;
  product?: Product;
}

export default function FavoritesScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { data } = useCurrentUser();
  const user = data?.user;

  const [activeTab, setActiveTab] = useState<FavoriteTab>("stores");
  const [refreshing, setRefreshing] = useState(false);

  const {
    data: favorites = [],
    isLoading,
    refetch,
  } = useUserFavorites(user?.user_id || "");
  const removeFavoriteMutation = useRemoveFavorite();

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const storeFavorites = favorites.filter((fav) => fav.store_id);
  const productFavorites = favorites.filter((fav) => fav.product_id);

  const handleRemoveFavorite = (favorite: FavoriteWithRelations) => {
    const itemName = favorite.store?.name || favorite.product?.name || "item";

    Alert.alert(
      "Remove Favorite",
      `Remove "${itemName}" from your favorites?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              await removeFavoriteMutation.mutateAsync({
                favoriteId: favorite.id,
                userId: favorite.user_id,
                storeId: favorite.store_id ?? undefined,
                productId: favorite.product_id ?? undefined,
              });
              showSuccessToast("Success", "Removed from favorites!");
            } catch {
              showErrorToast("Error", "Failed to remove favorite");
            }
          },
        },
      ]
    );
  };

  const handleStorePress = (storeId: string) => {
    router.push(`/vendor/${storeId}`);
  };

  const handleProductPress = (productId: string) => {
    router.push(`/product/${productId}`);
  };

  const renderStoreItem = ({ item }: { item: FavoriteWithRelations }) => {
    if (!item.store_id) return null;

    return (
      <TouchableOpacity
        onPress={() => handleStorePress(item.store_id!)}
        className="mb-3"
        activeOpacity={0.7}
      >
        <ThemedView className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700 shadow-sm">
          <View className="flex-row">
            {item.store?.store_images && item.store.store_images.length > 0 ? (
              <Image
                source={{ uri: item.store.store_images[0] }}
                style={{ width: 80, height: 80, borderRadius: 12 }}
                contentFit="cover"
              />
            ) : (
              <View
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 12,
                  backgroundColor: colors.primary + "20",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons name="storefront" size={32} color={colors.primary} />
              </View>
            )}

            <View className="flex-1 ml-3">
              <View className="flex-row justify-between items-start">
                <View className="flex-1">
                  <ThemedText type="defaultSemiBold" className="mb-1">
                    {item.store?.name || "Unknown Store"}
                  </ThemedText>
                  <ThemedText className="text-sm opacity-70 mb-1">
                    {getStoreCategoryLabel(item.store?.category)}
                  </ThemedText>
                  {item.store?.description && (
                    <ThemedText
                      className="text-sm opacity-60"
                      numberOfLines={2}
                    >
                      {item.store.description}
                    </ThemedText>
                  )}
                </View>

                <TouchableOpacity
                  onPress={() => handleRemoveFavorite(item)}
                  className="ml-2 p-1"
                  activeOpacity={0.7}
                >
                  <Ionicons name="heart" size={24} color="#EF4444" />
                </TouchableOpacity>
              </View>

              <View className="flex-row items-center mt-2">
                {item.store?.average_rating && (
                  <View className="flex-row items-center mr-3">
                    <Ionicons name="star" size={16} color="#EAB308" />
                    <ThemedText className="text-sm ml-1">
                      {item.store.average_rating.toFixed(1)}
                    </ThemedText>
                  </View>
                )}
                {item.store?.total_reviews !== undefined && (
                  <View className="flex-row items-center">
                    <Ionicons
                      name="chatbubble-outline"
                      size={16}
                      color={colors.text}
                      style={{ opacity: 0.6 }}
                    />
                    <ThemedText className="text-sm ml-1 opacity-60">
                      {item.store.total_reviews} reviews
                    </ThemedText>
                  </View>
                )}
              </View>
            </View>
          </View>
        </ThemedView>
      </TouchableOpacity>
    );
  };

  const renderProductItem = ({ item }: { item: FavoriteWithRelations }) => {
    if (!item.product_id) return null;

    return (
      <TouchableOpacity
        onPress={() => handleProductPress(item.product_id!)}
        className="mb-3"
        activeOpacity={0.7}
      >
        <ThemedView className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700 shadow-sm">
          <View className="flex-row">
            {item.product?.product_images &&
            item.product.product_images.length > 0 ? (
              <Image
                source={{ uri: item.product.product_images[0] }}
                style={{ width: 80, height: 80, borderRadius: 12 }}
                contentFit="cover"
              />
            ) : (
              <View
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 12,
                  backgroundColor: colors.primary + "20",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons
                  name="cube-outline"
                  size={32}
                  color={colors.primary}
                />
              </View>
            )}

            <View className="flex-1 ml-3">
              <View className="flex-row justify-between items-start">
                <View className="flex-1">
                  <ThemedText type="defaultSemiBold" className="mb-1">
                    {item.product?.name || "Unknown Product"}
                  </ThemedText>
                  <ThemedText className="text-sm opacity-70 mb-1">
                    {getProductCategoryLabel(item.product?.category)}
                  </ThemedText>
                  {item.product?.description && (
                    <ThemedText
                      className="text-sm opacity-60"
                      numberOfLines={2}
                    >
                      {item.product.description}
                    </ThemedText>
                  )}
                </View>

                <TouchableOpacity
                  onPress={() => handleRemoveFavorite(item)}
                  className="ml-2 p-1"
                  activeOpacity={0.7}
                >
                  <Ionicons name="heart" size={24} color="#EF4444" />
                </TouchableOpacity>
              </View>

              <View className="flex-row items-center justify-between mt-2">
                <ThemedText
                  className="font-bold text-lg"
                  style={{ color: colors.primary }}
                >
                  ₹{item.product?.price || "0.00"}
                </ThemedText>
              </View>
            </View>
          </View>
        </ThemedView>
      </TouchableOpacity>
    );
  };

  if (!user) {
    return (
      <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
        <ThemedView className="flex-1 justify-center items-center px-8">
          <Ionicons
            name="heart-outline"
            size={64}
            color={colors.text}
            style={{ opacity: 0.3 }}
          />
          <ThemedText className="text-center opacity-70 mb-2 mt-4 text-lg font-semibold">
            Please log in
          </ThemedText>
          <ThemedText className="text-center opacity-60 mb-6">
            Log in to view your favorite stores and products
          </ThemedText>
          <TouchableOpacity
            onPress={() => router.push("/auth/login")}
            className="px-6 py-3 rounded-2xl"
            style={{ backgroundColor: colors.primary }}
            activeOpacity={0.8}
          >
            <ThemedText className="text-white font-semibold">Log In</ThemedText>
          </TouchableOpacity>
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
      <ThemedView className="flex-1">
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-200 dark:border-gray-700">
          <TouchableOpacity onPress={() => router.back()} className="p-1">
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <ThemedText type="title">Favorites</ThemedText>
          <View className="w-8" />
        </View>

        {/* Tab Selector */}
        <View className="flex-row mx-4 mt-4 mb-2 p-1 rounded-2xl bg-gray-100 dark:bg-gray-800">
          <TouchableOpacity
            onPress={() => setActiveTab("stores")}
            className="flex-1 py-3 rounded-xl"
            style={{
              backgroundColor:
                activeTab === "stores" ? colors.primary : "transparent",
            }}
          >
            <ThemedText
              className="text-center font-semibold"
              style={{
                color: activeTab === "stores" ? "white" : colors.text,
              }}
            >
              Stores ({storeFavorites.length})
            </ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setActiveTab("products")}
            className="flex-1 py-3 rounded-xl"
            style={{
              backgroundColor:
                activeTab === "products" ? colors.primary : "transparent",
            }}
          >
            <ThemedText
              className="text-center font-semibold"
              style={{
                color: activeTab === "products" ? "white" : colors.text,
              }}
            >
              Products ({productFavorites.length})
            </ThemedText>
          </TouchableOpacity>
        </View>

        {/* Content */}
        <View className="flex-1 px-4">
          {isLoading ? (
            <View className="flex-1 justify-center items-center">
              <ActivityIndicator size="large" color={colors.primary} />
              <ThemedText className="mt-4 opacity-70">
                Loading favorites...
              </ThemedText>
            </View>
          ) : (
            <>
              {activeTab === "stores" ? (
                storeFavorites.length === 0 ? (
                  <View className="flex-1 justify-center items-center px-8">
                    <Ionicons
                      name="storefront-outline"
                      size={64}
                      color={colors.text}
                      style={{ opacity: 0.3 }}
                    />
                    <ThemedText className="text-center opacity-70 mb-2 mt-4 text-lg font-semibold">
                      No favorite stores yet
                    </ThemedText>
                    <ThemedText className="text-center opacity-60 mb-6">
                      Start exploring and add stores to your favorites!
                    </ThemedText>
                    <TouchableOpacity
                      onPress={() => router.push("/(tabs)/explore")}
                      className="px-6 py-3 rounded-2xl"
                      style={{ backgroundColor: colors.primary }}
                      activeOpacity={0.8}
                    >
                      <ThemedText className="text-white font-semibold">
                        Explore Stores
                      </ThemedText>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <FlatList
                    data={storeFavorites}
                    renderItem={renderStoreItem}
                    keyExtractor={(item) => item.id}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingTop: 8, paddingBottom: 20 }}
                    refreshControl={
                      <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={colors.primary}
                      />
                    }
                  />
                )
              ) : productFavorites.length === 0 ? (
                <View className="flex-1 justify-center items-center px-8">
                  <Ionicons
                    name="cube-outline"
                    size={64}
                    color={colors.text}
                    style={{ opacity: 0.3 }}
                  />
                  <ThemedText className="text-center opacity-70 mb-2 mt-4 text-lg font-semibold">
                    No favorite products yet
                  </ThemedText>
                  <ThemedText className="text-center opacity-60 mb-6">
                    Browse products and add them to your favorites!
                  </ThemedText>
                  <TouchableOpacity
                    onPress={() => router.push("/(tabs)/explore")}
                    className="px-6 py-3 rounded-2xl"
                    style={{ backgroundColor: colors.primary }}
                    activeOpacity={0.8}
                  >
                    <ThemedText className="text-white font-semibold">
                      Browse Products
                    </ThemedText>
                  </TouchableOpacity>
                </View>
              ) : (
                <FlatList
                  data={productFavorites}
                  renderItem={renderProductItem}
                  keyExtractor={(item) => item.id}
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{ paddingTop: 8, paddingBottom: 20 }}
                  refreshControl={
                    <RefreshControl
                      refreshing={refreshing}
                      onRefresh={onRefresh}
                      tintColor={colors.primary}
                    />
                  }
                />
              )}
            </>
          )}
        </View>
      </ThemedView>
    </SafeAreaView>
  );
}

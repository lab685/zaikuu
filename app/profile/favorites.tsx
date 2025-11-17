import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useCurrentUser } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useRemoveFavorite, useUserFavorites } from "@/hooks/useUsers";
import { showErrorToast, showSuccessToast } from "@/utils/toastUtils";
import { router } from "expo-router";
import React, { useState } from "react";
import { Alert, FlatList, Image, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type FavoriteTab = "stores" | "products";

export default function FavoritesScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { data } = useCurrentUser();
  const user = data?.user;

  const [activeTab, setActiveTab] = useState<FavoriteTab>("stores");

  const { data: favorites = [], isLoading } = useUserFavorites(
    user?.user_id || ""
  );
  const removeFavoriteMutation = useRemoveFavorite();

  const storeFavorites = favorites.filter((fav) => fav.store_id);
  const productFavorites = favorites.filter((fav) => fav.product_id);

  const handleRemoveFavorite = (favorite: any) => {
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
              await removeFavoriteMutation.mutateAsync(favorite.id);
              showSuccessToast("Success", "Removed from favorites!");
            } catch (error) {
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

  const renderStoreItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      onPress={() => handleStorePress(item.store_id)}
      className="mb-3"
    >
      <ThemedView className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700">
        <View className="flex-row">
          {item.store?.logo_url ? (
            <Image
              source={{ uri: item.store.logo_url }}
              className="w-16 h-16 rounded-lg"
            />
          ) : (
            <View
              className="w-16 h-16 rounded-lg items-center justify-center"
              style={{ backgroundColor: colors.primary + "20" }}
            >
              <ThemedText
                className="text-lg font-bold"
                style={{ color: colors.primary }}
              >
                {item.store?.name?.charAt(0).toUpperCase() || "S"}
              </ThemedText>
            </View>
          )}

          <View className="flex-1 ml-3">
            <View className="flex-row justify-between items-start">
              <View className="flex-1">
                <ThemedText type="defaultSemiBold" className="mb-1">
                  {item.store?.name || "Unknown Store"}
                </ThemedText>
                <ThemedText className="text-sm opacity-70 mb-1">
                  {item.store?.category || "Store"}
                </ThemedText>
                {item.store?.description && (
                  <ThemedText className="text-sm opacity-60" numberOfLines={2}>
                    {item.store.description}
                  </ThemedText>
                )}
              </View>

              <TouchableOpacity
                onPress={() => handleRemoveFavorite(item)}
                className="ml-2 p-2"
              >
                <ThemedText className="text-red-500">♥</ThemedText>
              </TouchableOpacity>
            </View>

            <View className="flex-row items-center mt-2">
              {item.store?.rating && (
                <View className="flex-row items-center mr-3">
                  <ThemedText className="text-yellow-500 mr-1">★</ThemedText>
                  <ThemedText className="text-sm">
                    {item.store.rating}
                  </ThemedText>
                </View>
              )}
              {item.store?.delivery_time && (
                <ThemedText className="text-sm opacity-60">
                  {item.store.delivery_time} min
                </ThemedText>
              )}
            </View>
          </View>
        </View>
      </ThemedView>
    </TouchableOpacity>
  );

  const renderProductItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      onPress={() => handleProductPress(item.product_id)}
      className="mb-3"
    >
      <ThemedView className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700">
        <View className="flex-row">
          {item.product?.image_url ? (
            <Image
              source={{ uri: item.product.image_url }}
              className="w-16 h-16 rounded-lg"
            />
          ) : (
            <View
              className="w-16 h-16 rounded-lg items-center justify-center"
              style={{ backgroundColor: colors.primary + "20" }}
            >
              <ThemedText
                className="text-lg font-bold"
                style={{ color: colors.primary }}
              >
                {item.product?.name?.charAt(0).toUpperCase() || "P"}
              </ThemedText>
            </View>
          )}

          <View className="flex-1 ml-3">
            <View className="flex-row justify-between items-start">
              <View className="flex-1">
                <ThemedText type="defaultSemiBold" className="mb-1">
                  {item.product?.name || "Unknown Product"}
                </ThemedText>
                <ThemedText className="text-sm opacity-70 mb-1">
                  {item.product?.category || "Product"}
                </ThemedText>
                {item.product?.description && (
                  <ThemedText className="text-sm opacity-60" numberOfLines={2}>
                    {item.product.description}
                  </ThemedText>
                )}
              </View>

              <TouchableOpacity
                onPress={() => handleRemoveFavorite(item)}
                className="ml-2 p-2"
              >
                <ThemedText className="text-red-500">♥</ThemedText>
              </TouchableOpacity>
            </View>

            <View className="flex-row items-center justify-between mt-2">
              <ThemedText
                className="font-semibold"
                style={{ color: colors.primary }}
              >
                ${item.product?.price || "0.00"}
              </ThemedText>
              {item.product?.rating && (
                <View className="flex-row items-center">
                  <ThemedText className="text-yellow-500 mr-1">★</ThemedText>
                  <ThemedText className="text-sm">
                    {item.product.rating}
                  </ThemedText>
                </View>
              )}
            </View>
          </View>
        </View>
      </ThemedView>
    </TouchableOpacity>
  );

  if (!user) {
    return (
      <SafeAreaView className="flex-1">
        <ThemedView className="flex-1 justify-center items-center">
          <ThemedText>Please log in to view your favorites</ThemedText>
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-200 dark:border-gray-700">
          <TouchableOpacity onPress={() => router.back()}>
            <ThemedText className="text-blue-500">Back</ThemedText>
          </TouchableOpacity>
          <ThemedText type="subtitle">Favorites</ThemedText>
          <View className="w-12" />
        </View>

        {/* Tab Selector */}
        <View className="flex-row mx-4 mt-4 mb-2">
          <TouchableOpacity
            onPress={() => setActiveTab("stores")}
            className={`flex-1 py-3 rounded-l-lg border ${
              activeTab === "stores"
                ? "bg-blue-500 border-blue-500"
                : "border-gray-300 dark:border-gray-600"
            }`}
          >
            <ThemedText
              className={`text-center font-medium ${
                activeTab === "stores" ? "text-white" : ""
              }`}
            >
              Stores ({storeFavorites.length})
            </ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setActiveTab("products")}
            className={`flex-1 py-3 rounded-r-lg border ${
              activeTab === "products"
                ? "bg-blue-500 border-blue-500"
                : "border-gray-300 dark:border-gray-600"
            }`}
          >
            <ThemedText
              className={`text-center font-medium ${
                activeTab === "products" ? "text-white" : ""
              }`}
            >
              Products ({productFavorites.length})
            </ThemedText>
          </TouchableOpacity>
        </View>

        {/* Content */}
        <View className="flex-1 px-4">
          {isLoading ? (
            <View className="flex-1 justify-center items-center">
              <ThemedText>Loading favorites...</ThemedText>
            </View>
          ) : (
            <>
              {activeTab === "stores" ? (
                storeFavorites.length === 0 ? (
                  <View className="flex-1 justify-center items-center">
                    <ThemedText className="text-center opacity-70 mb-4">
                      No favorite stores yet.{"\n"}Start exploring and add
                      stores to your favorites!
                    </ThemedText>
                    <TouchableOpacity
                      onPress={() => router.push("/(tabs)/explore")}
                      className="bg-blue-500 px-6 py-3 rounded-lg"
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
                  />
                )
              ) : productFavorites.length === 0 ? (
                <View className="flex-1 justify-center items-center">
                  <ThemedText className="text-center opacity-70 mb-4">
                    No favorite products yet.{"\n"}Browse products and add them
                    to your favorites!
                  </ThemedText>
                  <TouchableOpacity
                    onPress={() => router.push("/(tabs)/explore")}
                    className="bg-blue-500 px-6 py-3 rounded-lg"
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
                />
              )}
            </>
          )}
        </View>
      </ThemedView>
    </SafeAreaView>
  );
}

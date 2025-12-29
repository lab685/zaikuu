import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { getProductCategoryText } from "@/helpers/product";
import { useCurrentUser } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useProductAnalytics } from "@/hooks/useOrders";
import { useProductsByStore } from "@/hooks/useProducts";
import { useStoreByUser } from "@/hooks/useStores";
import { TimePeriod } from "@/models/ordersModels";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function InventoryStatusScreen() {
  const { data } = useCurrentUser();
  const user = data?.user;
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>("month");

  const { data: store, isLoading: isStoreLoading } = useStoreByUser(
    user?.user_id
  );

  const sellerId = user?.user_id || "";

  // Fetch products and analytics
  const { data: products, isLoading: isLoadingProducts } = useProductsByStore(
    store?.id || ""
  );
  const { data: productAnalytics, isLoading: isLoadingAnalytics } =
    useProductAnalytics(sellerId, selectedPeriod);

  // Analyze inventory
  const inventoryAnalysis = useMemo(() => {
    if (!products || products.length === 0) {
      return {
        totalProducts: 0,
        availableProducts: 0,
        unavailableProducts: 0,
        lowPerforming: [],
        highPerforming: [],
        recommendations: [],
      };
    }

    const available = products.filter((p) => p.is_available);
    const unavailable = products.filter((p) => !p.is_available);

    // Combine products with analytics data
    const productsWithSales = products.map((product) => {
      const analytics = productAnalytics?.best_selling?.find(
        (a: any) => a.product_id === product.id
      );
      return {
        ...product,
        totalSold: analytics?.units_sold || 0,
        revenue: analytics?.total_revenue || 0,
      };
    });

    // Sort by sales performance
    const sortedByPerformance = [...productsWithSales].sort(
      (a, b) => b.totalSold - a.totalSold
    );

    // Low performing (bottom 20% with sales)
    const productsWithSales_filtered = sortedByPerformance.filter(
      (p) => p.totalSold > 0
    );
    const lowPerformingCount = Math.max(
      1,
      Math.floor(productsWithSales_filtered.length * 0.2)
    );
    const lowPerforming = productsWithSales_filtered.slice(-lowPerformingCount);

    // High performing (top products)
    const highPerforming = sortedByPerformance.slice(0, 5);

    // Generate recommendations
    const recommendations = [];

    // Unavailable products recommendation
    if (unavailable.length > 0) {
      recommendations.push({
        type: "unavailable",
        title: "Update Unavailable Items",
        description: `You have ${unavailable.length} unavailable item${
          unavailable.length > 1 ? "s" : ""
        }. Consider removing or restocking them.`,
        icon: "alert-circle" as keyof typeof Ionicons.glyphMap,
        color: "#EF4444",
        action: "Review Items",
      });
    }

    // Low performing products recommendation
    if (lowPerforming.length > 0 && lowPerforming[0].totalSold > 0) {
      recommendations.push({
        type: "low-performing",
        title: "Low Performing Products",
        description: `${lowPerforming.length} product${
          lowPerforming.length > 1 ? "s are" : " is"
        } underperforming. Consider promotions or recipe improvements.`,
        icon: "trending-down" as keyof typeof Ionicons.glyphMap,
        color: "#F59E0B",
        action: "View Products",
      });
    }

    // Add products recommendation
    if (products.length < 10) {
      recommendations.push({
        type: "add-products",
        title: "Expand Your Menu",
        description: `You have ${products.length} products. Adding more variety can attract more customers.`,
        icon: "add-circle" as keyof typeof Ionicons.glyphMap,
        color: "#10B981",
        action: "Add Products",
      });
    }

    // Bestsellers recommendation
    if (highPerforming.length > 0 && highPerforming[0].totalSold > 0) {
      recommendations.push({
        type: "bestsellers",
        title: "Promote Bestsellers",
        description: `Your top ${highPerforming.length} products are driving sales. Feature them prominently.`,
        icon: "star" as keyof typeof Ionicons.glyphMap,
        color: "#3B82F6",
        action: "View Bestsellers",
      });
    }

    return {
      totalProducts: products.length,
      availableProducts: available.length,
      unavailableProducts: unavailable.length,
      lowPerforming,
      highPerforming,
      recommendations,
    };
  }, [products, productAnalytics]);

  const periods: TimePeriod[] = ["today", "week", "month"];

  if (!user) {
    return (
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ThemedView className="flex-1 justify-center items-center">
          <ThemedText>Please log in to view inventory status</ThemedText>
        </ThemedView>
      </SafeAreaView>
    );
  }

  if (isStoreLoading || isLoadingProducts || isLoadingAnalytics) {
    return (
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ThemedView className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={colors.tint} />
          <ThemedText className="mt-4">Loading inventory...</ThemedText>
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        {/* Header */}
        <View className="p-4 border-b" style={{ borderColor: colors.border }}>
          <View className="flex-row items-center mb-3">
            <TouchableOpacity onPress={() => router.back()} className="mr-4">
              <Ionicons name="arrow-back" size={24} color={colors.text} />
            </TouchableOpacity>
            <View className="flex-1">
              <ThemedText className="text-2xl font-bold">
                Inventory Status
              </ThemedText>
              {store && (
                <ThemedText className="text-sm opacity-70 mt-1">
                  {store.name}
                </ThemedText>
              )}
            </View>
          </View>

          {/* Period Selector */}
          <View className="flex-row gap-x-2">
            {periods.map((period) => (
              <TouchableOpacity
                key={period}
                onPress={() => setSelectedPeriod(period)}
                className={`flex-1 py-2 px-4 rounded-xl ${
                  selectedPeriod === period
                    ? "bg-primary-500"
                    : "bg-gray-200 dark:bg-gray-700"
                }`}
              >
                <ThemedText
                  className={`text-center text-sm font-medium ${
                    selectedPeriod === period ? "text-white" : ""
                  }`}
                >
                  {period === "today"
                    ? "Today"
                    : period.charAt(0).toUpperCase() + period.slice(1)}
                </ThemedText>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {/* Inventory Overview */}
          <View className="p-4">
            <ThemedText className="text-lg font-semibold mb-4">
              Inventory Overview
            </ThemedText>

            <View className="flex-row gap-x-3 mb-3">
              <View
                className="flex-1 p-4 rounded-2xl"
                style={{
                  backgroundColor: colors.tint + "15",
                  borderWidth: 1,
                  borderColor: colors.tint + "30",
                }}
              >
                <View className="flex-row items-center mb-2">
                  <Ionicons name="cube" size={20} color={colors.tint} />
                  <ThemedText className="text-xs opacity-70 ml-2">
                    Total Items
                  </ThemedText>
                </View>
                <ThemedText className="text-3xl font-bold">
                  {inventoryAnalysis.totalProducts}
                </ThemedText>
              </View>

              <View
                className="flex-1 p-4 rounded-2xl"
                style={{
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <View className="flex-row items-center mb-2">
                  <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                  <ThemedText className="text-xs opacity-70 ml-2">
                    Available
                  </ThemedText>
                </View>
                <ThemedText className="text-3xl font-bold text-green-500">
                  {inventoryAnalysis.availableProducts}
                </ThemedText>
              </View>
            </View>

            <View
              className="p-4 rounded-2xl"
              style={{
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center">
                  <Ionicons name="close-circle" size={20} color="#EF4444" />
                  <ThemedText className="text-sm opacity-70 ml-2">
                    Unavailable Items
                  </ThemedText>
                </View>
                <ThemedText className="text-2xl font-bold text-red-500">
                  {inventoryAnalysis.unavailableProducts}
                </ThemedText>
              </View>
              {inventoryAnalysis.unavailableProducts > 0 && (
                <View className="mt-3">
                  <View className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <View
                      className="h-full rounded-full bg-red-500"
                      style={{
                        width: `${
                          (inventoryAnalysis.unavailableProducts /
                            inventoryAnalysis.totalProducts) *
                          100
                        }%` as any,
                      }}
                    />
                  </View>
                </View>
              )}
            </View>
          </View>

          {/* Recommendations */}
          {inventoryAnalysis.recommendations.length > 0 && (
            <View className="p-4">
              <ThemedText className="text-lg font-semibold mb-4">
                Recommendations
              </ThemedText>

              <View className="gap-y-3">
                {inventoryAnalysis.recommendations.map((rec, index) => (
                  <View
                    key={index}
                    className="p-4 rounded-2xl"
                    style={{
                      backgroundColor: colors.surface,
                      borderWidth: 1,
                      borderColor: colors.border,
                    }}
                  >
                    <View className="flex-row items-start mb-3">
                      <View
                        className="w-10 h-10 rounded-xl items-center justify-center mr-3"
                        style={{ backgroundColor: rec.color + "20" }}
                      >
                        <Ionicons name={rec.icon} size={20} color={rec.color} />
                      </View>
                      <View className="flex-1">
                        <ThemedText className="font-semibold mb-1">
                          {rec.title}
                        </ThemedText>
                        <ThemedText className="text-sm opacity-70">
                          {rec.description}
                        </ThemedText>
                      </View>
                    </View>
                    <TouchableOpacity
                      className="py-2 px-4 rounded-xl self-start"
                      style={{ backgroundColor: rec.color + "20" }}
                      onPress={() => {
                        if (rec.type === "add-products") {
                          router.push("/vendor/add-product");
                        }
                      }}
                    >
                      <ThemedText
                        className="text-sm font-medium"
                        style={{ color: rec.color }}
                      >
                        {rec.action}
                      </ThemedText>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Top Performers */}
          {inventoryAnalysis.highPerforming.length > 0 &&
            inventoryAnalysis.highPerforming[0].totalSold > 0 && (
              <View className="p-4">
                <ThemedText className="text-lg font-semibold mb-4">
                  Best Sellers
                </ThemedText>

                <View className="gap-y-3">
                  {inventoryAnalysis.highPerforming.map((product, index) => (
                    <TouchableOpacity
                      key={product.id}
                      onPress={() =>
                        router.push({
                          pathname: "/vendor/add-product",
                          params: { productData: JSON.stringify(product) },
                        })
                      }
                      className="rounded-2xl"
                      style={{
                        backgroundColor: colors.surface,
                        borderWidth: 1,
                        borderColor: colors.border,
                      }}
                    >
                      <View className="flex-row items-center p-4">
                        <View
                          className="w-8 h-8 rounded-full items-center justify-center mr-3"
                          style={{
                            backgroundColor:
                              index === 0
                                ? "#FFD700"
                                : index === 1
                                  ? "#C0C0C0"
                                  : index === 2
                                    ? "#CD7F32"
                                    : colors.tint + "30",
                          }}
                        >
                          <ThemedText className="text-white font-bold text-xs">
                            {index + 1}
                          </ThemedText>
                        </View>

                        <Image
                          source={{
                            uri:
                              product.product_images &&
                              product.product_images.length > 0
                                ? product.product_images[0]
                                : "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100&h=100&fit=crop",
                          }}
                          style={{
                            width: 50,
                            height: 50,
                            borderRadius: 8,
                            marginRight: 12,
                          }}
                        />

                        <View className="flex-1">
                          <ThemedText className="font-semibold mb-1">
                            {product.name}
                          </ThemedText>
                          <View className="flex-row items-center">
                            <ThemedText className="text-xs opacity-60 mr-3">
                              {getProductCategoryText(product.category)}
                            </ThemedText>
                            <View className="flex-row items-center">
                              <Ionicons
                                name="bag-check"
                                size={12}
                                color={colors.tint}
                              />
                              <ThemedText
                                className="text-xs font-medium ml-1"
                                style={{ color: colors.tint }}
                              >
                                {product.totalSold} sold
                              </ThemedText>
                            </View>
                          </View>
                        </View>

                        <ThemedText className="font-bold">
                          ₹{product.revenue.toLocaleString()}
                        </ThemedText>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

          {/* Low Performers */}
          {inventoryAnalysis.lowPerforming.length > 0 &&
            inventoryAnalysis.lowPerforming[0].totalSold > 0 && (
              <View className="p-4">
                <ThemedText className="text-lg font-semibold mb-4">
                  Needs Attention
                </ThemedText>

                <View className="gap-y-3">
                  {inventoryAnalysis.lowPerforming.map((product) => (
                    <TouchableOpacity
                      key={product.id}
                      onPress={() =>
                        router.push({
                          pathname: "/vendor/add-product",
                          params: { productData: JSON.stringify(product) },
                        })
                      }
                      className="rounded-2xl"
                      style={{
                        backgroundColor: colors.surface,
                        borderWidth: 1,
                        borderColor: "#F59E0B40",
                      }}
                    >
                      <View className="flex-row items-center p-4">
                        <Image
                          source={{
                            uri:
                              product.product_images &&
                              product.product_images.length > 0
                                ? product.product_images[0]
                                : "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100&h=100&fit=crop",
                          }}
                          style={{
                            width: 50,
                            height: 50,
                            borderRadius: 8,
                            marginRight: 12,
                          }}
                        />

                        <View className="flex-1">
                          <ThemedText className="font-semibold mb-1">
                            {product.name}
                          </ThemedText>
                          <View className="flex-row items-center">
                            <ThemedText className="text-xs opacity-60 mr-3">
                              {getProductCategoryText(product.category)}
                            </ThemedText>
                            <View className="flex-row items-center">
                              <Ionicons
                                name="trending-down"
                                size={12}
                                color="#F59E0B"
                              />
                              <ThemedText className="text-xs text-orange-500 font-medium ml-1">
                                Only {product.totalSold} sold
                              </ThemedText>
                            </View>
                          </View>
                        </View>

                        <View className="bg-orange-100 dark:bg-orange-900/30 px-3 py-1 rounded-full">
                          <ThemedText className="text-orange-600 dark:text-orange-400 text-xs font-bold">
                            LOW
                          </ThemedText>
                        </View>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

          {/* No Products State */}
          {inventoryAnalysis.totalProducts === 0 && (
            <View className="p-4">
              <View
                className="p-8 rounded-2xl items-center"
                style={{
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <Ionicons name="cube-outline" size={64} color={colors.text} />
                <ThemedText className="text-xl font-semibold mt-4 mb-2">
                  No Products Yet
                </ThemedText>
                <ThemedText className="text-center opacity-70 mb-6">
                  Start building your inventory by adding products to your
                  store.
                </ThemedText>
                <TouchableOpacity
                  onPress={() => router.push("/vendor/add-product")}
                  className="bg-primary-500 py-3 px-6 rounded-xl"
                >
                  <ThemedText className="text-white font-medium">
                    Add Your First Product
                  </ThemedText>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Bottom Spacing */}
          <View className="h-8" />
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}

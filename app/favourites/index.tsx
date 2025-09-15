import { EmptyState } from "@/components/Favorites/EmptyState";
import { FavoriteItemCard } from "@/components/Favorites/FavoriteItemCard";
import { FilterButton } from "@/components/Favorites/FilterButton";
import { Colors } from "@/constants/Colors";
import { FavoriteItem, dummyFavorites } from "@/dummydata/dummyFavorites";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useThemeColor } from "@/hooks/useThemeColor";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  SafeAreaView,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import * as Animatable from "react-native-animatable";
import Animated, { FadeInUp } from "react-native-reanimated";

export default function FavoritesScreen() {
  const [favorites, setFavorites] = useState<FavoriteItem[]>(dummyFavorites);
  const [filter, setFilter] = useState<"all" | "product" | "store">("all");
  const [isLoading, setIsLoading] = useState(false);

  // Theme colors
  const backgroundColor = useThemeColor({}, "background");
  const surfaceColor = useThemeColor({}, "surface");
  const primaryColor = useThemeColor({}, "primary");

  const filteredFavorites = useMemo(() => {
    return filter === "all"
      ? favorites
      : favorites.filter((item) => item.type === filter);
  }, [favorites, filter]);

  const removeFavorite = (id: string, name: string) => {
    Alert.alert(
      "Remove from Favorites",
      `Are you sure you want to remove "${name}" from your favorites?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: () =>
            setFavorites((prev) => prev.filter((item) => item.id !== id)),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: backgroundColor }}>
      <Animatable.View
        animation="fadeInUp"
        duration={800}
        style={{
          marginHorizontal: 16,
          marginTop: 24,
          borderRadius: 24,
          overflow: "hidden",
        }}
      >
        <LinearGradient
          colors={[
            primaryColor,
            useColorScheme() === "light"
              ? Colors.light.secondary
              : surfaceColor,
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{
            paddingHorizontal: 20,
            paddingTop: 28,
            paddingBottom: 20,
            borderRadius: 24,
          }}
        >
          <Animated.View entering={FadeInUp.delay(100)}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              {/* Back Button */}
              <TouchableOpacity
                onPress={() => router.back()}
                style={{
                  marginRight: 12,
                  padding: 8,
                  borderRadius: 9999,
                  backgroundColor: "rgba(255,255,255,0.2)",
                }}
                activeOpacity={0.7}
              >
                <Ionicons name="arrow-back" size={22} color="#fff" />
              </TouchableOpacity>

              {/* Title & Subtitle */}
              <View style={{ flex: 1 }}>
                <Text
                  style={{ fontSize: 22, fontWeight: "700", color: "#fff" }}
                >
                  My Favorites
                </Text>
                <Text style={{ color: "rgba(255,255,255,0.9)", marginTop: 4 }}>
                  Your saved products & stores
                </Text>
              </View>

              {/* Favorites Count */}
              <View
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 9999,
                  backgroundColor: "rgba(255,255,255,0.2)",
                  justifyContent: "center",
                  alignItems: "center",
                  marginLeft: 8,
                }}
              >
                <Text
                  style={{ color: "#fff", fontWeight: "600", fontSize: 13 }}
                >
                  {favorites.length} {favorites.length === 1 ? "item" : "items"}
                </Text>
              </View>
            </View>
          </Animated.View>
        </LinearGradient>
      </Animatable.View>

      {/* Filter Tabs */}
      {favorites.length > 0 ? (
        <View style={{ marginTop: 16 }}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: 16,
              paddingVertical: 8,
              alignItems: "center",
            }}
          >
            <FilterButton
              type="all"
              label="All"
              active={filter === "all"}
              onPress={setFilter}
            />
            <FilterButton
              type="product"
              label="Products"
              active={filter === "product"}
              onPress={setFilter}
            />
            <FilterButton
              type="store"
              label="Stores"
              active={filter === "store"}
              onPress={setFilter}
            />
          </ScrollView>
        </View>
      ) : null}

      {/* Content */}
      {isLoading ? (
        <View
          style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
        >
          <ActivityIndicator size="large" color={primaryColor} />
        </View>
      ) : filteredFavorites.length === 0 ? (
        <EmptyState />
      ) : (
        <FlatList
          data={filteredFavorites}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <FavoriteItemCard item={item} removeFavorite={removeFavorite} />
          )}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingTop: 16,
            paddingBottom: 100,
          }}
          showsVerticalScrollIndicator={false}
          initialNumToRender={5}
          maxToRenderPerBatch={5}
          windowSize={10}
        />
      )}
    </SafeAreaView>
  );
}

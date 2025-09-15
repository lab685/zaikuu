import { Stack } from "expo-router";

export default function FavoritesLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen
        name="FavoriteStoreDetailsScreen"
        options={{ title: "Store Details" }}
      />
      <Stack.Screen
        name="FavoriteProductDetailsScreen"
        options={{ title: "Product Details" }}
      />
    </Stack>
  );
}

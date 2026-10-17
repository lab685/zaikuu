import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useProducts } from "@/hooks";
import { Product } from "@/models/productsModels";
import { useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  TextInput,
  TouchableOpacity,
  View,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useColorScheme } from "@/hooks/useColorScheme";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function ProductSelectorModalComponent({
  visible,
  products,
  selectedId,
  onSelect,
  onClose,
}: {
  visible: boolean;
  products: Product[];
  selectedId: string;
  onSelect: (product: Product) => void;
  onClose: () => void;
}) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) => p.name.toLowerCase().includes(q));
  }, [products, search]);

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <Pressable
        style={{ flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.5)" }}
        onPress={onClose}
      >
        <View
          onStartShouldSetResponder={() => true}
          style={{
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16,
            padding: 16,
            backgroundColor: colors.surface,
            maxHeight: "85%",
          }}
        >
          <View className="flex-row justify-between items-center mb-3">
            <ThemedText type="subtitle">Select Product</ThemedText>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>

          <View className="mb-3">
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search products..."
              placeholderTextColor={colors.textSecondary}
              className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-800"
              style={{ color: colors.text }}
            />
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            contentContainerStyle={{ paddingBottom: 20, paddingTop: 10 }}
          >
            {filtered.length === 0 ? (
              <ThemedText className="text-center py-6 opacity-60">
                No products found
              </ThemedText>
            ) : (
              filtered.map((product) => (
                <TouchableOpacity
                  key={product.id}
                  onPress={() => {
                    onSelect(product);
                    onClose();
                  }}
                  className="flex-row items-start p-3 mb-2 rounded-xl border"
                  style={{
                    borderColor:
                      selectedId === product.id ? colors.primary : colors.border,
                    backgroundColor:
                      selectedId === product.id ? colors.primary + "15" : "transparent",
                  }}
                >
                  {product.product_images?.[0] ? (
                    <Image
                      source={{ uri: product.product_images[0] }}
                      style={{ width: 48, height: 48, borderRadius: 8 }}
                      resizeMode="cover"
                      className="mr-3"
                    />
                  ) : (
                    <View
                      className="items-center justify-center rounded-lg mr-3"
                      style={{ width: 48, height: 48, backgroundColor: colors.border }}
                    >
                      <Ionicons name="image-outline" size={20} color={colors.textSecondary} />
                    </View>
                  )}
                  <View className="flex-1 pr-2">
                    <ThemedText className="font-medium">
                      {product.name}
                    </ThemedText>
                    <View className="flex-row items-center">
                      {product.discount_percentage &&
                      product.discount_percentage > 0 ? (
                        <View className="flex-row items-center">
                          <ThemedText className="text-sm line-through opacity-60 mr-2">
                            ₹{product.price}
                          </ThemedText>
                          <ThemedText
                            type="defaultSemiBold"
                            style={{ color: colors.primary }}
                          >
                            ₹{product.discounted_price}
                          </ThemedText>
                          <View className="bg-green-100 dark:bg-green-900/30 px-2 py-1 rounded ml-2">
                            <ThemedText className="text-green-600 text-xs font-medium">
                              {product.discount_percentage}% OFF
                            </ThemedText>
                          </View>
                        </View>
                      ) : (
                        <ThemedText type="defaultSemiBold">
                          ₹{product.price}
                        </ThemedText>
                      )}
                    </View>
                    {selectedId === product.id && (
                      <Ionicons
                        name="checkmark-circle"
                        size={20}
                        color={colors.primary}
                      />
                    )}
                  </View>
                </TouchableOpacity>
              ))
            )}
          </ScrollView>
        </View>
      </Pressable>
    </Modal>
  );
}
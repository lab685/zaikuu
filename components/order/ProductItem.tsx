import { Colors } from "@/constants/Colors";
import { useProductById } from "@/hooks/useProduct";
import { Ionicons } from "@expo/vector-icons";
import { useColorScheme, View } from "react-native";
import { ThemedText } from "../theme/ThemedText";
import { Image } from "expo-image";

// Component to display individual product details
const ProductItem = ({ productId }: { productId: string }) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { data: product, isLoading } = useProductById(productId);

  if (isLoading) {
    return (
      <View 
        style={{
          backgroundColor: colors.card,
          borderRadius: 8,
          padding: 12,
          marginBottom: 8,
          borderWidth: 1,
          borderColor: colors.border,
        }}
      >
        <View className="flex-row items-center">
          <View 
            style={{
              width: 50,
              height: 50,
              borderRadius: 8,
              backgroundColor: colors.border,
              marginRight: 12,
            }}
          />
          <View className="flex-1">
            <ThemedText 
              className="text-sm"
              style={{ color: colors.tabIconDefault }}
            >
              Loading product...
            </ThemedText>
          </View>
        </View>
      </View>
    );
  }

  if (!product) {
    return (
      <View 
        style={{
          backgroundColor: colors.card,
          borderRadius: 8,
          padding: 12,
          marginBottom: 8,
          borderWidth: 1,
          borderColor: colors.border,
        }}
      >
        <View className="flex-row items-center">
          <View 
            style={{
              width: 50,
              height: 50,
              borderRadius: 8,
              backgroundColor: colors.border,
              marginRight: 12,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Ionicons name="image-outline" size={20} color={colors.tabIconDefault} />
          </View>
          <View className="flex-1">
            <ThemedText 
              className="text-sm"
              style={{ color: colors.tabIconDefault }}
            >
              Product not found #{productId ? productId.slice(-6) : "Unknown"}
            </ThemedText>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View 
      style={{
        backgroundColor: colors.card,
        borderRadius: 8,
        padding: 12,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: colors.border,
      }}
    >
      <View className="flex-row items-center">
        {/* Product Image */}
        <View className="mr-3">
          {product.images && product.images.length > 0 ? (
            <Image
              source={{ uri: product.images[0] }}
              style={{
                width: 50,
                height: 50,
                borderRadius: 8,
                backgroundColor: colors.border,
              }}
              resizeMode="cover"
            />
          ) : (
            <View 
              style={{
                width: 50,
                height: 50,
                borderRadius: 8,
                backgroundColor: colors.border,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Ionicons name="image-outline" size={20} color={colors.tabIconDefault} />
            </View>
          )}
        </View>

        {/* Product Details */}
        <View className="flex-1">
          <ThemedText 
            className="text-sm font-semibold mb-1"
            style={{ color: colors.text }}
            numberOfLines={1}
          >
            {product.name}
          </ThemedText>
          
          {product.description && (
            <ThemedText 
              className="text-xs mb-1"
              style={{ color: colors.tabIconDefault }}
              numberOfLines={1}
            >
              {product.description}
            </ThemedText>
          )}

          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center">
              {product.discounted_price && product.discounted_price < product.price ? (
                <View className="flex-row items-center">
                  <ThemedText 
                    className="text-sm font-bold mr-2"
                    style={{ color: '#22c55e' }}
                  >
                    ₹{product.discounted_price ? product.discounted_price.toFixed(2) : "0.00"}
                  </ThemedText>
                  <ThemedText 
                    className="text-xs line-through"
                    style={{ color: colors.tabIconDefault }}
                  >
                    ₹{product.price ? product.price.toFixed(2) : "0.00"}
                  </ThemedText>
                </View>
              ) : (
                <ThemedText 
                  className="text-sm font-bold"
                  style={{ color: '#22c55e' }}
                >
                  ₹{product.price ? product.price.toFixed(2) : "0.00"}
                </ThemedText>
              )}
            </View>

            <View className="flex-row items-center" style={{ gap: 4 }}>
              {!product.is_available && (
                <View 
                  style={{
                    backgroundColor: '#ef444420',
                    paddingHorizontal: 6,
                    paddingVertical: 2,
                    borderRadius: 6,
                  }}
                >
                  <ThemedText 
                    className="text-xs font-semibold"
                    style={{ color: '#ef4444' }}
                  >
                    Unavailable
                  </ThemedText>
                </View>
              )}

              {product.is_promoted && (
                <View 
                  style={{
                    backgroundColor: colors.primary + '20',
                    paddingHorizontal: 6,
                    paddingVertical: 2,
                    borderRadius: 6,
                  }}
                >
                  <ThemedText 
                    className="text-xs font-semibold"
                    style={{ color: colors.primary }}
                  >
                    PROMOTED
                  </ThemedText>
                </View>
              )}
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};

export default ProductItem;

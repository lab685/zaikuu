import { FavoriteItem } from "@/dummydata/dummyFavorites";
import { useThemeColor } from "@/hooks/useThemeColor";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface Props {
  item: FavoriteItem;
  removeFavorite: (id: string, name: string) => void;
}

export const FavoriteItemCard: React.FC<Props> = ({ item, removeFavorite }) => {
  const textColor = useThemeColor({}, "text");
  const surfaceColor = useThemeColor({}, "surface");
  const primaryColor = useThemeColor({}, "primary");
  const secondaryColor = useThemeColor({}, "secondary");
  const accentColor = useThemeColor({}, "accent");
  const successColor = useThemeColor({}, "success");
  const errorColor = useThemeColor({}, "error");
  const iconColor = useThemeColor({}, "icon");
  const openDetails = (item: FavoriteItem) => {
    if (item.type === "store") {
      router.push({
        pathname: "/favourites/FavoriteStoreDetailsScreen",
        params: { storeId: item.id },
      });
    } else {
      router.push({
        pathname: "/favourites/FavoriteProductDetailsScreen",
        params: { productId: item.id },
      });
    }
  };
  return (
    <TouchableOpacity
      onPress={() => openDetails(item)}
      activeOpacity={0.8}
      style={{
        marginBottom: 16,
        backgroundColor: surfaceColor,
        borderRadius: 16,
        overflow: "hidden",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
      }}
    >
      {/* Image Section */}
      <View style={{ position: "relative" }}>
        <Image
          source={{ uri: item.image }}
          style={{ width: "100%", height: 180 }}
          contentFit="cover"
        />

        {/* Badges */}
        <View
          style={{
            position: "absolute",
            top: 12,
            left: 12,
            flexDirection: "row",
          }}
        >
          {item.isVerified && (
            <View
              style={{
                backgroundColor: successColor,
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: 12,
                flexDirection: "row",
                alignItems: "center",
                marginRight: 8,
              }}
            >
              <Ionicons name="checkmark-circle" size={12} color="white" />
              <Text
                style={{
                  color: "white",
                  fontSize: 10,
                  fontWeight: "600",
                  marginLeft: 4,
                }}
              >
                Verified
              </Text>
            </View>
          )}
          {item.type === "product" && item.discountPercentage && (
            <View
              style={{
                backgroundColor: errorColor,
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: 12,
              }}
            >
              <Text style={{ color: "white", fontSize: 10, fontWeight: "700" }}>
                {item.discountPercentage}% OFF
              </Text>
            </View>
          )}
        </View>

        {/* Type Badge */}
        <View style={{ position: "absolute", top: 12, right: 12 }}>
          <View
            style={{
              backgroundColor:
                item.type === "store" ? secondaryColor : accentColor,
              paddingHorizontal: 12,
              paddingVertical: 4,
              borderRadius: 12,
            }}
          >
            <Text
              style={{
                color: "white",
                fontSize: 10,
                fontWeight: "600",
                textTransform: "capitalize",
              }}
            >
              {item.type}
            </Text>
          </View>
        </View>

        {/* Remove from Favorites Button */}
        <TouchableOpacity
          onPress={() => removeFavorite(item.id, item.name)}
          style={{
            position: "absolute",
            bottom: 12,
            right: 12,
            backgroundColor: surfaceColor,
            padding: 8,
            borderRadius: 20,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.2,
            shadowRadius: 4,
            elevation: 3,
          }}
        >
          <Ionicons name="heart" size={20} color={primaryColor} />
        </TouchableOpacity>
      </View>

      {/* Content Section */}
      <View style={{ padding: 16 }}>
        <Text
          style={{
            fontSize: 18,
            fontWeight: "700",
            color: textColor,
            marginBottom: 4,
          }}
          numberOfLines={1}
        >
          {item.name}
        </Text>
        {item.subtitle && (
          <Text style={{ fontSize: 14, color: iconColor }} numberOfLines={1}>
            {item.subtitle}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

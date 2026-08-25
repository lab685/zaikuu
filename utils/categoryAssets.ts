import { StoreCategory } from "@/models/enums";

export const categoryIcons: Record<StoreCategory, string> = {
  [StoreCategory.RESTAURANT]: "restaurant-outline",
  [StoreCategory.CAFE]: "cafe-outline",
  [StoreCategory.FAST_FOOD]: "fast-food-outline",
  [StoreCategory.GROCERY]: "cart-outline",
  [StoreCategory.BAKERY]: "pizza-outline",
  [StoreCategory.BEVERAGES]: "wine-outline",
  [StoreCategory.SNACKS]: "fast-food-outline",
  [StoreCategory.PHARMACY]: "medical-outline",
  [StoreCategory.STATIONERY]: "pencil-outline",
  [StoreCategory.CLOTHING]: "shirt-outline",
  [StoreCategory.ELECTRONICS]: "laptop-outline",
  [StoreCategory.BOOKS]: "book-outline",
  [StoreCategory.OTHER]: "grid-outline",
};

export const categoryImages: Record<StoreCategory, string> = {
  [StoreCategory.RESTAURANT]:
    "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=300&h=200&fit=crop",
  [StoreCategory.CAFE]:
    "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=300&h=200&fit=crop",
  [StoreCategory.FAST_FOOD]:
    "https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=300&h=200&fit=crop",
  [StoreCategory.GROCERY]:
    "https://images.unsplash.com/photo-1534723452862-4c874018d66d?w=300&h=200&fit=crop",
  [StoreCategory.BAKERY]:
    "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=300&h=200&fit=crop",
  [StoreCategory.BEVERAGES]:
    "https://images.unsplash.com/photo-1613478223719-2ab802602423?w=300&h=200&fit=crop",
  [StoreCategory.SNACKS]:
    "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=300&h=200&fit=crop",
  [StoreCategory.PHARMACY]:
    "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=300&h=200&fit=crop",
  [StoreCategory.STATIONERY]:
    "https://images.unsplash.com/photo-1612968062487-0e5ac3f00d3b?w=300&h=200&fit=crop",
  [StoreCategory.CLOTHING]:
    "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=300&h=200&fit=crop",
  [StoreCategory.ELECTRONICS]:
    "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=300&h=200&fit=crop",
  [StoreCategory.BOOKS]:
    "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=300&h=200&fit=crop",
  [StoreCategory.OTHER]:
    "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=300&h=200&fit=crop",
};

export const categoryDescriptions: Record<StoreCategory, string> = {
  [StoreCategory.RESTAURANT]: "Full-service dining options",
  [StoreCategory.CAFE]: "Coffee shops and casual eateries",
  [StoreCategory.FAST_FOOD]: "Quick bites and fast service",
  [StoreCategory.GROCERY]: "Daily essentials and groceries",
  [StoreCategory.BAKERY]: "Fresh baked goods and pastries",
  [StoreCategory.BEVERAGES]: "Drinks and refreshments",
  [StoreCategory.SNACKS]: "Quick snacks and munchies",
  [StoreCategory.PHARMACY]: "Medicines and health products",
  [StoreCategory.STATIONERY]: "Books, pens, and supplies",
  [StoreCategory.CLOTHING]: "Fashion and apparel",
  [StoreCategory.ELECTRONICS]: "Gadgets and devices",
  [StoreCategory.BOOKS]: "Books and reading materials",
  [StoreCategory.OTHER]: "Other services",
};

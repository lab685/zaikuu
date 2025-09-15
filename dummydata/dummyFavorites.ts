export interface FavoriteItem {
  id: string;
  type: "product" | "store";
  name: string;
  image: string;
  subtitle?: string;
  rating?: number;
  isVerified?: boolean;
  price?: number;
  originalPrice?: number;
  discountPercentage?: number;
  category?: string;
  isOpen?: boolean;
  deliveryTime?: string;
  distance?: number;
}

export const dummyFavorites: FavoriteItem[] = [
  {
    id: "1",
    type: "store",
    name: "GreenLeaf Organics",
    image: "https://picsum.photos/400/300?random=1",
    subtitle: "Organic Grocery Store",
    rating: 4.8,
    isVerified: true,
    category: "Organic",
    isOpen: true,
    deliveryTime: "25-35 mins",
    distance: 2.5,
  },
  {
    id: "2",
    type: "product",
    name: "Premium Alphonso Mangoes",
    image: "https://picsum.photos/400/300?random=2",
    subtitle: "Sweet & Fresh - 1kg Pack",
    rating: 4.5,
    price: 299,
    originalPrice: 399,
    discountPercentage: 25,
    category: "Fruits",
  },
  {
    id: "3",
    type: "store",
    name: "Daily Essentials Mart",
    image: "https://picsum.photos/400/300?random=3",
    subtitle: "Groceries & More",
    rating: 4.2,
    category: "Grocery",
    isOpen: true,
    deliveryTime: "30-40 mins",
    distance: 1.8,
  },
  {
    id: "4",
    type: "product",
    name: "Basmati Rice Premium",
    image: "https://picsum.photos/400/300?random=4",
    subtitle: "Aged Basmati Rice - 5kg",
    rating: 4.7,
    price: 750,
    originalPrice: 850,
    discountPercentage: 12,
    category: "Grains",
  },
  {
    id: "5",
    type: "store",
    name: "Fresh Valley Farm",
    image: "https://picsum.photos/400/300?random=5",
    subtitle: "Farm Fresh Vegetables",
    rating: 4.6,
    isVerified: true,
    category: "Vegetables",
    isOpen: false,
    deliveryTime: "Opens at 6 AM",
    distance: 3.2,
  },
];

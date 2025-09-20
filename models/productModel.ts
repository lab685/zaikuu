// Product interaction model (matches DB schema)
export interface Product {
  id: string;
  store_id: string;
  user_id: string;
  name: string;
  description?: string | null;
  price: number;
  discounted_price?: number | null;
  category: ProductCategoryEnum;
  images: string[]; // required
  is_promoted: boolean;
  is_available: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Payload for creating a product
export interface ProductCreateInteraction {
  store_id: string;
  user_id: string;
  name: string;
  description?: string | null;
  price: number;
  discounted_price?: number | null;
  category: ProductCategoryEnum; // required
  images: string[]; // required
  is_promoted?: boolean;
  is_available?: boolean;
  is_active?: boolean;
}

// Payload for updating a product
export interface ProductUpdateInteraction {
  name?: string;
  description?: string | null;
  price?: number;
  discounted_price?: number | null;
  category?: ProductCategoryEnum;
  images?: string[]; // required
  is_promoted?: boolean;
  is_available?: boolean;
  is_active?: boolean;
}

export enum ProductCategoryEnum {
  CLOTHING = 0,
  ACCESSORIES = 1,
  HOME = 2,
  OFFICE = 3,
  FURNITURE = 4,
  ELECTRONICS = 5,
  GAMES = 6,
  SPORTS = 7,
  OTHER = 8,
}

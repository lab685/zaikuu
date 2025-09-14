// ==================================================================
// USERS API INTERFACES
// ==================================================================

export interface UserProfile {
  id: string;
  user_type: "student" | "vendor";
  first_name: string;
  last_name: string;
  email: string;
  phone_no?: string;
  college_domain: string;
  profile_image?: string;
  is_email_verified: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UpdateProfileRequest {
  first_name?: string;
  last_name?: string;
  phone_no?: string;
  college_domain?: string;
}

export interface UploadProfileImageRequest {
  file: File | Blob;
  userId: string;
}

export interface DeliveryAddress {
  id: string;
  user_id: string;
  address_name: string;
  full_address: string;
  latitude?: number;
  longitude?: number;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateDeliveryAddressRequest {
  address_name: string;
  full_address: string;
  latitude?: number;
  longitude?: number;
  is_default?: boolean;
}

export interface UpdateDeliveryAddressRequest {
  address_name?: string;
  full_address?: string;
  latitude?: number;
  longitude?: number;
  is_default?: boolean;
}

export interface UserFavorite {
  id: string;
  user_id: string;
  store_id?: string;
  product_id?: string;
  created_at: string;
}

export interface AddFavoriteRequest {
  store_id?: string;
  product_id?: string;
}

export interface UserStats {
  total_orders: number;
  total_spent: number;
  favorite_stores: number;
  favorite_products: number;
}

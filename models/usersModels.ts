import { UserType } from "./enums";

export interface UpdateProfileRequest {
  user_type?: UserType;
  first_name?: string;
  last_name?: string;
  phone_no?: string;
  profile_image?: string | null;
  student_id?: string;
  vendor_business_name?: string;
  vendor_license_number?: string;
}

// UNUSED: Not currently referenced in the project
export interface UploadProfileImageRequest {
  file: File | Blob;
  userId: string;
}

// UNUSED: Not currently referenced in the project
export interface UserRoleValidationRequest {
  user_type: UserType;
  student_id?: string;
  vendor_business_name?: string;
  vendor_license_number?: string;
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

// UNUSED: Not currently referenced in the project
export interface AddFavoriteRequest {
  store_id?: string;
  product_id?: string;
}

// UNUSED: Not currently referenced in the project
export interface UserStats {
  total_orders: number;
  total_spent: number;
  favorite_stores: number;
  favorite_products: number;
}

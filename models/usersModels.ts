import { UserType, UserStatus } from "./enums";


export interface UserProfile {
  id: string;
  user_type: UserType;
  status: UserStatus;
  first_name: string;
  last_name: string;
  email: string;
  phone_no?: string;
  college_domain?: string; // Optional - no domain restrictions
  profile_image?: string;
  is_email_verified: boolean;

  // Google OAuth fields
  google_id?: string;
  google_access_token?: string;
  google_refresh_token?: string;

  // Role-based fields
  student_id?: string;
  vendor_business_name?: string;
  vendor_license_number?: string;

  // Metadata
  last_login_at?: string;
  email_verified_at?: string;
  phone_verified_at?: string;

  // Timestamps
  created_at: string;
  updated_at: string;
}

export interface UpdateProfileRequest {
  first_name?: string;
  last_name?: string;
  phone_no?: string;
  college_domain?: string;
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

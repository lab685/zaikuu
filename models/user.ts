// ==================================================================
// USER, ADDRESS & AUTH TYPES
// ==================================================================
import { AddressType, UserStatus, UserType } from "./common";
import { Product } from "./product";
import { Store } from "./store";

// Database Models
export interface User {
  id: string;
  user_type: UserType;
  status: UserStatus;
  first_name: string;
  last_name: string;
  email: string;
  phone_no?: string;
  college_domain?: string; // Made optional to remove domain restrictions
  is_email_verified: boolean;
  profile_image?: string;

  // Google OAuth fields
  google_id?: string;
  google_access_token?: string;
  google_refresh_token?: string;

  // Role-based properties
  student_id?: string; // For student-specific identification
  vendor_business_name?: string; // For vendor business name
  vendor_license_number?: string; // For vendor business license

  // Metadata
  last_login_at?: string;
  email_verified_at?: string;
  phone_verified_at?: string;

  // Timestamps
  created_at: string;
  updated_at: string;
}

export interface Address {
  id: string;
  user_id: string;
  address_type: AddressType;
  address_name: string;
  street_address: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  latitude?: number;
  longitude?: number;
  is_default: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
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

export interface UserFavorite {
  id: string;
  user_id: string;
  store_id?: string;
  product_id?: string;
  created_at: string;
  // Relations
  store?: Store;
  product?: Product;
}

// Request Models
export interface CreateUserRequest {
  user_type: UserType;
  first_name: string;
  last_name: string;
  email: string;
  phone_no?: string;
  college_domain?: string; // Optional - no domain restrictions
  profile_image?: string;

  // Google OAuth fields
  google_id?: string;
  google_access_token?: string;
  google_refresh_token?: string;

  // Role-based fields
  student_id?: string;
  vendor_business_name?: string;
  vendor_license_number?: string;
}

export interface GoogleAuthRequest {
  id_token: string;
  access_token: string;
  refresh_token?: string;
  user_type: UserType;
  college_domain?: string; // Optional
}

export interface UpdateUserRequest {
  first_name?: string;
  last_name?: string;
  phone_no?: string;
  college_domain?: string;
  profile_image?: string;
  student_id?: string;
  vendor_business_name?: string;
  vendor_license_number?: string;
}

export interface ProfileImageUploadRequest {
  file: File | Blob;
  userId: string;
}

export interface CreateAddressRequest {
  address_type: AddressType;
  address_name: string;
  street_address: string;
  city: string;
  state: string;
  postal_code: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  is_default?: boolean;
}

export interface UpdateAddressRequest {
  address_type?: AddressType;
  address_name?: string;
  street_address?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  latitude?: number;
  longitude?: number;
  is_default?: boolean;
  is_active?: boolean;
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

// Response Models
export interface UserProfileResponse extends User {
  addresses?: Address[];
  delivery_addresses?: DeliveryAddress[];
  store?: Store;
}

export interface AuthResponse {
  user: User;
  session: any; // Supabase session type
  access_token: string;
  refresh_token: string;
}

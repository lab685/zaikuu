// ==================================================================
// AUTH API INTERFACES
// ==================================================================

import { UserStatus, UserType } from "@/models";
import { AuthUser } from "@supabase/supabase-js";

export interface GoogleAuthRequest {
  id_token: string;
  access_token: string;
  refresh_token?: string;
  user_type: UserType;
  college_domain?: string; // Optional - no domain restrictions
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  phone_no?: string;
  user_type: UserType;
}

export interface User {
  user_id: string;
  email: string;
  user_type: UserType;
  status: UserStatus;
  first_name: string;
  last_name: string;
  phone_no?: string;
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
}

export interface AuthResponse {
  user: AuthUser;
  session: {
    access_token: string;
    refresh_token: string;
    expires_at: number;
  };
}
export interface LoginResponse {
  user: User;
  session: {
    access_token: string;
    refresh_token: string;
    expires_at: number;
  };
}

export interface RefreshTokenRequest {
  refresh_token: string;
}

export interface ResetPasswordRequest {
  email: string;
}

export interface UpdatePasswordRequest {
  password: string;
  new_password: string;
}

export interface VerifyEmailRequest {
  token: string;
}

export interface RoleSelectionRequest {
  user_type: UserType;
  college_domain?: string; // Optional - no domain restrictions
  student_id?: string;
  vendor_business_name?: string;
  vendor_license_number?: string;
}

export interface CreateUserProfileRequest {
  user_type: UserType;
  first_name: string;
  last_name: string;
  email: string;
  phone_no?: string;
  college_domain?: string;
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

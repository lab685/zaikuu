// ==================================================================
// AUTH API INTERFACES
// ==================================================================

export interface GoogleAuthRequest {
  id_token: string;
  access_token: string;
  user_type: "student" | "vendor";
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
  user_type: "student" | "vendor";
  college_domain: string;
}

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    user_type: "student" | "vendor";
    first_name: string;
    last_name: string;
    phone_no?: string;
    college_domain: string;
    profile_image?: string;
    is_email_verified: boolean;
  };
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
  user_type: "student" | "vendor";
  college_domain: string;
}

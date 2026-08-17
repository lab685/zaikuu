import {
  AuthResponse,
  CreateUserProfileRequest,
  GoogleAuthRequest,
  LoginRequest,
  LoginResponse,
  RefreshTokenRequest,
  RegisterRequest,
  ResetPasswordRequest,
  RoleSelectionRequest,
  UpdatePasswordRequest,
  User,
  VerifyOtpRequest,
} from "@/models/authModels";
import { UserType } from "@/models/enums";
import { UserProfile } from "@/models/usersModels";
import { AuthUser, Session } from "@supabase/supabase-js";

export interface IAuthClient {
  signInWithGoogle: (request: GoogleAuthRequest) => Promise<AuthResponse>;
  sigIn: (request: LoginRequest) => Promise<LoginResponse>;
  register: (request: RegisterRequest) => Promise<AuthResponse>;
  updateUserRole: (request: RoleSelectionRequest) => Promise<void>;
  createUserProfile: (
    request: CreateUserProfileRequest
  ) => Promise<UserProfile>;
  validateUserRole: (userId: string, userType: UserType) => Promise<boolean>;
  signOut: () => Promise<void>;
  refreshSession: (request: RefreshTokenRequest) => Promise<AuthResponse>;
  resetPassword: (request: ResetPasswordRequest) => Promise<void>;
  verifyOtp: (request: VerifyOtpRequest) => Promise<AuthResponse>;
  updatePassword: (request: UpdatePasswordRequest) => Promise<void>;
  getCurrentSession: () => Promise<Session | null>;
  getCurrentUser: () => Promise<{
    user: User | null;
    supabaseUser: AuthUser | null;
  }>;
}

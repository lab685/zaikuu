// ==================================================================
// AUTH API CLIENT
// ==================================================================

import type { UserProfile } from "@/api/users/interfaces";
import { UserType } from "@/models";
import { supabase } from "@/utils/supabase";
import { AuthUser } from "@supabase/supabase-js";
import type {
  AuthResponse,
  CreateUserProfileRequest,
  GoogleAuthRequest,
  LoginRequest,
  RefreshTokenRequest,
  RegisterRequest,
  ResetPasswordRequest,
  RoleSelectionRequest,
  UpdatePasswordRequest,
  User,
} from "./interfaces";

export class AuthClient {
  /**
   * Sign in with Google OAuth
   */
  async signInWithGoogle(request: GoogleAuthRequest): Promise<AuthResponse> {
    const { data, error } = await supabase.auth.signInWithIdToken({
      provider: "google",
      token: request.id_token,
      access_token: request.access_token,
    });

    if (error) {
      throw new Error(error.message);
    }

    if (!data.user || !data.session) {
      throw new Error("Authentication failed");
    }

    // Get user profile from database
    const { data: profile, error: profileError } = await supabase
      .from("users")
      .select("*")
      .eq("user_id", data.user.id)
      .single();

    if (profileError && profileError.code !== "PGRST116") {
      throw new Error(profileError.message);
    }

    // If profile doesn't exist, create it with Google OAuth data
    if (!profile) {
      const newProfile = {
        id: data.user.id,
        email: data.user.email!,
        user_type: request.user_type,
        status: "active",
        first_name:
          data.user.user_metadata?.first_name ||
          data.user.user_metadata?.name?.split(" ")[0] ||
          "",
        last_name:
          data.user.user_metadata?.last_name ||
          data.user.user_metadata?.name?.split(" ").slice(1).join(" ") ||
          "",
        phone_no: data.user.user_metadata?.phone_number,
        college_domain: request.college_domain,
        profile_image: data.user.user_metadata?.avatar_url,
        is_email_verified: data.user.email_confirmed_at !== null,
        google_id:
          data.user.user_metadata?.sub || data.user.user_metadata?.provider_id,
        google_access_token: request.access_token,
        google_refresh_token: request.refresh_token,
        last_login_at: new Date().toISOString(),
        email_verified_at: data.user.email_confirmed_at,
      };

      const { data: createdProfile, error: createError } = await supabase
        .from("users")
        .insert(newProfile)
        .select()
        .single();

      if (createError) {
        throw new Error(createError.message);
      }

      return {
        user: createdProfile,
        session: {
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
          expires_at: data.session.expires_at!,
        },
      };
    } else {
      // Update last login and Google tokens
      const { data: updatedProfile, error: updateError } = await supabase
        .from("users")
        .update({
          google_access_token: request.access_token,
          google_refresh_token: request.refresh_token,
          last_login_at: new Date().toISOString(),
        })
        .eq("id", data.user.id)
        .select()
        .single();

      if (updateError) {
        throw new Error(updateError.message);
      }

      return {
        user: updatedProfile,
        session: {
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
          expires_at: data.session.expires_at!,
        },
      };
    }
  }

  /**
   * Sign in with email and password
   */
  async signIn(request: LoginRequest): Promise<AuthResponse> {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: request.email,
      password: request.password,
    });

    if (error) {
      throw new Error(error.message);
    }

    if (!data.user || !data.session) {
      throw new Error("Authentication failed");
    }

    // Get user profile
    const { data: profile, error: profileError } = await supabase
      .from("users")
      .select("*")
      .eq("user_id", data.user.id)
      .single();

    if (profileError) {
      throw new Error(profileError.message);
    }

    return {
      user: profile,
      session: {
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
        expires_at: data.session.expires_at!,
      },
    };
  }

  /**
   * Register new user
   */
  async register(request: RegisterRequest): Promise<AuthResponse> {
    const { data, error } = await supabase.auth.signUp({
      email: request.email,
      password: request.password,
      options: {
        data: {
          first_name: request.first_name,
          last_name: request.last_name,
          phone_number: request.phone_no,
        },
      },
    });

    if (error) {
      throw new Error(error.message);
    }

    if (!data.user || !data.session) {
      throw new Error("Registration failed");
    }

    // Create user profile in database with enhanced fields
    const { data: profile, error: profileError } = await supabase
      .from("users")
      .insert({
        user_id: data.user.id,
        email: request.email,
        first_name: request.first_name,
        last_name: request.last_name,
        phone_no: request.phone_no,
        user_type: request.user_type,
        college_domain: request.college_domain, // Optional field
        status: "active",
        is_email_verified: false,
        last_login_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (profileError) {
      throw new Error(profileError.message);
    }

    return {
      user: profile,
      session: {
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
        expires_at: data.session.expires_at!,
      },
    };
  }

  /**
   * Update user role after Google OAuth
   */
  async updateUserRole(request: RoleSelectionRequest): Promise<void> {
    const { error } = await supabase
      .from("users")
      .update({
        user_type: request.user_type,
        college_domain: request.college_domain,
        student_id: request.student_id,
        vendor_business_name: request.vendor_business_name,
        vendor_license_number: request.vendor_license_number,
      })
      .eq("id", (await supabase.auth.getUser()).data.user?.id);

    if (error) {
      throw new Error(error.message);
    }
  }

  /**
   * Create user profile with enhanced fields
   */
  async createUserProfile(
    request: CreateUserProfileRequest
  ): Promise<UserProfile> {
    const { data, error } = await supabase
      .from("users")
      .insert({
        ...request,
        status: "active",
        is_email_verified: false,
        last_login_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  /**
   * Validate user role and associated data
   */
  async validateUserRole(userId: string, userType: UserType): Promise<boolean> {
    const { data, error } = await supabase
      .from("users")
      .select(
        "user_type, student_id, vendor_business_name, vendor_license_number"
      )
      .eq("user_id", userId)
      .single();

    if (error) {
      throw new Error(error.message);
    }

    if (data.user_type !== userType) {
      return false;
    }

    // Additional validation based on user type
    if (userType === "vendor" && !data.vendor_business_name) {
      return false;
    }

    return true;
  }

  /**
   * Sign out
   */
  async signOut(): Promise<void> {
    const { error } = await supabase.auth.signOut();
    if (error) {
      throw new Error(error.message);
    }
  }

  /**
   * Refresh session
   */
  async refreshSession(request: RefreshTokenRequest): Promise<AuthResponse> {
    const { data, error } = await supabase.auth.refreshSession({
      refresh_token: request.refresh_token,
    });

    if (error) {
      throw new Error(error.message);
    }

    if (!data.user || !data.session) {
      throw new Error("Session refresh failed");
    }

    // Get updated user profile
    const { data: profile, error: profileError } = await supabase
      .from("users")
      .select("*")
      .eq("user_id", data.user.id)
      .single();

    if (profileError) {
      throw new Error(profileError.message);
    }

    return {
      user: profile,
      session: {
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
        expires_at: data.session.expires_at!,
      },
    };
  }

  /**
   * Reset password
   */
  async resetPassword(request: ResetPasswordRequest): Promise<void> {
    const { error } = await supabase.auth.resetPasswordForEmail(request.email);
    if (error) {
      throw new Error(error.message);
    }
  }

  /**
   * Update password
   */
  async updatePassword(request: UpdatePasswordRequest): Promise<void> {
    const { error } = await supabase.auth.updateUser({
      password: request.new_password,
    });
    if (error) {
      throw new Error(error.message);
    }
  }

  /**
   * Get current session
   */
  async getCurrentSession() {
    const { data, error } = await supabase.auth.getSession();
    if (error) {
      throw new Error(error.message);
    }
    return data.session;
  }

  /**
   * Get current user
   */
  async getCurrentUser(): Promise<{
    user: User | null;
    supabaseUser: AuthUser | null;
  }> {
    try {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      console.log("user is: ", user);
      if (error) {
        console.log("Auth error:", error.message);
        return { user: null, supabaseUser: null };
      }

      if (!user) {
        return { user: null, supabaseUser: null };
      }

      // Get user profile
      const { data: profile, error: profileError } = await supabase
        .from("users")
        .select("*")
        .eq("user_id", user.id)
        .single();

      console.log("profile is: ", profile);

      if (profileError && profileError.code !== "PGRST116") {
        console.log("Profile error:", profileError.message);
        return { user: null, supabaseUser: user };
      }

      return { user: profile, supabaseUser: user };
    } catch (error) {
      console.log("Unexpected error in getCurrentUser:", error);
      return { user: null, supabaseUser: null };
    }
  }
}

export const authClient = new AuthClient();

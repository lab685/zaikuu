// ==================================================================
// AUTH API CLIENT
// ==================================================================

import { supabase } from "@/utils/supabase";
import type {
  AuthResponse,
  GoogleAuthRequest,
  LoginRequest,
  RefreshTokenRequest,
  RegisterRequest,
  ResetPasswordRequest,
  RoleSelectionRequest,
  UpdatePasswordRequest,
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
      .eq("id", data.user.id)
      .single();

    if (profileError && profileError.code !== "PGRST116") {
      throw new Error(profileError.message);
    }

    return {
      user: profile || {
        id: data.user.id,
        email: data.user.email!,
        user_type: "student",
        first_name: data.user.user_metadata?.first_name || "",
        last_name: data.user.user_metadata?.last_name || "",
        phone_no: data.user.user_metadata?.phone_number,
        college_domain: "",
        profile_image: data.user.user_metadata?.avatar_url,
        is_email_verified: data.user.email_confirmed_at !== null,
      },
      session: {
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
        expires_at: data.session.expires_at!,
      },
    };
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
      .eq("id", data.user.id)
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

    // Create user profile in database
    const { data: profile, error: profileError } = await supabase
      .from("users")
      .insert({
        id: data.user.id,
        email: request.email,
        first_name: request.first_name,
        last_name: request.last_name,
        phone_no: request.phone_no,
        user_type: request.user_type,
        college_domain: request.college_domain,
        is_email_verified: false,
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
      })
      .eq("id", (await supabase.auth.getUser()).data.user?.id);

    if (error) {
      throw new Error(error.message);
    }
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
      .eq("id", data.user.id)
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
  async getCurrentUser() {
    const { data, error } = await supabase.auth.getUser();
    if (error) {
      throw new Error(error.message);
    }
    return data.user;
  }
}

export const authClient = new AuthClient();

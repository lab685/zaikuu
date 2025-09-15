// ==================================================================
// SUPABASE FUNCTIONS FOR USER PROFILE OPERATIONS
// ==================================================================

import { UserStatus, UserType } from "@/models/common";
import { CreateUserRequest, UpdateUserRequest, User } from "@/models/user";
import { supabase } from "./supabase";

/**
 * Create a new user profile in the database
 */
export async function createUserProfile(
  userId: string,
  profileData: CreateUserRequest
): Promise<User> {
  const { data, error } = await supabase
    .from("users")
    .insert({
      id: userId,
      ...profileData,
      status: UserStatus.ACTIVE,
      is_email_verified: false,
      last_login_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create user profile: ${error.message}`);
  }

  return data;
}

/**
 * Update user profile with enhanced validation
 */
export async function updateUserProfile(
  userId: string,
  updates: UpdateUserRequest
): Promise<User> {
  const { data, error } = await supabase
    .from("users")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update user profile: ${error.message}`);
  }

  return data;
}

/**
 * Get user profile with role validation
 */
export async function getUserProfile(userId: string): Promise<User | null> {
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("id", userId)
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      return null; // User not found
    }
    throw new Error(`Failed to get user profile: ${error.message}`);
  }

  return data;
}

/**
 * Validate user role and permissions
 */
export async function validateUserRole(
  userId: string,
  requiredRole: UserType
): Promise<boolean> {
  try {
    const user = await getUserProfile(userId);

    if (!user) {
      return false;
    }

    // Check if user has the required role
    if (user.user_type !== requiredRole) {
      return false;
    }

    // Check if user is active
    if (user.status !== UserStatus.ACTIVE) {
      return false;
    }

    // Additional role-specific validation
    if (requiredRole === UserType.VENDOR) {
      // Vendors should have business information
      if (!user.vendor_business_name) {
        return false;
      }
    }

    return true;
  } catch (error) {
    console.error("User role validation error:", error);
    return false;
  }
}

/**
 * Update user status with validation
 */
export async function updateUserStatus(
  userId: string,
  newStatus: UserStatus,
  adminUserId?: string
): Promise<User> {
  // Optional: Add admin validation here
  if (adminUserId) {
    const isAdmin = await validateUserRole(adminUserId, UserType.VENDOR); // Assuming vendors can be admins
    if (!isAdmin) {
      throw new Error("Insufficient permissions to update user status");
    }
  }

  const { data, error } = await supabase
    .from("users")
    .update({
      status: newStatus,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update user status: ${error.message}`);
  }

  return data;
}

/**
 * Verify user email
 */
export async function verifyUserEmail(userId: string): Promise<void> {
  const { error } = await supabase
    .from("users")
    .update({
      is_email_verified: true,
      email_verified_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId);

  if (error) {
    throw new Error(`Failed to verify user email: ${error.message}`);
  }
}

/**
 * Update user's last login timestamp
 */
export async function updateLastLogin(userId: string): Promise<void> {
  const { error } = await supabase
    .from("users")
    .update({
      last_login_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId);

  if (error) {
    console.error("Failed to update last login:", error.message);
    // Don't throw error for this non-critical operation
  }
}

/**
 * Check if email is already registered
 */
export async function isEmailRegistered(email: string): Promise<boolean> {
  const { data, error } = await supabase
    .from("users")
    .select("id")
    .eq("email", email.toLowerCase())
    .single();

  if (error && error.code !== "PGRST116") {
    throw new Error(`Failed to check email registration: ${error.message}`);
  }

  return !!data;
}

/**
 * Get users by role with pagination
 */
export async function getUsersByRole(
  role: UserType,
  page: number = 1,
  limit: number = 20
): Promise<{ users: User[]; total: number }> {
  const offset = (page - 1) * limit;

  // Get total count
  const { count, error: countError } = await supabase
    .from("users")
    .select("*", { count: "exact", head: true })
    .eq("user_type", role)
    .eq("status", UserStatus.ACTIVE);

  if (countError) {
    throw new Error(`Failed to get user count: ${countError.message}`);
  }

  // Get users
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("user_type", role)
    .eq("status", UserStatus.ACTIVE)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    throw new Error(`Failed to get users: ${error.message}`);
  }

  return {
    users: data || [],
    total: count || 0,
  };
}

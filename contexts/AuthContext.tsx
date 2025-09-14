import { UserStatus, UserType } from "@/models/common";
import { CreateUserRequest, User } from "@/models/user";
import { GoogleAuthResult, GoogleAuthService } from "@/utils/googleAuth";
import { supabase } from "@/utils/supabase";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

interface AuthUser extends User {
  session?: any;
}

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (
    name: string,
    email: string,
    phone: string,
    password: string,
    userType?: UserType,
    collegeDomain?: string
  ) => Promise<boolean>;
  signInWithGoogle: () => Promise<GoogleAuthResult>;
  completeGoogleAuth: (
    googleUser: any,
    userType: UserType,
    collegeDomain?: string
  ) => Promise<boolean>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock user type for testing
interface MockUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  userType: UserType;
  vendorBusinessName?: string;
  vendorLicenseNumber?: string;
}

// Mock users for testing (keeping for backward compatibility)
const mockUsers: MockUser[] = [
  {
    id: "1",
    name: "John Doe",
    email: "john@example.com",
    phone: "+1234567890",
    password: "password123",
    userType: UserType.STUDENT,
  },
  {
    id: "2",
    name: "Jane Smith",
    email: "jane@example.com",
    phone: "+0987654321",
    password: "password123",
    userType: UserType.STUDENT,
  },
  {
    id: "3",
    name: "Raj Patel",
    email: "vendor@example.com",
    phone: "+1122334455",
    password: "vendor123",
    userType: UserType.VENDOR,
    vendorBusinessName: "Raj's Food Corner",
    vendorLicenseNumber: "VL2024001",
  },
];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const checkStoredUser = async () => {
    try {
      // First check Supabase session
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.user) {
        await handleSupabaseUser(session);
      } else {
        // Fallback to stored user for backward compatibility
        const storedUser = await AsyncStorage.getItem("user");
        if (storedUser) {
          setUser(JSON.parse(storedUser));
        }
      }
    } catch (error) {
      console.error("Error checking stored user:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Check for stored user and Supabase session on app start
    checkStoredUser();

    // Listen for auth state changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === "SIGNED_IN" && session?.user) {
        await handleSupabaseUser(session);
      } else if (event === "SIGNED_OUT") {
        setUser(null);
        await AsyncStorage.removeItem("user");
      }
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [checkStoredUser]);

  const handleSupabaseUser = async (session: any) => {
    try {
      // Fetch user profile from our users table
      const { data: userProfile, error } = await supabase
        .from("users")
        .select("*")
        .eq("id", session.user.id)
        .single();

      if (error) {
        console.error("Error fetching user profile:", error);
        return;
      }

      if (userProfile) {
        const authUser: AuthUser = {
          ...userProfile,
          session,
        };
        setUser(authUser);
        await AsyncStorage.setItem("user", JSON.stringify(authUser));

        // Initialize notification service for the authenticated user
        try {
          await notificationService.initialize(authUser.id);
        } catch (notificationError) {
          console.error(
            "Failed to initialize notification service:",
            notificationError
          );
        }
      }
    } catch (error) {
      console.error("Error handling Supabase user:", error);
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);

    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Check mock users
    const foundUser = mockUsers.find(
      (u) => u.email === email && u.password === password
    );

    if (foundUser) {
      const userData: AuthUser = {
        id: foundUser.id,
        user_type: foundUser.userType,
        status: UserStatus.ACTIVE,
        first_name: foundUser.name.split(" ")[0] || "",
        last_name: foundUser.name.split(" ").slice(1).join(" ") || "",
        email: foundUser.email,
        phone_no: foundUser.phone,
        college_domain:
          foundUser.userType === UserType.STUDENT ? "example.edu" : undefined,
        is_email_verified: true,
        vendor_business_name: foundUser.vendorBusinessName,
        vendor_license_number: foundUser.vendorLicenseNumber,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      setUser(userData);
      await AsyncStorage.setItem("user", JSON.stringify(userData));
      setIsLoading(false);
      return true;
    }

    setIsLoading(false);
    return false;
  };

  const register = async (
    name: string,
    email: string,
    phone: string,
    password: string,
    userType: UserType = UserType.STUDENT,
    collegeDomain?: string
  ): Promise<boolean> => {
    setIsLoading(true);

    try {
      // Use Supabase auth for registration
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        console.error("Registration error:", error);
        setIsLoading(false);
        return false;
      }

      if (data.user) {
        // Create user profile in our users table
        const [firstName, ...lastNameParts] = name.split(" ");
        const lastName = lastNameParts.join(" ") || "";

        const userProfile: CreateUserRequest = {
          user_type: userType,
          first_name: firstName,
          last_name: lastName,
          email,
          phone_no: phone,
          college_domain: collegeDomain, // Optional field - no domain restrictions
        };

        const { error: profileError } = await supabase.from("users").insert([
          {
            ...userProfile,
            id: data.user.id,
            status: UserStatus.ACTIVE,
            is_email_verified: false,
            last_login_at: new Date().toISOString(),
          },
        ]);

        if (profileError) {
          console.error("Profile creation error:", profileError);
          setIsLoading(false);
          return false;
        }

        setIsLoading(false);
        return true;
      }
    } catch (error) {
      console.error("Registration error:", error);
    }

    setIsLoading(false);
    return false;
  };

  const signInWithGoogle = async (): Promise<GoogleAuthResult> => {
    setIsLoading(true);

    try {
      const result = await GoogleAuthService.signInWithGoogle();
      setIsLoading(false);
      return result;
    } catch (error) {
      console.error("Google sign-in error:", error);
      setIsLoading(false);
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Unknown error occurred",
      };
    }
  };

  const completeGoogleAuth = async (
    googleUser: any,
    userType: UserType,
    collegeDomain?: string
  ): Promise<boolean> => {
    setIsLoading(true);

    try {
      // Check if user already exists in Supabase
      const { data: existingUser } = await supabase
        .from("users")
        .select("*")
        .eq("email", googleUser.email)
        .single();

      if (existingUser) {
        // User exists, sign them in and update Google tokens
        const { data, error } = await supabase.auth.signInWithIdToken({
          provider: "google",
          token: googleUser.idToken,
        });

        if (error) {
          console.error("Google sign-in error:", error);
          setIsLoading(false);
          return false;
        }

        // Update Google tokens and last login
        await supabase
          .from("users")
          .update({
            google_access_token: googleUser.accessToken,
            last_login_at: new Date().toISOString(),
          })
          .eq("id", existingUser.id);

        setIsLoading(false);
        return true;
      } else {
        // New user, create account
        const { data, error } = await supabase.auth.signInWithIdToken({
          provider: "google",
          token: googleUser.idToken,
        });

        if (error) {
          console.error("Google sign-in error:", error);
          setIsLoading(false);
          return false;
        }

        if (data.user) {
          // Create user profile with enhanced Google OAuth fields
          const userProfile: CreateUserRequest = {
            user_type: userType,
            first_name:
              googleUser.given_name || googleUser.name.split(" ")[0] || "",
            last_name:
              googleUser.family_name ||
              googleUser.name.split(" ").slice(1).join(" ") ||
              "",
            email: googleUser.email,
            college_domain: collegeDomain, // Optional field
            profile_image: googleUser.picture,
            google_id: googleUser.id,
            google_access_token: googleUser.accessToken,
            google_refresh_token: googleUser.refreshToken,
          };

          const { error: profileError } = await supabase.from("users").insert([
            {
              ...userProfile,
              id: data.user.id,
              status: UserStatus.ACTIVE,
              is_email_verified: true, // Google accounts are pre-verified
              email_verified_at: new Date().toISOString(),
              last_login_at: new Date().toISOString(),
            },
          ]);

          if (profileError) {
            console.error("Profile creation error:", profileError);
            setIsLoading(false);
            return false;
          }

          setIsLoading(false);
          return true;
        }
      }
    } catch (error) {
      console.error("Google auth completion error:", error);
    }

    setIsLoading(false);
    return false;
  };

  const logout = async () => {
    try {
      // Cleanup notification service
      await notificationService.cleanup();

      await supabase.auth.signOut();
      setUser(null);
      await AsyncStorage.removeItem("user");
    } catch (error) {
      console.error("Logout error:", error);
      // Still clear local state even if Supabase logout fails
      setUser(null);
      await AsyncStorage.removeItem("user");

      // Ensure notification service is cleaned up even if logout fails
      try {
        await notificationService.cleanup();
      } catch (notificationError) {
        console.error(
          "Failed to cleanup notification service:",
          notificationError
        );
      }
    }
  };

  const value = {
    user,
    isLoading,
    login,
    register,
    signInWithGoogle,
    completeGoogleAuth,
    logout,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

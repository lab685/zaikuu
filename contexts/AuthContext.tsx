import { UserType } from "@/models/common";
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
    password: string
  ) => Promise<boolean>;
  signInWithGoogle: () => Promise<GoogleAuthResult>;
  completeGoogleAuth: (googleUser: any, userType: UserType) => Promise<boolean>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock users for testing (keeping for backward compatibility)
const mockUsers = [
  {
    id: "1",
    name: "John Doe",
    email: "john@example.com",
    phone: "+1234567890",
    password: "password123",
  },
  {
    id: "2",
    name: "Jane Smith",
    email: "jane@example.com",
    phone: "+0987654321",
    password: "password123",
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
        user_type: "student",
        first_name: foundUser.name.split(" ")[0] || "",
        last_name: foundUser.name.split(" ").slice(1).join(" ") || "",
        email: foundUser.email,
        phone_no: foundUser.phone,
        college_domain: "example.edu",
        is_email_verified: true,
        is_active: true,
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
    password: string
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
          user_type: "student", // Default to student, can be changed later
          first_name: firstName,
          last_name: lastName,
          email,
          phone_no: phone,
        };

        const { error: profileError } = await supabase
          .from("users")
          .insert([{ ...userProfile, id: data.user.id }]);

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
    userType: UserType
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
        // User exists, sign them in
        const { data, error } = await supabase.auth.signInWithIdToken({
          provider: "google",
          token: googleUser.idToken,
        });

        if (error) {
          console.error("Google sign-in error:", error);
          setIsLoading(false);
          return false;
        }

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
          // Create user profile
          const userProfile: CreateUserRequest = {
            user_type: userType,
            first_name:
              googleUser.given_name || googleUser.name.split(" ")[0] || "",
            last_name:
              googleUser.family_name ||
              googleUser.name.split(" ").slice(1).join(" ") ||
              "",
            email: googleUser.email,
            profile_image: googleUser.picture,
            google_id: googleUser.id,
          };

          const { error: profileError } = await supabase
            .from("users")
            .insert([{ ...userProfile, id: data.user.id }]);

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
      await supabase.auth.signOut();
      setUser(null);
      await AsyncStorage.removeItem("user");
    } catch (error) {
      console.error("Logout error:", error);
      // Still clear local state even if Supabase logout fails
      setUser(null);
      await AsyncStorage.removeItem("user");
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

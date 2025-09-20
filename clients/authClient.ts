import { supabase } from "@/lib/supabase";
import { LoginInteraction, RegisterInteraction } from "@/models/authModel";

export const login = async (payload: LoginInteraction) => {
  const { data, error } = await supabase.auth.signInWithPassword(payload);

  if (error) throw error;
  return data;
};

export const register = async (payload: RegisterInteraction) => {
  const { data, error } = await supabase.auth.signUp({
    email: payload.email,
    password: payload.password,
    options: {
      data: {
        name: payload.name,
        phone: payload.phone,
      },
    },
  });

  if (error) throw error;
  return data;
};

export const logout = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) {
    console.error("Logout failed:", error.message);
  } else {
    console.log("Logged out successfully");
  }
};

export const getAuthUser = async () => {
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error) throw error;

  return session?.user ?? null;
};

export const getUserId = async () => {
  const user = await getAuthUser();
  if (!user) throw new Error("User not found");
  return user.id;
};

export const isLoggedIn = async () => {
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error) return false;
  if (!session) return false;
  return true;
};

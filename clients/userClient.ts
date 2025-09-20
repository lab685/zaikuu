import { supabase } from "@/lib/supabase";
import { getAuthUser } from "./authClient";
import { Role, User, UserUpdateInteraction } from "@/models/userModel";

export const getUserById = async () => {
  const user = await getAuthUser();
  if (!user) throw new Error("User not found");
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (error) throw error;
  return data as User;
};

export const updateUser = async (
  userId: string,
  data: UserUpdateInteraction
) => {
  const { data: updatedUser, error } = await supabase
    .from("users")
    .update(data)
    .eq("id", userId)
    .single();

  if (error) throw error;
  return updatedUser as User;
};

export const getUserByUserId = async (userId: string) => {
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("id", userId)
    .single();

  if (error) throw error;
  return data as User;
};
export const getUserByIdCheck = async () => {
  const user = await getAuthUser();
  if (!user) return null; // Return null instead of throwing error

  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (error) throw error;
  return data as User;
};

export const getUserRole = async () => {
  const user = await getAuthUser();
  if (!user) throw new Error("User not found");
  const { data, error } = await supabase
    .from("users")
    .select("role")
    .eq("user_id", user.id)
    .single();

  if (error) throw error;
  return data.role as Role;
};

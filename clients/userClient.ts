import { User, UserType } from "@/models";
import { supabase } from "@/utils/supabase";
import { getCurrentUser } from "./authClient";

export const getUser = async () => {
  const authData = await getCurrentUser();
  if (!authData) throw new Error("User not found");
  const userId = authData.id;
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("user_id", userId)
    .single();

  if (error) throw error;
  return data as User;
};

export const changeRole = async (role: UserType) => {
  const user = await getUser();
  if (!user) throw new Error("User not found");
  // Attempt to update
  const { data, error } = await supabase
    .from("users")
    .update({ user_type: role })
    .eq("id", user.id)
    .select();

  if (error) {
    console.error("Error updating user_type:", error);
    throw error;
  }
};

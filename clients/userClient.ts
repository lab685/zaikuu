import { supabase } from "@/lib/supabase";
import { getAuthUser } from "./authClient";
import { User } from "@/models/userModel";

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

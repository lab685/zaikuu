import { supabase } from "@/lib/supabase";
import { getAuthUser } from "./authClient";

export const addToFavorites = async (productId: string) => {
  const user = await getAuthUser();
  if (!user) throw new Error("User not found");

  const { data, error } = await supabase
    .from("favourites")
    .insert({ product_id: productId, user_id: user.id })
    .single();

  if (error) throw error;
  return data;
};

export const removeFavorite = async (productId: string) => {
  const { data, error } = await supabase
    .from("favourites")
    .delete()
    .eq("product_id", productId);

  if (error) throw error;
  return data;
};

export const userFavorites = async () => {
  const user = await getAuthUser();
  if (!user) throw new Error("User not found");

  const { data, error } = await supabase
    .from("favourites")
    .select("*")
    .eq("user_id", user.id);

  if (error) throw error;
  return data;
};

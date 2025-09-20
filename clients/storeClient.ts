import { supabase } from "@/lib/supabase";
import {
  StoreCreateInteraction,
  StoreUpdateInteraction,
} from "@/models/storeModel";
import { getAuthUser } from "./authClient";

export const createStore = async (payload: StoreCreateInteraction) => {
  const { data, error } = await supabase.from("store").insert(payload);

  if (error) throw error;
  return data;
};

export const updateStore = async (
  storeId: string,
  payload: StoreUpdateInteraction
) => {
  const { data, error } = await supabase
    .from("store")
    .update(payload)
    .eq("id", storeId);

  if (error) throw error;
  return data;
};

export const getStoreById = async (storeId: string) => {
  const { data, error } = await supabase
    .from("store")
    .select("*")
    .eq("id", storeId)
    .single();

  if (error) throw error;
  return data;
};

export const getStoreByUserId = async () => {
  const user = await getAuthUser();
  if (!user) throw new Error("User not found");
  const userId = user?.id;
  const { data, error } = await supabase
    .from("store")
    .select("*")
    .eq("user_id", userId)
    .single();

  if (error) throw error;
  return data;
};

import { supabase } from "@/lib/supabase";
import {
  Address,
  AddressCreateInteraction,
  AddressUpdateInteraction,
} from "@/models/addressModel";
import { getAuthUser } from "./authClient";

export const createAddress = async (payload: AddressCreateInteraction) => {
  const { data, error } = await supabase.from("address").insert(payload);

  if (error) throw error;
  return data;
};

export const updateAddress = async (
  addressId: string,
  payload: AddressUpdateInteraction
) => {
  const { data, error } = await supabase
    .from("address")
    .update(payload)
    .eq("id", addressId)
    .single();

  if (error) throw error;
  return data;
};

export const getAddressById = async (addressId: string) => {
  const { data, error } = await supabase
    .from("address")
    .select("*")
    .eq("id", addressId)
    .single();

  if (error) throw error;
  return data as Address;
};

export const getAddressByUserId = async () => {
  const user = await getAuthUser();
  if (!user) throw new Error("User not found");
  const userId = user?.id;
  const { data, error } = await supabase
    .from("address")
    .select("*")
    .eq("user_id", userId)

  if (error) throw error;
  return data as Address[];
};


export const deleteAddress = async (addressId: string) => {
  const { data, error } = await supabase
    .from("address")
    .delete()
    .eq("id", addressId)
    .single();

  if (error) throw error;
  return data;
};
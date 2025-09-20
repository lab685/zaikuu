import { supabase } from "@/lib/supabase";
import {
  Product,
  ProductCreateInteraction,
  ProductUpdateInteraction,
} from "@/models/productModel";

export const createProduct = async (payload: ProductCreateInteraction) => {
  const { data, error } = await supabase.from("product").insert(payload);

  if (error) throw error;
  return data;
};

export const updateProduct = async (
  productId: string,
  payload: ProductUpdateInteraction
) => {
  const { data, error } = await supabase
    .from("product")
    .update(payload)
    .eq("id", productId);

  if (error) throw error;
  return data;
};

export const getProductById = async (productId: string) => {
  const { data, error } = await supabase
    .from("product")
    .select("*")
    .eq("id", productId)
    .single();

  if (error) throw error;
  return data as Product;
};

export const getProductByUserId = async (userId: string) => {
  const { data, error } = await supabase
    .from("product")
    .select("*")
    .eq("user_id", userId);

  if (error) throw error;
  return data as Product[];
};

export const getProductsByStoreId = async (storeId: string) => {
  const { data, error } = await supabase
    .from("product")
    .select("*")
    .eq("store_id", storeId);

  if (error) throw error;
  return data as Product[];
};

export const getAllProducts = async () => {
  const { data, error } = await supabase
    .from("product")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data as Product[];
};

export const getProductsByCategory = async (category: number) => {
  const { data, error } = await supabase
    .from("product")
    .select("*")
    .eq("category", category)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data as Product[];
};

export const deleteProduct = async (productId: string) => {
  const { data, error } = await supabase
    .from("product")
    .delete()
    .eq("id", productId);

  if (error) throw error;
  return data;
};

export const toggleProductAvailability = async (productId: string) => {
  const product = await getProductById(productId);
  const isAvailable = product?.is_available;
  const newIsAvailable = !isAvailable;
  const { data, error } = await supabase
    .from("product")
    .update({ is_available: newIsAvailable })
    .eq("id", productId);

  if (error) throw error;
  return data;
};

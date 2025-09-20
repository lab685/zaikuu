import { supabase } from "@/lib/supabase";
import {
  Order,
  OrderCreateInteraction,
  OrderUpdateInteraction,
} from "@/models/orders";
import { getAuthUser } from "./authClient";

export const createOrder = async (payload: OrderCreateInteraction) => {
  const { data, error } = await supabase.from("orders").insert(payload);

  if (error) throw error;
  return data;
};

export const updateOrder = async (
  orderId: string,
  payload: OrderUpdateInteraction
) => {
  const { data, error } = await supabase
    .from("orders")
    .update(payload)
    .eq("id", orderId)
    .single();

  if (error) throw error;
  return data;
};

export const getOrderById = async (orderId: string) => {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("id", orderId)
    .single();

  if (error) throw error;
  return data as Order;
};

export const getOrderByBuyerId = async () => {
  const buyer = await getAuthUser();
  if (!buyer) throw new Error("User not found");
  const buyerId = buyer?.id;
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("buyer_id", buyerId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data as Order[];
};

export const getOrderBySellerId = async () => {
  const seller = await getAuthUser();
  if (!seller) throw new Error("User not found");
  const sellerId = seller?.id;
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("seller_id", sellerId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data as Order[];
};

export const getOrdersByStoreId = async (storeId: string) => {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("store_id", storeId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data as Order[];
};

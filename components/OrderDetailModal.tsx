import { useUpdateOrderStatus } from "@/hooks/useOrders";
import { useThemeColor } from "@/hooks/useThemeColor";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { ThemedText } from "./ThemedText";
import { OrderStatus } from "@/models/enums";
import { OrderWithDetails } from "@/models/ordersModels";

interface OrderDetailModalProps {
  visible: boolean;
  order: OrderWithDetails | null;
  onClose: () => void;
  isVendor?: boolean;
}

export function OrderDetailModal({
  visible,
  order,
  onClose,
  isVendor = false,
}: OrderDetailModalProps) {
  const tintColor = useThemeColor({}, "tint");
  const textColor = useThemeColor({}, "text");
  const backgroundColor = useThemeColor({}, "background");
  const borderColor = useThemeColor({}, "border");

  const updateOrderStatus = useUpdateOrderStatus();

  if (!order) return null;

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case "delivered":
        return "#10B981";
      case "cancelled":
      case "rejected":
        return "#EF4444";
      case "preparing":
      case "out_for_delivery":
        return "#F59E0B";
      default:
        return "#6B7280";
    }
  };

  const getStatusText = (status: OrderStatus) => {
    switch (status) {
      case "initiated":
        return "New Order";
      case "confirmed":
        return "Confirmed";
      case "preparing":
        return "Preparing";
      case "out_for_delivery":
        return "Out for Delivery";
      case "delivered":
        return "Delivered";
      case "cancelled":
        return "Cancelled";
      case "rejected":
        return "Rejected";
      default:
        return status;
    }
  };

  const handleStatusUpdate = async (newStatus: OrderStatus) => {
    try {
      await updateOrderStatus.mutateAsync({
        orderId: order.id,
        data: { status: newStatus },
      });
      Alert.alert(
        "Success",
        `Order status updated to ${getStatusText(newStatus)}`
      );
    } catch (error) {
      Alert.alert("Error", "Failed to update order status");
    }
  };

  const getAvailableActions = () => {
    const actions: { status: OrderStatus; label: string; color: string }[] = [];

    switch (order.order_status) {
      case "initiated":
        actions.push(
          { status: "confirmed", label: "Accept Order", color: "#10B981" },
          { status: "rejected", label: "Reject Order", color: "#EF4444" }
        );
        break;
      case "confirmed":
        actions.push({
          status: "preparing",
          label: "Start Preparing",
          color: "#F59E0B",
        });
        break;
      case "preparing":
        actions.push({
          status: "out_for_delivery",
          label: "Out for Delivery",
          color: "#3B82F6",
        });
        break;
      case "out_for_delivery":
        actions.push({
          status: "delivered",
          label: "Mark Delivered",
          color: "#10B981",
        });
        break;
    }

    return actions;
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor,
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      padding: 16,
      borderBottomWidth: 1,
      borderBottomColor: borderColor,
    },
    content: {
      flex: 1,
      padding: 16,
    },
    card: {
      backgroundColor: backgroundColor === "#000000" ? "#1F2937" : "#FFFFFF",
      padding: 16,
      borderRadius: 8,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: borderColor,
    },
    row: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    statusBadge: {
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: 20,
    },
    actionButton: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 8,
      marginBottom: 8,
    },
    divider: {
      borderTopWidth: 1,
      borderTopColor: borderColor,
      paddingTop: 8,
      marginTop: 8,
    },
  });

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <ThemedText style={{ fontSize: 20, fontWeight: "bold" }}>
            Order Details
          </ThemedText>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color={textColor} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          {/* Order Header */}
          <View style={styles.card}>
            <View style={[styles.row, { marginBottom: 12 }]}>
              <View style={{ flex: 1 }}>
                <ThemedText style={{ fontSize: 18, fontWeight: "bold" }}>
                  Order #{order.id.slice(-8)}
                </ThemedText>
                <ThemedText
                  style={{
                    fontSize: 14,
                    color: textColor + "80",
                    marginTop: 4,
                  }}
                >
                  {new Date(order.created_at).toLocaleDateString()} at{" "}
                  {new Date(order.created_at).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </ThemedText>
              </View>
              <View
                style={[
                  styles.statusBadge,
                  {
                    backgroundColor: getStatusColor(order.order_status) + "20",
                  },
                ]}
              >
                <ThemedText
                  style={{
                    fontSize: 14,
                    fontWeight: "500",
                    color: getStatusColor(order.order_status),
                  }}
                >
                  {getStatusText(order.order_status)}
                </ThemedText>
              </View>
            </View>

            <View style={styles.divider}>
              <ThemedText style={{ fontSize: 24, fontWeight: "bold" }}>
                ${order.total_amount.toFixed(2)}
              </ThemedText>
            </View>
          </View>

          {/* Customer Information */}
          <View style={styles.card}>
            <ThemedText
              style={{ fontSize: 18, fontWeight: "600", marginBottom: 12 }}
            >
              Customer Information
            </ThemedText>
            <View style={{ gap: 8 }}>
              <View style={styles.row}>
                <ThemedText style={{ color: textColor + "80" }}>
                  Name
                </ThemedText>
                <ThemedText style={{ fontWeight: "500" }}>
                  {order.buyer?.first_name} {order.buyer?.last_name}
                </ThemedText>
              </View>
              <View style={styles.row}>
                <ThemedText style={{ color: textColor + "80" }}>
                  Email
                </ThemedText>
                <ThemedText style={{ fontWeight: "500" }}>
                  {order.buyer?.email}
                </ThemedText>
              </View>
              {order.buyer?.phone_no && (
                <View style={styles.row}>
                  <ThemedText style={{ color: textColor + "80" }}>
                    Phone
                  </ThemedText>
                  <ThemedText style={{ fontWeight: "500" }}>
                    {order.buyer.phone_no}
                  </ThemedText>
                </View>
              )}
            </View>
          </View>

          {/* Delivery Address */}
          {order.delivery_address && (
            <View style={styles.card}>
              <ThemedText
                style={{ fontSize: 18, fontWeight: "600", marginBottom: 12 }}
              >
                Delivery Address
              </ThemedText>
              <ThemedText style={{ fontWeight: "500" }}>
                {order.delivery_address.address_name}
              </ThemedText>
              <ThemedText style={{ color: textColor + "80", marginTop: 4 }}>
                {order.delivery_address.full_address}
              </ThemedText>
            </View>
          )}

          {/* Order Items */}
          <View style={styles.card}>
            <ThemedText
              style={{ fontSize: 18, fontWeight: "600", marginBottom: 12 }}
            >
              Order Items
            </ThemedText>
            {order.items?.map((item, index) => (
              <View
                key={item.id}
                style={[
                  styles.row,
                  { paddingVertical: 12 },
                  index < (order.items?.length || 0) - 1 && {
                    borderBottomWidth: 1,
                    borderBottomColor: borderColor,
                  },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <ThemedText style={{ fontWeight: "500" }}>
                    {item.product?.name}
                  </ThemedText>
                  <ThemedText style={{ fontSize: 14, color: textColor + "80" }}>
                    ${item.unit_price.toFixed(2)} each
                  </ThemedText>
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <ThemedText style={{ fontWeight: "500" }}>
                    {item.quantity}x = ${item.item_total.toFixed(2)}
                  </ThemedText>
                </View>
              </View>
            ))}
          </View>

          {/* Order Summary */}
          <View style={styles.card}>
            <ThemedText
              style={{ fontSize: 18, fontWeight: "600", marginBottom: 12 }}
            >
              Order Summary
            </ThemedText>
            <View style={{ gap: 8 }}>
              <View style={styles.row}>
                <ThemedText style={{ color: textColor + "80" }}>
                  Subtotal
                </ThemedText>
                <ThemedText style={{ fontWeight: "500" }}>
                  ${order.subtotal.toFixed(2)}
                </ThemedText>
              </View>
              <View style={styles.row}>
                <ThemedText style={{ color: textColor + "80" }}>
                  Delivery Fee
                </ThemedText>
                <ThemedText style={{ fontWeight: "500" }}>
                  ${order.delivery_fee.toFixed(2)}
                </ThemedText>
              </View>
              <View style={styles.row}>
                <ThemedText style={{ color: textColor + "80" }}>Tax</ThemedText>
                <ThemedText style={{ fontWeight: "500" }}>
                  ${order.tax_amount.toFixed(2)}
                </ThemedText>
              </View>
              <View style={[styles.row, styles.divider]}>
                <ThemedText style={{ fontWeight: "bold", fontSize: 18 }}>
                  Total
                </ThemedText>
                <ThemedText style={{ fontWeight: "bold", fontSize: 18 }}>
                  ${order.total_amount.toFixed(2)}
                </ThemedText>
              </View>
            </View>
          </View>

          {/* Special Instructions */}
          {order.custom_instructions && (
            <View style={styles.card}>
              <ThemedText
                style={{ fontSize: 18, fontWeight: "600", marginBottom: 12 }}
              >
                Special Instructions
              </ThemedText>
              <ThemedText style={{ color: textColor + "CC" }}>
                {order.custom_instructions}
              </ThemedText>
            </View>
          )}

          {/* Vendor Actions */}
          {isVendor && getAvailableActions().length > 0 && (
            <View style={styles.card}>
              <ThemedText
                style={{ fontSize: 18, fontWeight: "600", marginBottom: 12 }}
              >
                Actions
              </ThemedText>
              <View style={{ gap: 8 }}>
                {getAvailableActions().map((action) => (
                  <TouchableOpacity
                    key={action.status}
                    style={[
                      styles.actionButton,
                      { backgroundColor: action.color },
                    ]}
                    onPress={() => handleStatusUpdate(action.status)}
                    disabled={updateOrderStatus.isPending}
                  >
                    <ThemedText style={{ color: "white", fontWeight: "600" }}>
                      {action.label}
                    </ThemedText>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

import { ThemedText } from "@/components/ThemedText";
import React from "react";

export default function OrderSuccessMessage() {
  return (
    <>
      <ThemedText type="title" className="text-center mb-3">
        Order Placed Successfully!
      </ThemedText>

      <ThemedText className="text-center opacity-70 mb-8 leading-6">
        Thank you for your order. We&apos;ve received your order and will start
        preparing it soon. You&apos;ll receive updates on your order status.
      </ThemedText>
    </>
  );
}

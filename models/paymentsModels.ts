// models/paymentsModels.ts
// Payment-related type definitions for UI components

export interface PaymentMethod {
  id: string;
  type: "card" | "upi" | "wallet" | "cod";
  name: string;
  details: string;
  icon: string;
  comingSoon?: true;
}

export interface PaymentDetails {
  method: PaymentMethod;
  amount: number;
  currency: string;
  transaction_id?: string;
  payment_status: "pending" | "completed" | "failed" | "refunded";
  paid_at?: string;
}

// Database payment method model (different from UI model)
export interface DbPaymentMethod {
  id: string;
  type: "card" | "upi" | "wallet" | "cod";
  display_name: string;
  last_four?: string; // for cards
  is_default: boolean;
  is_active: boolean;
}

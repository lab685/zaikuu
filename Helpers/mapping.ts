import {
  DayOfWeek,
  OrderStatus,
  ProductCategory,
  StoreCategory,
  UserType,
} from "@/models";

export const UserTypeDisplay: Record<UserType, string> = {
  [UserType.Student]: "Student",
  [UserType.Vendor]: "Vendor",
};

export const OrderStatusDisplay: Record<OrderStatus, string> = {
  [OrderStatus.Initiated]: "Initiated",
  [OrderStatus.Confirmed]: "Confirmed",
  [OrderStatus.Preparing]: "Preparing",
  [OrderStatus.OutForDelivery]: "Out for Delivery",
  [OrderStatus.Delivered]: "Delivered",
  [OrderStatus.Cancelled]: "Cancelled",
  [OrderStatus.Rejected]: "Rejected",
};

export const DayOfWeekDisplay: Record<DayOfWeek, string> = {
  [DayOfWeek.Monday]: "Monday",
  [DayOfWeek.Tuesday]: "Tuesday",
  [DayOfWeek.Wednesday]: "Wednesday",
  [DayOfWeek.Thursday]: "Thursday",
  [DayOfWeek.Friday]: "Friday",
  [DayOfWeek.Saturday]: "Saturday",
  [DayOfWeek.Sunday]: "Sunday",
};

export const StoreCategoryDisplay: Record<StoreCategory, string> = {
  [StoreCategory.Restaurant]: "Restaurant",
  [StoreCategory.Cafe]: "Cafe",
  [StoreCategory.FastFood]: "Fast Food",
  [StoreCategory.Grocery]: "Grocery",
  [StoreCategory.Bakery]: "Bakery",
  [StoreCategory.Beverages]: "Beverages",
  [StoreCategory.Snacks]: "Snacks",
  [StoreCategory.Pharmacy]: "Pharmacy",
  [StoreCategory.Stationery]: "Stationery",
  [StoreCategory.Clothing]: "Clothing",
  [StoreCategory.Electronics]: "Electronics",
  [StoreCategory.Books]: "Books",
  [StoreCategory.Other]: "Other",
};

export const ProductCategoryDisplay: Record<ProductCategory, string> = {
  [ProductCategory.Food]: "Food",
  [ProductCategory.Beverages]: "Beverages",
  [ProductCategory.Snacks]: "Snacks",
  [ProductCategory.Desserts]: "Desserts",
  [ProductCategory.Groceries]: "Groceries",
  [ProductCategory.Medicines]: "Medicines",
  [ProductCategory.Stationery]: "Stationery",
  [ProductCategory.Clothing]: "Clothing",
  [ProductCategory.Electronics]: "Electronics",
  [ProductCategory.Books]: "Books",
  [ProductCategory.Accessories]: "Accessories",
  [ProductCategory.Other]: "Other",
};

// Status configuration for UI components
export const statusConfig: Record<
  OrderStatus,
  {
    color: string;
    bgColor: string;
    icon: string;
    label: string;
  }
> = {
  [OrderStatus.Initiated]: {
    color: "#F59E0B",
    bgColor: "#FEF3C7",
    icon: "time-outline",
    label: "Initiated",
  },
  [OrderStatus.Confirmed]: {
    color: "#3B82F6",
    bgColor: "#DBEAFE",
    icon: "checkmark-circle-outline",
    label: "Confirmed",
  },
  [OrderStatus.Preparing]: {
    color: "#8B5CF6",
    bgColor: "#EDE9FE",
    icon: "restaurant-outline",
    label: "Preparing",
  },
  [OrderStatus.OutForDelivery]: {
    color: "#6366F1",
    bgColor: "#E0E7FF",
    icon: "car-outline",
    label: "Out for Delivery",
  },
  [OrderStatus.Delivered]: {
    color: "#10B981",
    bgColor: "#D1FAE5",
    icon: "checkmark-done-outline",
    label: "Delivered",
  },
  [OrderStatus.Cancelled]: {
    color: "#6B7280",
    bgColor: "#F3F4F6",
    icon: "ban-outline",
    label: "Cancelled",
  },
  [OrderStatus.Rejected]: {
    color: "#EF4444",
    bgColor: "#FEE2E2",
    icon: "close-circle-outline",
    label: "Rejected",
  },
};

export const getOrderStatusDisplay = (status: string) => {
  const key = Number(status) as OrderStatus;
  return OrderStatusDisplay[key] ?? status;
};
// mapping.ts
export enum DateFilter {
  Today = 1,
  Week = 2,
  Month = 3,
}

export const DateFilterDisplay: Record<DateFilter, string> = {
  [DateFilter.Today]: "Today",
  [DateFilter.Week]: "This Week",
  [DateFilter.Month]: "This Month",
};

export type DateFilterType = "all" | DateFilter;

export const getDateOptions = (): {
  key: DateFilterType;
  label: string;
}[] => [
  { key: "all", label: "All Time" },
  { key: DateFilter.Today, label: DateFilterDisplay[DateFilter.Today] },
  { key: DateFilter.Week, label: DateFilterDisplay[DateFilter.Week] },
  { key: DateFilter.Month, label: DateFilterDisplay[DateFilter.Month] },
];

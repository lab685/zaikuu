// ==================================================================
// ENUM VALIDATION UTILITIES
// ==================================================================

import {
  AddressType,
  DayOfWeek,
  NotificationStatus,
  NotificationType,
  OrderStatus,
  PaymentStatus,
  ProductCategoryEnum,
  ProductStatus,
  StoreCategory,
  StoreStatus,
  UserStatus,
  UserType,
} from "@/models";

/**
 * Validate if a value is a valid UserType
 */
export function isValidUserType(value: any): value is UserType {
  return Object.values(UserType).includes(value);
}

/**
 * Validate if a value is a valid UserStatus
 */
export function isValidUserStatus(value: any): value is UserStatus {
  return Object.values(UserStatus).includes(value);
}

/**
 * Validate if a value is a valid OrderStatus
 */
export function isValidOrderStatus(value: any): value is OrderStatus {
  return Object.values(OrderStatus).includes(value);
}

/**
 * Validate if a value is a valid PaymentStatus
 */
export function isValidPaymentStatus(value: any): value is PaymentStatus {
  return Object.values(PaymentStatus).includes(value);
}

/**
 * Validate if a value is a valid StoreStatus
 */
export function isValidStoreStatus(value: any): value is StoreStatus {
  return Object.values(StoreStatus).includes(value);
}

/**
 * Validate if a value is a valid StoreCategory
 */
export function isValidStoreCategory(value: any): value is StoreCategory {
  return Object.values(StoreCategory).includes(value);
}

/**
 * Validate if a value is a valid ProductStatus
 */
export function isValidProductStatus(value: any): value is ProductStatus {
  return Object.values(ProductStatus).includes(value);
}

/**
 * Validate if a value is a valid ProductCategory
 */
export function isValidProductCategory(
  value: any
): value is ProductCategoryEnum {
  return Object.values(ProductCategoryEnum).includes(value);
}

/**
 * Validate if a value is a valid DayOfWeek
 */
export function isValidDayOfWeek(value: any): value is DayOfWeek {
  return Object.values(DayOfWeek).includes(value);
}

/**
 * Validate if a value is a valid NotificationType
 */
export function isValidNotificationType(value: any): value is NotificationType {
  return Object.values(NotificationType).includes(value);
}

/**
 * Validate if a value is a valid NotificationStatus
 */
export function isValidNotificationStatus(
  value: any
): value is NotificationStatus {
  return Object.values(NotificationStatus).includes(value);
}

/**
 * Validate if a value is a valid AddressType
 */
export function isValidAddressType(value: any): value is AddressType {
  return Object.values(AddressType).includes(value);
}

/**
 * Get all valid values for an enum type
 */
export function getEnumValues(enumType: string): string[] {
  switch (enumType) {
    case "UserType":
      return Object.values(UserType);
    case "UserStatus":
      return Object.values(UserStatus);
    case "OrderStatus":
      return Object.values(OrderStatus);
    case "PaymentStatus":
      return Object.values(PaymentStatus);
    case "StoreStatus":
      return Object.values(StoreStatus);
    case "StoreCategory":
      return Object.values(StoreCategory);
    case "ProductStatus":
      return Object.values(ProductStatus);
    case "ProductCategory":
      return Object.values(ProductCategoryEnum);
    case "DayOfWeek":
      return Object.values(DayOfWeek);
    case "NotificationType":
      return Object.values(NotificationType);
    case "NotificationStatus":
      return Object.values(NotificationStatus);
    case "AddressType":
      return Object.values(AddressType);
    default:
      return [];
  }
}

/**
 * Validate user role-specific data
 */
export function validateUserRoleData(userType: UserType, data: any): boolean {
  switch (userType) {
    case UserType.STUDENT:
      // Students can have optional student_id
      return true;

    case UserType.VENDOR:
      // Vendors must have business name
      if (
        !data.vendor_business_name ||
        data.vendor_business_name.trim() === ""
      ) {
        return false;
      }
      return true;

    default:
      return false;
  }
}

/**
 * Get user-friendly enum labels
 */
export function getEnumLabel(enumType: string, value: string): string {
  const labels: Record<string, Record<string, string>> = {
    UserType: {
      [UserType.STUDENT]: "Student",
      [UserType.VENDOR]: "Vendor",
    },
    UserStatus: {
      [UserStatus.ACTIVE]: "Active",
      [UserStatus.INACTIVE]: "Inactive",
      [UserStatus.SUSPENDED]: "Suspended",
      [UserStatus.PENDING_VERIFICATION]: "Pending Verification",
    },
    OrderStatus: {
      [OrderStatus.INITIATED]: "Order Placed",
      [OrderStatus.CONFIRMED]: "Confirmed",
      [OrderStatus.PREPARING]: "Preparing",
      [OrderStatus.OUT_FOR_DELIVERY]: "Out for Delivery",
      [OrderStatus.DELIVERED]: "Delivered",
      [OrderStatus.CANCELLED]: "Cancelled",
      [OrderStatus.REJECTED]: "Rejected",
    },
    StoreStatus: {
      [StoreStatus.ACTIVE]: "Open",
      [StoreStatus.INACTIVE]: "Closed",
      [StoreStatus.SUSPENDED]: "Suspended",
      [StoreStatus.PENDING_APPROVAL]: "Pending Approval",
      [StoreStatus.TEMPORARILY_CLOSED]: "Temporarily Closed",
    },
    ProductStatus: {
      [ProductStatus.AVAILABLE]: "Available",
      [ProductStatus.OUT_OF_STOCK]: "Out of Stock",
      [ProductStatus.DISCONTINUED]: "Discontinued",
      [ProductStatus.TEMPORARILY_UNAVAILABLE]: "Temporarily Unavailable",
    },
  };

  return labels[enumType]?.[value] || value;
}

/**
 * Validate and sanitize enum value
 */
export function sanitizeEnumValue<T>(
  value: any,
  enumObject: Record<string, T>,
  defaultValue: T
): T {
  if (Object.values(enumObject).includes(value)) {
    return value;
  }
  return defaultValue;
}

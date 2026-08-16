// models/uiModels.ts
// UI-specific models and interfaces for forms and components

export interface AddressFormData {
  address_name: string;
  full_address: string;
  is_default: boolean;
}

// export interface MenuOptionDetailed {
//   id: string;
//   title: string;
//   icon: any;
//   route?: string;
//   action?: () => void;
//   badge?: number;
//   color?: string;
// }

export interface VendorCategory {
  id: string;
  name: string;
  icon: string;
  color?: string;
  count?: number;
  description?: string;
  image?: string;
}

export interface Device {
  id: string;
  device_name: string;
  device_model: string;
  device_brand: string;
  platform: string;
  is_active: boolean;
  is_app_in_foreground: boolean;
  last_active_at: string;
  created_at: string;
}

export interface UserStatsData {
  total_orders: number;
  total_favorites: number;
  total_spent: number;
}

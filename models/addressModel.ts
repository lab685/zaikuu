export interface AddressDetails {
  street: string;
  landmark?: string | null;
  city: string;
  state: string;
  pincode: string;
}

export interface Address {
  id: string;
  user_id: string;
  name: string;
  address: AddressDetails;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface AddressCreateInteraction {
  user_id: string;
  name: string;
  address: AddressDetails;
  is_default?: boolean;
}

export interface AddressUpdateInteraction {
  name?: string;
  address?: AddressDetails;
  is_default?: boolean;
}

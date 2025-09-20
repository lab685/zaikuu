export interface Address {
  street_name: string;
  landmark?: string | null;
  city: string;
  state: string;
  pincode: string;
}

export interface StoreCreateInteraction {
  name: string;
  description: string;
  address: Address;
  social_links: SocialLinks[];
  opening_time: string;
  closing_time: string;
  active_days: ActiveDaysEnum[];
  images: string[];
  user_id: string;
}

export interface StoreUpdateInteraction {
  name?: string;
  description?: string | null;
  address?: Address | null;
  social_links?: SocialLinks[] | null;
  opening_time?: string | null;
  closing_time?: string | null;
  active_days?: ActiveDaysEnum[] | null;
  images?: string[] | null;
}

export interface Store {
  id: string;
  user_id: string;
  name: string;
  description: string;
  address: Address;
  social_links?: Record<string, any> | null;
  opening_time: string;
  closing_time: string;
  active_days: ActiveDaysEnum[];
  images: string[];
  is_verified: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SocialLinks {
  type: SocialLinkEnum;
  url: string;
}
export enum SocialLinkEnum {
  FACEBOOK = 0,
  INSTAGRAM = 1,
  TWITTER = 2,
  LINKEDIN = 3,
  YOUTUBE = 4,
  OTHER = 5,
}

export enum ActiveDaysEnum {
  MONDAY = 0,
  TUESDAY = 1,
  WEDNESDAY = 2,
  THURSDAY = 3,
  FRIDAY = 4,
  SATURDAY = 5,
  SUNDAY = 6,
}

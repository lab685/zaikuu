export interface User {
  id: string;
  user_id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  image: string | null;
  is_active: boolean;
  role: Role;
  created_at: string;
  updated_at: string;
}

export interface UserUpdateInteraction {
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  image?: string | null;
  is_active?: boolean;
  role?: Role;
}

export enum Role {
  STUDENT = 0,
  VENDOR = 1,
}

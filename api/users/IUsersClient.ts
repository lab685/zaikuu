import { Profile, UserFavorite } from "@/models/database";
import { UserStatus } from "@/models/enums";
import {
  CreateFavoriteRequest,
  CreateProfileRequest,
  UpdateProfileRequest,
} from "@/models/request";
import { UserStatsData } from "@/models/uiModels";
import {
  CreateDeliveryAddressRequest,
  DeliveryAddress,
  UpdateDeliveryAddressRequest,
} from "@/models/usersModels";

export interface IUsersClient {
  getProfile: (userId: string) => Promise<Profile | null>;
  createProfile: (
    userId: string,
    updates: CreateProfileRequest
  ) => Promise<Profile>;
  updateProfile: (
    userId: string,
    updates: UpdateProfileRequest
  ) => Promise<Profile>;
  uploadProfileImage: (userId: string, file: File) => Promise<string>;
  deleteProfileImage: (userId: string) => Promise<void>;
  getDeliveryAddresses: (userId: string) => Promise<DeliveryAddress[]>;
  createDeliveryAddress: (
    userId: string,
    address: CreateDeliveryAddressRequest
  ) => Promise<DeliveryAddress>;
  updateDeliveryAddress: (
    addressId: string,
    updates: UpdateDeliveryAddressRequest
  ) => Promise<DeliveryAddress>;
  deleteDeliveryAddress: (addressId: string) => Promise<void>;
  getFavorites: (userId: string) => Promise<UserFavorite[]>;
  addFavorite: (
    userId: string,
    favorite: CreateFavoriteRequest
  ) => Promise<UserFavorite>;
  removeFavorite: (favoriteId: string) => Promise<void>;
  isFavorited: (
    userId: string,
    storeId?: string,
    productId?: string
  ) => Promise<{ is_favorited: boolean; favorite_id?: string }>;
  getUserStats: (userId: string) => Promise<UserStatsData>;
  updateUserStatus: (userId: string, status: UserStatus) => Promise<Profile>;
  verifyUserEmail: (userId: string) => Promise<void>;
  verifyUserPhone: (userId: string) => Promise<void>;
}

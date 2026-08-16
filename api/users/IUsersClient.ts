import { UserStatus } from "@/models/enums";
import {
  AddFavoriteRequest,
  UploadProfileImageRequest,
  UserFavorite,
  UserProfile,
  UserRoleValidationRequest,
  UserStats,
} from "@/models/usersModels";

export interface IUsersClient {
  getProfile: (userId: string) => Promise<UserProfile>;
  uploadProfileImage: (request: UploadProfileImageRequest) => Promise<string>;
  deleteProfileImage: (userId: string) => Promise<void>;
  addFavorite: (
    userId: string,
    request: AddFavoriteRequest
  ) => Promise<UserFavorite>;
  removeFavorite: (favoriteId: string) => Promise<void>;
  isFavorited: (
    userId: string,
    storeId?: string,
    productId?: string
  ) => Promise<{ is_favorited: boolean; favorite_id?: string }>;
  getUserStats: (userId: string) => Promise<UserStats>;
  validateUserRole: (request: UserRoleValidationRequest) => Promise<boolean>;
  updateUserStatus: (
    userId: string,
    status: UserStatus
  ) => Promise<UserProfile>;
  verifyUserEmail: (userId: string) => Promise<void>;
  verifyUserPhone: (userId: string) => Promise<void>;
}

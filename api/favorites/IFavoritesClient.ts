import { CreateFavoriteRequest } from "@/models/request";
import { UserFavorite } from "@/models/usersModels";

export interface FavoriteStats {
  total_favorite_stores: number;
  total_favorite_products: number;
  total_favorites: number;
}

export interface ToggleFavoriteResult {
  favorited: boolean;
  favorite?: UserFavorite;
}

export interface IFavoritesClient {
  getUserFavorites: (userId: string) => Promise<UserFavorite[]>;
  getFavoriteStores: (userId: string) => Promise<UserFavorite[]>;
  getFavoriteProducts: (userId: string) => Promise<UserFavorite[]>;
  addToFavorites: (
    userId: string,
    favorite: CreateFavoriteRequest
  ) => Promise<UserFavorite>;
  removeFromFavorites: (favoriteId: string) => Promise<void>;
  removeFromFavoritesByItem: (
    userId: string,
    storeId?: string,
    productId?: string
  ) => Promise<void>;
  checkIfFavorited: (
    userId: string,
    storeId?: string,
    productId?: string
  ) => Promise<UserFavorite | null>;
  toggleFavorite: (
    userId: string,
    storeId?: string,
    productId?: string
  ) => Promise<ToggleFavoriteResult>;
  getFavoriteStats: (userId: string) => Promise<FavoriteStats>;
}

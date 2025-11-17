import {
  CreateStoreRequest,
  Store,
  StoreListItem,
  StoreSearchFilters,
  StoreStats,
  StoreWithDetails,
  UpdateStoreRequest,
} from "@/models/storesModels";

export interface IStoresClient {
  getStores: (filters?: StoreSearchFilters) => Promise<StoreListItem[]>;
  getStoreById: (storeId: string, userId?: string) => Promise<StoreWithDetails>;
  createStore: (userId: string, request: CreateStoreRequest) => Promise<Store>;
  updateStore: (storeId: string, request: UpdateStoreRequest) => Promise<Store>;
  getStoreByUserId: (
    userId?: string,
    storeId?: string
  ) => Promise<Store | null>;
  uploadStoreImages: (storeId: string, files: File[]) => Promise<string[]>;
  deleteStoreImage: (storeId: string, imageUrl: string) => Promise<void>;
  getStoreStats: (storeId: string) => Promise<StoreStats>;
  searchStoresByLocation: (
    latitude: number,
    longitude: number,
    radiusKm?: number
  ) => Promise<StoreListItem[]>;
}

import {
  CreateSpecialDealRequest,
  DealStats,
  SpecialDeal,
  SpecialDealWithProduct,
  UpdateSpecialDealRequest,
} from "@/models/dealsModels";

export interface IDealsClient {
  getStoreDeals: (storeId: string) => Promise<SpecialDealWithProduct[]>;
  getActiveStoreDeals: (storeId: string) => Promise<SpecialDealWithProduct[]>;
  createDeal: (
    storeId: string,
    request: CreateSpecialDealRequest
  ) => Promise<SpecialDeal>;
  updateDeal: (
    dealId: string,
    request: UpdateSpecialDealRequest
  ) => Promise<SpecialDeal>;
  deleteDeal: (dealId: string) => Promise<void>;
  toggleDealStatus: (dealId: string, isActive: boolean) => Promise<SpecialDeal>;
  getDealStats: (storeId: string) => Promise<DealStats>;
  getDealsByProduct: (productId: string) => Promise<SpecialDeal[]>;
}

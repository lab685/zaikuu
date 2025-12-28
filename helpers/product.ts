import { ProductCategoryEnum } from "@/models/enums";

export function getProductCategoryText(
  category: ProductCategoryEnum | number
): string {
  // Convert to number to handle both enum and numeric values
  const categoryNum =
    typeof category === "number" ? category : Number(category);

  switch (categoryNum) {
    case ProductCategoryEnum.FOOD:
      return "Food";
    case ProductCategoryEnum.BEVERAGES:
      return "Beverages";
    case ProductCategoryEnum.SNACKS:
      return "Snacks";
    case ProductCategoryEnum.DESSERTS:
      return "Desserts";
    case ProductCategoryEnum.GROCERIES:
      return "Groceries";
    case ProductCategoryEnum.MEDICINES:
      return "Medicines";
    case ProductCategoryEnum.STATIONERY:
      return "Stationery";
    case ProductCategoryEnum.CLOTHING:
      return "Clothing";
    case ProductCategoryEnum.ELECTRONICS:
      return "Electronics";
    case ProductCategoryEnum.BOOKS:
      return "Books";
    case ProductCategoryEnum.ACCESSORIES:
      return "Accessories";
    case ProductCategoryEnum.OTHER:
      return "Other";
    default:
      return "Unknown Category";
  }
}

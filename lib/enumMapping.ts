import { ProductCategoryEnum } from "@/models/productModel";
import { ActiveDaysEnum, SocialLinkEnum } from "@/models/storeModel";
import { Role } from "@/models/userModel";

export const ActiveDaysMapping = [
  {
    value: ActiveDaysEnum.MONDAY,
    label: "Monday",
  },
  {
    value: ActiveDaysEnum.TUESDAY,
    label: "Tuesday",
  },
  {
    value: ActiveDaysEnum.WEDNESDAY,
    label: "Wednesday",
  },
  {
    value: ActiveDaysEnum.THURSDAY,
    label: "Thursday",
  },
  {
    value: ActiveDaysEnum.FRIDAY,
    label: "Friday",
  },
  {
    value: ActiveDaysEnum.SATURDAY,
    label: "Saturday",
  },
  {
    value: ActiveDaysEnum.SUNDAY,
    label: "Sunday",
  },
];

export const SocialLinkMapping = [
  {
    value: SocialLinkEnum.FACEBOOK,
    label: "Facebook",
  },
  {
    value: SocialLinkEnum.INSTAGRAM,
    label: "Instagram",
  },
  {
    value: SocialLinkEnum.TWITTER,
    label: "Twitter",
  },
  {
    value: SocialLinkEnum.LINKEDIN,
    label: "LinkedIn",
  },
  {
    value: SocialLinkEnum.YOUTUBE,
    label: "YouTube",
  },
  {
    value: SocialLinkEnum.OTHER,
    label: "Other",
  },
];

export const RoleMapping = [
  {
    value: Role.STUDENT,
    label: "Student",
  },
  {
    value: Role.VENDOR,
    label: "Vendor",
  },
];

export const categoryDisplayNames = {
  [ProductCategoryEnum.CLOTHING]: "Clothing",
  [ProductCategoryEnum.ACCESSORIES]: "Accessories",
  [ProductCategoryEnum.HOME]: "Home",
  [ProductCategoryEnum.OFFICE]: "Office",
  [ProductCategoryEnum.FURNITURE]: "Furniture",
  [ProductCategoryEnum.ELECTRONICS]: "Electronics",
  [ProductCategoryEnum.GAMES]: "Games",
  [ProductCategoryEnum.SPORTS]: "Sports",
  [ProductCategoryEnum.OTHER]: "Other",
};

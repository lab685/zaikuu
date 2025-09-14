import {
  DateFilter,
  DateFilterDisplay,
  OrderStatusDisplay,
} from "@/Helpers/mapping";
import { FilterOption } from "@/components/OrderHistory/FilterModal";
import { useThemeColor } from "@/hooks/useThemeColor";
import { OrderStatus } from "@/models";
export const useThemeColors = () => {
  const text = useThemeColor({}, "text");
  const muted = useThemeColor({}, "icon");
  const card = useThemeColor({}, "card");
  const primary = useThemeColor({}, "primary");
  const accent = useThemeColor({}, "accent");
  const background = useThemeColor({}, "background");
  const border = useThemeColor({}, "border");

  return { text, muted, card, primary, accent, background, border };
};
export const getStatusOptions = (): FilterOption[] => [
  { key: "all", label: "All Status" },
  {
    key: OrderStatus.Initiated,
    label: OrderStatusDisplay[OrderStatus.Initiated],
  },
  {
    key: OrderStatus.Confirmed,
    label: OrderStatusDisplay[OrderStatus.Confirmed],
  },
  {
    key: OrderStatus.Preparing,
    label: OrderStatusDisplay[OrderStatus.Preparing],
  },
  {
    key: OrderStatus.OutForDelivery,
    label: OrderStatusDisplay[OrderStatus.OutForDelivery],
  },
  {
    key: OrderStatus.Delivered,
    label: OrderStatusDisplay[OrderStatus.Delivered],
  },
  {
    key: OrderStatus.Rejected,
    label: OrderStatusDisplay[OrderStatus.Rejected],
  },
  {
    key: OrderStatus.Cancelled,
    label: OrderStatusDisplay[OrderStatus.Cancelled],
  },
];

export const getDateOptions = (): {
  key: "all" | DateFilter;
  label: string;
}[] => [
  { key: "all", label: "All Time" }, // keep "all" for consistency
  { key: DateFilter.Today, label: DateFilterDisplay[DateFilter.Today] },
  { key: DateFilter.Week, label: DateFilterDisplay[DateFilter.Week] },
  { key: DateFilter.Month, label: DateFilterDisplay[DateFilter.Month] },
];

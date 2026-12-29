import type { OrderStatus } from "@/app/generated/prisma/client";

export const ORDER_STATUS: Record<
  OrderStatus,
  { label: string; dot: string; badge: string }
> = {
  PENDING: {
    label: "Pending",
    dot: "bg-amber-500",
    badge: "border-amber-300 bg-amber-50 text-amber-900",
  },
  PROCESSING: {
    label: "Processing",
    dot: "bg-blue-500",
    badge: "border-blue-300 bg-blue-50 text-blue-900",
  },
  SHIPPED: {
    label: "Shipped",
    dot: "bg-emerald-500",
    badge: "border-emerald-300 bg-emerald-50 text-emerald-900",
  },
  CANCELLED: {
    label: "Cancelled",
    dot: "bg-red-500",
    badge: "border-red-300 bg-red-50 text-red-900",
  },
};

export const ORDER_STATUSES = Object.keys(ORDER_STATUS) as OrderStatus[];

export const orderRef = (id: string) => `#${id.slice(0, 8).toUpperCase()}`;

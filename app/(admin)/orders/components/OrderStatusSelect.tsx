"use client";

import { useOptimistic, useTransition } from "react";
import type { OrderStatus } from "@/app/generated/prisma/client";
import { updateOrderStatus } from "@/actions/admin/orders";
import { run } from "@/components/admin/form";
import { Select } from "@/components/ui/select";
import { ORDER_STATUS, ORDER_STATUSES } from "@/lib/order-status";
import { cn } from "@/lib/utils";

export default function OrderStatusSelect({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: OrderStatus;
}) {
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useOptimistic(currentStatus);

  return (
    <Select
      aria-label="Order status"
      value={status}
      disabled={isPending}
      onChange={(e) => {
        const next = e.target.value as OrderStatus;
        startTransition(async () => {
          setStatus(next);
          await run(
            updateOrderStatus(orderId, next),
            `Order marked as ${ORDER_STATUS[next].label.toLowerCase()}`
          );
        });
      }}
      className={cn(
        "h-10 cursor-pointer font-medium sm:w-36",
        ORDER_STATUS[status].badge
      )}
    >
      {ORDER_STATUSES.map((key) => (
        <option key={key} value={key}>
          {ORDER_STATUS[key].label}
        </option>
      ))}
    </Select>
  );
}

"use server";

import prisma from "@/lib/prisma";
import { OrderStatus } from "@/app/generated/prisma/client";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { requireId } from "@/lib/validation";

const VALID_STATUSES: OrderStatus[] = [
  "PENDING",
  "PROCESSING",
  "SHIPPED",
  "CANCELLED",
];

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  try {
    await requireAdmin();
    if (!VALID_STATUSES.includes(status)) {
      throw new Error("Invalid status");
    }
    const order = await prisma.order.update({
      where: { id: requireId(orderId, "orderId") },
      data: { status },
    });
    revalidatePath("/orders");
    return { success: true, data: order };
  } catch (error) {
    console.error("Error updating order status:", error);
    return { success: false, error: "Failed to update order status" };
  }
}

"use server";

import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { OrderStatus } from "@/app/generated/prisma/client";
import { revalidatePath } from "next/cache";

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  try {
    await requireAdmin();
    const order = await prisma.order.update({
      where: { id: orderId },
      data: { status },
    });
    revalidatePath("/orders");
    revalidatePath("/dashboard");
    return { success: true, data: order };
  } catch (error) {
    console.error("Error updating order status:", error);
    return { success: false, error: "Failed to update order status" };
  }
}

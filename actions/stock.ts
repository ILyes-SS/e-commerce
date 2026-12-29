"use server";

import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { revalidatePath } from "next/cache";

/** Every variant with what the stock page shows, by product name. */
export async function getStock() {
  try {
    await requireAdmin();
    const variants = await prisma.productVariant.findMany({
      select: {
        id: true,
        color: true,
        size: true,
        unit: true,
        price: true,
        stock: { select: { qty: true } },
        product: { select: { name: true, image: true, lowStock: true } },
      },
      orderBy: [{ product: { name: "asc" } }, { createdAt: "desc" }],
    });
    return { success: true, data: variants };
  } catch (error) {
    console.error("Error fetching stock:", error);
    return { success: false, error: "Failed to fetch stock" };
  }
}

/** Sets the quantity of each given variant: all of them, or none if one fails. */
export async function bulkUpdateStock(
  updates: { variantId: string; qty: number }[]
) {
  try {
    await requireAdmin();
    if (updates.some(({ qty }) => !Number.isInteger(qty) || qty < 0)) {
      return { success: false, error: "Quantities must be whole numbers, 0 or more" };
    }
    await prisma.$transaction(
      updates.map(({ variantId, qty }) =>
        prisma.stock.upsert({
          where: { prodVariantId: variantId },
          update: { qty },
          create: { prodVariantId: variantId, qty },
        })
      )
    );
    revalidatePath("/stock");
    return { success: true };
  } catch (error) {
    console.error("Error bulk updating stock:", error);
    return { success: false, error: "Failed to update stock" };
  }
}

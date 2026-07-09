"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { requireId, requireNonNegativeInt } from "@/lib/validation";

// Get all products with their variants and stock info (for the stock page)
export async function getProductsWithVariantsStock() {
  try {
    await requireAdmin();
    const products = await prisma.product.findMany({
      select: {
        id: true,
        name: true,
        slug: true,
        image: true,
        lowStock: true,
        variants: {
          include: {
            stock: true,
          },
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { name: "asc" },
    });
    return { success: true, data: products };
  } catch (error) {
    console.error("Error fetching products with variants:", error);
    return { success: false, error: "Failed to fetch data" };
  }
}

// Get variants for a specific product (used in Add Stock dialog)
export async function getVariantsByProductId(productId: string) {
  try {
    await requireAdmin();
    const variants = await prisma.productVariant.findMany({
      where: { prodId: requireId(productId, "productId") },
      include: {
        stock: true,
      },
      orderBy: { createdAt: "desc" },
    });
    return { success: true, data: variants };
  } catch (error) {
    console.error("Error fetching variants:", error);
    return { success: false, error: "Failed to fetch variants" };
  }
}

// Update stock quantity for a single variant
export async function updateStockQty(variantId: string, qty: number) {
  try {
    await requireAdmin();
    const id = requireId(variantId, "variantId");
    const quantity = requireNonNegativeInt(qty, "qty");

    const existingStock = await prisma.stock.findUnique({
      where: { prodVariantId: id },
    });

    if (existingStock) {
      await prisma.stock.update({
        where: { prodVariantId: id },
        data: { qty: quantity },
      });
    } else {
      await prisma.stock.create({
        data: {
          qty: quantity,
          prodVariantId: id,
        },
      });
    }

    revalidatePath("/stock");
    return { success: true };
  } catch (error) {
    console.error("Error updating stock:", error);
    return { success: false, error: "Failed to update stock" };
  }
}

// Bulk update stock for multiple variants at once
export async function bulkUpdateStock(
  updates: { variantId: string; qty: number }[]
) {
  try {
    await requireAdmin();
    if (!Array.isArray(updates)) {
      throw new Error("Invalid updates");
    }
    const normalized = updates.map((update) => ({
      variantId: requireId(update.variantId, "variantId"),
      qty: requireNonNegativeInt(update.qty, "qty"),
    }));

    for (const update of normalized) {
      const existingStock = await prisma.stock.findUnique({
        where: { prodVariantId: update.variantId },
      });

      if (existingStock) {
        await prisma.stock.update({
          where: { prodVariantId: update.variantId },
          data: { qty: update.qty },
        });
      } else {
        await prisma.stock.create({
          data: {
            qty: update.qty,
            prodVariantId: update.variantId,
          },
        });
      }
    }

    revalidatePath("/stock");
    return { success: true };
  } catch (error) {
    console.error("Error bulk updating stock:", error);
    return { success: false, error: "Failed to update stock" };
  }
}

// Delete stock for a variant (sets it to no stock record)
export async function deleteStock(variantId: string) {
  try {
    await requireAdmin();
    await prisma.stock.deleteMany({
      where: { prodVariantId: requireId(variantId, "variantId") },
    });

    revalidatePath("/stock");
    return { success: true };
  } catch (error) {
    console.error("Error deleting stock:", error);
    return { success: false, error: "Failed to delete stock" };
  }
}

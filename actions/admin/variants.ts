"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import {
  requireId,
  requireNonNegativeInt,
  requireNonNegativeNumber,
} from "@/lib/validation";

export interface VariantData {
  price: number;
  compareAtPrice?: number | null;
  color?: string | null;
  size?: string | null;
  unit?: string | null;
  prodId: string;
  stockQty?: number;
}

export async function getVariants() {
  try {
    await requireAdmin();
    const variants = await prisma.productVariant.findMany({
      include: {
        product: true,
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

export async function getVariantById(id: string) {
  try {
    await requireAdmin();
    const variant = await prisma.productVariant.findUnique({
      where: { id: requireId(id) },
      include: {
        product: true,
        stock: true,
      },
    });
    return { success: true, data: variant };
  } catch (error) {
    console.error("Error fetching variant:", error);
    return { success: false, error: "Failed to fetch variant" };
  }
}

export async function createVariant(data: VariantData) {
  try {
    await requireAdmin();
    const variant = await prisma.productVariant.create({
      data: {
        price: requireNonNegativeNumber(data.price, "price"),
        compareAtPrice:
          data.compareAtPrice != null
            ? requireNonNegativeNumber(data.compareAtPrice, "compareAtPrice")
            : data.compareAtPrice,
        color: data.color,
        size: data.size,
        unit: data.unit,
        prodId: requireId(data.prodId, "prodId"),
        stock: data.stockQty !== undefined ? {
          create: {
            qty: requireNonNegativeInt(data.stockQty, "stockQty"),
          },
        } : undefined,
      },
      include: {
        stock: true,
      },
    });
    revalidatePath("/products-management");
    return { success: true, data: variant };
  } catch (error) {
    console.error("Error creating variant:", error);
    return { success: false, error: "Failed to create variant" };
  }
}

export async function updateVariant(id: string, data: Partial<VariantData>) {
  try {
    await requireAdmin();
    const variantId = requireId(id);
    const variant = await prisma.productVariant.update({
      where: { id: variantId },
      data: {
        price:
          data.price !== undefined
            ? requireNonNegativeNumber(data.price, "price")
            : undefined,
        compareAtPrice:
          data.compareAtPrice != null
            ? requireNonNegativeNumber(data.compareAtPrice, "compareAtPrice")
            : data.compareAtPrice,
        color: data.color,
        size: data.size,
        unit: data.unit,
        prodId: data.prodId,
      },
      include: {
        stock: true,
      },
    });

    // Update stock if provided
    if (data.stockQty !== undefined) {
      const qty = requireNonNegativeInt(data.stockQty, "stockQty");
      if (variant.stock) {
        await prisma.stock.update({
          where: { prodVariantId: variantId },
          data: { qty },
        });
      } else {
        await prisma.stock.create({
          data: {
            qty,
            prodVariantId: variantId,
          },
        });
      }
    }

    revalidatePath("/products-management");
    return { success: true, data: variant };
  } catch (error) {
    console.error("Error updating variant:", error);
    return { success: false, error: "Failed to update variant" };
  }
}

export async function deleteVariant(id: string) {
  try {
    await requireAdmin();
    const variantId = requireId(id);
    // Delete stock first (if exists)
    await prisma.stock.deleteMany({
      where: { prodVariantId: variantId },
    });

    await prisma.productVariant.delete({
      where: { id: variantId },
    });
    revalidatePath("/products-management");
    return { success: true };
  } catch (error) {
    console.error("Error deleting variant:", error);
    return { success: false, error: "Failed to delete variant" };
  }
}

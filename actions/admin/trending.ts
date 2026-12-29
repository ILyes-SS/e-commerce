"use server";

import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function getTrendingProducts() {
  try {
    await requireAdmin();
    const trending = await prisma.trending.findMany({
      include: {
        product: {
          select: {
            name: true,
            image: true,
            category: { select: { title: true } },
            brand: { select: { title: true } },
          },
        },
      },
    });
    return { success: true, data: trending };
  } catch (error) {
    console.error("Error fetching trending products:", error);
    return { success: false, error: "Failed to fetch trending products" };
  }
}

export async function getAvailableProductsForTrending() {
  try {
    await requireAdmin();
    const products = await prisma.product.findMany({
      where: { trending: null },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    });
    return { success: true, data: products };
  } catch (error) {
    console.error("Error fetching available products:", error);
    return { success: false, error: "Failed to fetch available products" };
  }
}

export async function addTrending(prodId: string) {
  try {
    await requireAdmin();
    const trending = await prisma.trending.create({
      data: {
        prodId,
      },
      include: {
        product: true,
      },
    });
    revalidatePath("/products-management");
    return { success: true, data: trending };
  } catch (error) {
    console.error("Error adding trending product:", error);
    return { success: false, error: "Failed to add trending product" };
  }
}

export async function removeTrending(id: string) {
  try {
    await requireAdmin();
    await prisma.trending.delete({
      where: { id },
    });
    revalidatePath("/products-management");
    return { success: true };
  } catch (error) {
    console.error("Error removing trending product:", error);
    return { success: false, error: "Failed to remove trending product" };
  }
}

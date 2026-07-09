"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import {
  requireId,
  requireString,
  requireNonNegativeInt,
} from "@/lib/validation";

export interface ProductData {
  name: string;
  slug: string;
  image: string;
  description: string;
  weight?: number | null;
  dimension?: number | null;
  lowStock?: number;
  categoryId: string;
  brandId: string;
}

export async function getProducts() {
  try {
    await requireAdmin();
    const products = await prisma.product.findMany({
      include: {
        category: true,
        brand: true,
        variants: {
          include: {
            stock: true,
          },
        },
        images: true,
      },
      orderBy: { name: "asc" },
    });
    return { success: true, data: products };
  } catch (error) {
    console.error("Error fetching products:", error);
    return { success: false, error: "Failed to fetch products" };
  }
}

export async function getProductById(id: string) {
  try {
    await requireAdmin();
    const product = await prisma.product.findUnique({
      where: { id: requireId(id) },
      include: {
        category: true,
        brand: true,
        variants: {
          include: {
            stock: true,
          },
        },
        images: true,
      },
    });
    return { success: true, data: product };
  } catch (error) {
    console.error("Error fetching product:", error);
    return { success: false, error: "Failed to fetch product" };
  }
}

export async function createProduct(data: ProductData) {
  try {
    await requireAdmin();
    const product = await prisma.product.create({
      data: {
        name: requireString(data.name, "name", { max: 200 }),
        slug: requireString(data.slug, "slug", { max: 200 }),
        image: requireString(data.image, "image", { max: 2000 }),
        description: requireString(data.description, "description", {
          max: 5000,
        }),
        weight: data.weight,
        dimension: data.dimension,
        lowStock:
          data.lowStock !== undefined
            ? requireNonNegativeInt(data.lowStock, "lowStock")
            : 5,
        categoryId: requireId(data.categoryId, "categoryId"),
        brandId: requireId(data.brandId, "brandId"),
      },
    });
    revalidatePath("/products-management");
    return { success: true, data: product };
  } catch (error) {
    console.error("Error creating product:", error);
    return { success: false, error: "Failed to create product" };
  }
}

export async function updateProduct(id: string, data: Partial<ProductData>) {
  try {
    await requireAdmin();
    const product = await prisma.product.update({
      where: { id: requireId(id) },
      data: {
        name: data.name,
        slug: data.slug,
        image: data.image,
        description: data.description,
        weight: data.weight,
        dimension: data.dimension,
        lowStock:
          data.lowStock !== undefined
            ? requireNonNegativeInt(data.lowStock, "lowStock")
            : undefined,
        categoryId: data.categoryId,
        brandId: data.brandId,
      },
    });
    revalidatePath("/products-management");
    return { success: true, data: product };
  } catch (error) {
    console.error("Error updating product:", error);
    return { success: false, error: "Failed to update product" };
  }
}

export async function deleteProduct(id: string) {
  try {
    await requireAdmin();
    await prisma.product.delete({
      where: { id: requireId(id) },
    });
    revalidatePath("/products-management");
    return { success: true };
  } catch (error) {
    console.error("Error deleting product:", error);
    return { success: false, error: "Failed to delete product" };
  }
}

// Product Images
export async function addProductImage(productId: string, imageUrl: string, sortOrder: number) {
  try {
    await requireAdmin();
    const image = await prisma.productImage.create({
      data: {
        productId: requireId(productId, "productId"),
        imageUrl: requireString(imageUrl, "imageUrl", { max: 2000 }),
        sortOrder: requireNonNegativeInt(sortOrder, "sortOrder"),
      },
    });
    revalidatePath("/products-management");
    return { success: true, data: image };
  } catch (error) {
    console.error("Error adding product image:", error);
    return { success: false, error: "Failed to add product image" };
  }
}

export async function deleteProductImage(id: string) {
  try {
    await requireAdmin();
    await prisma.productImage.delete({
      where: { id: requireId(id) },
    });
    revalidatePath("/products-management");
    return { success: true };
  } catch (error) {
    console.error("Error deleting product image:", error);
    return { success: false, error: "Failed to delete product image" };
  }
}

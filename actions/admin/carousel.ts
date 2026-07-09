"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import {
  requireId,
  requireString,
  requireNonNegativeInt,
} from "@/lib/validation";

export interface CarouselSlideData {
  imageUrl: string;
  title?: string | null;
  linkUrl?: string | null;
  sortOrder: number;
}

/** Only permit relative paths or http(s) URLs for slide links. */
function sanitizeLinkUrl(linkUrl: string | null | undefined): string | null | undefined {
  if (linkUrl == null || linkUrl === "") return linkUrl;
  if (linkUrl.startsWith("/")) return linkUrl;
  try {
    const parsed = new URL(linkUrl);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return linkUrl;
    }
  } catch {
    // fall through
  }
  throw new Error("Invalid linkUrl");
}

export async function getCarouselSlides() {
  try {
    await requireAdmin();
    const slides = await prisma.carouselSlide.findMany({
      orderBy: { sortOrder: "asc" },
    });
    return { success: true, data: slides };
  } catch (error) {
    console.error("Error fetching carousel slides:", error);
    return { success: false, error: "Failed to fetch carousel slides" };
  }
}

export async function getCarouselSlideById(id: string) {
  try {
    await requireAdmin();
    const slide = await prisma.carouselSlide.findUnique({
      where: { id: requireId(id) },
    });
    return { success: true, data: slide };
  } catch (error) {
    console.error("Error fetching carousel slide:", error);
    return { success: false, error: "Failed to fetch carousel slide" };
  }
}

export async function createCarouselSlide(data: CarouselSlideData) {
  try {
    await requireAdmin();
    const slide = await prisma.carouselSlide.create({
      data: {
        imageUrl: requireString(data.imageUrl, "imageUrl", { max: 2000 }),
        title: data.title,
        linkUrl: sanitizeLinkUrl(data.linkUrl),
        sortOrder: requireNonNegativeInt(data.sortOrder, "sortOrder"),
      },
    });
    revalidatePath("/products-management");
    return { success: true, data: slide };
  } catch (error) {
    console.error("Error creating carousel slide:", error);
    return { success: false, error: "Failed to create carousel slide" };
  }
}

export async function updateCarouselSlide(id: string, data: Partial<CarouselSlideData>) {
  try {
    await requireAdmin();
    const slide = await prisma.carouselSlide.update({
      where: { id: requireId(id) },
      data: {
        imageUrl: data.imageUrl,
        title: data.title,
        linkUrl: sanitizeLinkUrl(data.linkUrl),
        sortOrder:
          data.sortOrder !== undefined
            ? requireNonNegativeInt(data.sortOrder, "sortOrder")
            : undefined,
      },
    });
    revalidatePath("/products-management");
    return { success: true, data: slide };
  } catch (error) {
    console.error("Error updating carousel slide:", error);
    return { success: false, error: "Failed to update carousel slide" };
  }
}

export async function deleteCarouselSlide(id: string) {
  try {
    await requireAdmin();
    await prisma.carouselSlide.delete({
      where: { id: requireId(id) },
    });
    revalidatePath("/products-management");
    return { success: true };
  } catch (error) {
    console.error("Error deleting carousel slide:", error);
    return { success: false, error: "Failed to delete carousel slide" };
  }
}

"use server";

import prisma from "@/lib/prisma";

/** Top-level categories with their subcategories. Without a slug a category has no page to link to. */
export async function getCategories() {
  try {
    return await prisma.category.findMany({
      where: { parentCategoryId: null, slug: { not: null } },
      include: {
        subcategories: {
          where: { slug: { not: null } },
          orderBy: { title: "asc" },
        },
      },
    });
  } catch (error) {
    console.log(error);
    return null;
  }
}

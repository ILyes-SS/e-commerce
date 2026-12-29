import prisma from "@/lib/prisma";
import { Prisma } from "@/app/generated/prisma/client";

export type ListingParams = {
  q?: string;
  min?: string;
  max?: string;
  sort?: string;
  brands?: string | string[];
};

/** Everything a product card needs. */
export const cardInclude = {
  variants: { orderBy: { createdAt: "desc" } },
  images: { orderBy: { sortOrder: "asc" } },
} satisfies Prisma.ProductInclude;

export type CardProduct = Prisma.ProductGetPayload<{
  include: typeof cardInclude;
}>;

/** Query strings are user input: anything that isn't a positive number means "no limit". */
export function parsePrice(value: string | undefined) {
  const price = parseFloat(value ?? "");
  return Number.isFinite(price) && price >= 0 ? price : undefined;
}

export const toList = (value: string | string[] | undefined) =>
  value ? [value].flat() : [];

/** Filtered products, plus the brands available before filtering. */
export async function getListing(
  where: Prisma.ProductWhereInput,
  params: ListingParams
) {
  const brands = toList(params.brands);
  const [products, availableBrands] = await Promise.all([
    prisma.product.findMany({
      where: {
        ...where,
        ...(brands.length > 0 && { brand: { title: { in: brands } } }),
        variants: {
          some: {
            price: { gte: parsePrice(params.min), lte: parsePrice(params.max) },
          },
        },
      },
      include: cardInclude,
    }),
    prisma.brand.findMany({
      where: { products: { some: where } },
      select: { title: true },
      distinct: ["title"],
      orderBy: { title: "asc" },
    }),
  ]);

  const direction = params.sort === "desc" ? -1 : 1;
  products.sort(
    (a, b) => direction * (a.variants[0].price - b.variants[0].price)
  );
  return { products, brands: availableBrands.map((b) => b.title) };
}

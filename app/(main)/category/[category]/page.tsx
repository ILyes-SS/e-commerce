export const dynamic = "force-dynamic";

import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductsDisplay from "@/components/ProductsDisplay";
import prisma from "@/lib/prisma";
import { getListing, ListingParams } from "@/lib/products";

type Props = {
  params: Promise<{ category: string }>;
  searchParams: Promise<ListingParams>;
};

const getCategory = cache((slug: string) =>
  prisma.category.findUnique({
    where: { slug },
    include: {
      subcategories: {
        where: { slug: { not: null } },
        orderBy: { title: "asc" },
      },
    },
  })
);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await getCategory((await params).category);
  if (!category) return { title: "Category Not Found" };

  const title = `Shop ${category.title}`;
  const description = `Browse our ${category.title} collection. Find the best deals and latest products.`;
  return { title, description, openGraph: { title, description } };
}

const page = async ({ params, searchParams }: Props) => {
  const { category: slug } = await params;
  const filters = await searchParams;
  const category = await getCategory(slug);
  if (!category) notFound();

  // A parent category also lists what is filed under its subcategories
  const { products, brands } = await getListing(
    { category: { OR: [{ slug }, { parentCategory: { slug } }] } },
    filters
  );

  return (
    <ProductsDisplay
      title={category.title}
      products={products}
      brands={brands}
      params={filters}
      action={`/category/${slug}`}
    >
      {category.subcategories.length > 0 && (
        <nav className="mb-8 flex flex-wrap gap-2">
          {category.subcategories.map((sub) => (
            <Link
              key={sub.id}
              href={`/category/${sub.slug}`}
              className="rounded-full border px-4 py-2 text-sm font-medium transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
            >
              {sub.title}
            </Link>
          ))}
        </nav>
      )}
    </ProductsDisplay>
  );
};

export default page;

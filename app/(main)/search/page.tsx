export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import ProductsDisplay from "@/components/ProductsDisplay";
import { getListing, ListingParams } from "@/lib/products";

export const metadata: Metadata = {
  title: "Search Products",
  description:
    "Search through our wide range of products. Find exactly what you're looking for.",
};

const SearchPage = async ({
  searchParams,
}: {
  searchParams: Promise<ListingParams>;
}) => {
  const params = await searchParams;
  const query = [params.q].flat()[0]?.trim() ?? "";
  const { products, brands } = await getListing(
    query ? { name: { contains: query, mode: "insensitive" } } : {},
    params
  );

  return (
    <ProductsDisplay
      title={query ? `“${query}”` : "All products"}
      products={products}
      brands={brands}
      params={{ ...params, q: query }}
      action="/search"
    />
  );
};

export default SearchPage;

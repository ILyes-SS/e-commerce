import { SlidersHorizontal } from "lucide-react";
import ProductCard from "./ProductCard";
import ProductFilters from "./ProductFilters";
import { CardProduct, ListingParams } from "@/lib/products";

const ProductsDisplay = ({
  title,
  products,
  brands,
  params,
  action,
  children,
}: {
  title: string;
  products: CardProduct[];
  brands: string[];
  params: ListingParams;
  /** Path the filters submit to */
  action: string;
  children?: React.ReactNode;
}) => {
  const filters = (
    <ProductFilters action={action} brands={brands} params={params} />
  );
  return (
    <div className="container py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <h1 className="text-5xl font-extrabold tracking-tight break-words first-letter:uppercase sm:text-7xl">
          {title}
        </h1>
        <p className="text-muted-foreground">
          {products.length} {products.length === 1 ? "product" : "products"}
        </p>
      </div>
      {children}
      <div className="grid gap-8 lg:grid-cols-[14rem_1fr] lg:gap-10">
        <details className="rounded-lg border bg-card lg:hidden">
          <summary className="flex items-center gap-2 p-4 font-medium">
            <SlidersHorizontal className="size-4" /> Filter and sort
          </summary>
          <div className="p-4 pt-0">{filters}</div>
        </details>
        <aside className="sticky top-24 hidden self-start lg:block">
          {filters}
        </aside>
        {products.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 self-start sm:grid-cols-3 sm:gap-x-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="rounded-lg bg-secondary px-6 py-20 text-center">
            <p className="font-heading text-2xl font-bold">No products found</p>
            <p className="mt-2 text-muted-foreground">
              Widen the price range, clear a brand, or search for something
              else.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductsDisplay;

import prisma from "@/lib/prisma";
import { cardInclude } from "@/lib/products";
import ProductCard from "./ProductCard";

const TrendingProducts = async () => {
  const trending = await prisma.trending.findMany({
    select: { product: { include: cardInclude } },
  });
  if (trending.length === 0) return null;

  return (
    <section className="container">
      <h2 className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl">
        Top products
      </h2>
      <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4">
        {trending.map(({ product }) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
};

export default TrendingProducts;

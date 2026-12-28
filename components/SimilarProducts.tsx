import prisma from "@/lib/prisma";
import { cardInclude } from "@/lib/products";
import ProductCard from "./ProductCard";

const SimilarProducts = async ({
  categoryId,
  productId,
}: {
  categoryId: string;
  productId: string;
}) => {
  const products = await prisma.product.findMany({
    where: { categoryId, NOT: { id: productId }, variants: { some: {} } },
    include: cardInclude,
    take: 4,
  });
  if (products.length === 0) return null;

  return (
    <section>
      <h2 className="mb-6 text-3xl font-bold tracking-tight sm:text-4xl">
        You may also like
      </h2>
      <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-4 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
};

export default SimilarProducts;

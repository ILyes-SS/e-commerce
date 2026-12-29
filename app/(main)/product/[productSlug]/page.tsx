export const dynamic = "force-dynamic";

import prisma from "@/lib/prisma";
import ProductCarousel from "@/components/ProductCarousel";
import ProductInfos from "@/components/ProductInfos";
import SimilarProducts from "@/components/SimilarProducts";
import { notFound } from "next/navigation";
import { cache } from "react";
import type { Metadata } from "next";

type Props = { params: Promise<{ productSlug: string }> };

const getProduct = cache((slug: string) =>
  prisma.product.findUnique({
    where: { slug },
    include: {
      variants: { include: { stock: true }, orderBy: { createdAt: "desc" } },
      images: { orderBy: { sortOrder: "asc" } },
    },
  })
);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { productSlug } = await params;
  const product = await getProduct(productSlug);

  if (!product) {
    return { title: "Product Not Found" };
  }

  const price = product.variants[0]?.price;
  const description = product.description.slice(0, 160);

  return {
    title: product.name,
    description,
    openGraph: {
      title: product.name,
      description,
      images: [{ url: product.image, alt: product.name }],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      description,
      images: [product.image],
    },
    ...(price && {
      other: {
        "product:price:amount": String(price),
        "product:price:currency": "DZD",
      },
    }),
  };
}

const page = async ({ params }: Props) => {
  const { productSlug } = await params;
  const product = await getProduct(productSlug);

  if (!product) {
    notFound();
  }

  const price = product.variants[0]?.price;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.image,
    ...(price && {
      offers: {
        "@type": "Offer",
        price,
        priceCurrency: "DZD",
        availability: product.variants.some((v) => (v.stock?.qty ?? 0) > 0)
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      },
    }),
  };

  // The gallery often repeats the main image
  const images = [
    ...new Set([product.image, ...product.images.map((i) => i.imageUrl)]),
  ].filter(Boolean);

  return (
    <>
      <script
        type="application/ld+json"
        // Escaped so a product description can't close the script tag
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <div className="container space-y-20 py-6 lg:py-10">
        <div className="grid items-start gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-14">
          <ProductCarousel
            images={images.length > 0 ? images : ["/placeholder.png"]}
            name={product.name}
          />
          <ProductInfos product={product} />
        </div>
        <SimilarProducts
          productId={product.id}
          categoryId={product.categoryId}
        />
      </div>
    </>
  );
};

export default page;

import {
  Product,
  ProductImage,
  ProductVariant,
} from "@/app/generated/prisma/client";
import SafeImage from "./SafeImage";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";

const sizes = "(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw";

const ProductCard = ({
  product,
}: {
  product: Product & { variants: ProductVariant[]; images?: ProductImage[] };
}) => {
  const variant = product.variants[0];
  const compareAt = variant?.compareAtPrice;
  const discount =
    compareAt && compareAt > variant.price
      ? Math.round((1 - variant.price / compareAt) * 100)
      : 0;
  // Second photo, revealed on hover
  const hoverImage = product.images?.find((i) => i.imageUrl !== product.image);

  return (
    <Link href={`/product/${product.slug}`} className="group reveal block">
      <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-secondary">
        <SafeImage
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          src={product.image}
          alt={product.name}
          fill
          sizes={sizes}
        />
        {hoverImage && (
          <SafeImage
            className="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            src={hoverImage.imageUrl}
            alt=""
            fill
            sizes={sizes}
          />
        )}
        {discount > 0 && (
          <span className="absolute top-3 left-3 rounded-full bg-sale px-2.5 py-1 text-xs font-semibold text-white">
            -{discount}%
          </span>
        )}
      </div>
      <h3 className="mt-3 font-medium underline-offset-4 group-hover:underline">
        {product.name}
      </h3>
      {variant ? (
        <p className="mt-0.5 flex flex-wrap gap-x-2 tabular-nums">
          <span className={"font-semibold" + (discount ? " text-sale" : "")}>
            {formatPrice(variant.price)}
          </span>
          {discount > 0 && (
            <s className="text-muted-foreground">{formatPrice(compareAt!)}</s>
          )}
        </p>
      ) : (
        <p className="mt-0.5 text-muted-foreground">Unavailable</p>
      )}
    </Link>
  );
};

export default ProductCard;

"use client";
import Link from "next/link";
import { useState } from "react";
import { Button } from "./ui/button";
import { useCart } from "@/store/useCart";
import { ProductVariantsImagesStock } from "@/types";
import { addToCartDb, removeCartItemDb } from "@/actions/cart";
import { formatPrice } from "@/lib/utils";

const unique = (values: (string | null)[]) =>
  [...new Set(values)].filter((v): v is string => !!v);

const ProductInfos = ({ product }: { product: ProductVariantsImagesStock }) => {
  const { variants } = product;
  const [selectedId, setSelectedId] = useState(variants[0]?.id);
  const { addToCart, cartItems, cartId, removeFromCart, setOpen } = useCart();

  const selected = variants.find((v) => v.id === selectedId);
  const colors = unique(variants.map((v) => v.color));
  const sizes = unique(
    variants.filter((v) => v.color === selected?.color).map((v) => v.size)
  );
  const stockQty = selected?.stock?.qty ?? 0;
  const inCart = cartItems.some((item) => item.prodVariantId === selectedId);

  function selectColor(color: string) {
    const ofColor = variants.filter((v) => v.color === color);
    // Keep the chosen size when this color has it
    const next = ofColor.find((v) => v.size === selected?.size) ?? ofColor[0];
    setSelectedId(next.id);
  }
  function selectSize(size: string) {
    const next = variants.find(
      (v) => v.color === selected?.color && v.size === size
    );
    if (next) setSelectedId(next.id);
  }

  async function toggleCart() {
    if (!selected) return;
    if (inCart) {
      removeFromCart(selected.id);
      await removeCartItemDb(selected.id, cartId ?? "");
      return;
    }
    const newItem = {
      id: selected.id,
      title: product.name,
      image: product.image,
      price: selected.price,
      color: selected.color,
      size: selected.size,
      quantity: 1,
      stockQty,
      prodVariantId: selected.id,
      cartId: cartId ?? "",
    };
    addToCart(newItem);
    setOpen(true);
    await addToCartDb(cartId ?? undefined, newItem);
  }

  return (
    <div className="animate-rise space-y-7 lg:sticky lg:top-24">
      <div className="space-y-3">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
          {product.name}
        </h1>
        {selected && (
          <p className="flex items-baseline gap-3 text-2xl tabular-nums">
            <span className="font-semibold">{formatPrice(selected.price)}</span>
            {selected.compareAtPrice &&
              selected.compareAtPrice > selected.price && (
                <s className="text-lg text-muted-foreground">
                  {formatPrice(selected.compareAtPrice)}
                </s>
              )}
          </p>
        )}
      </div>

      {colors.length > 0 && (
        <fieldset>
          <legend className="mb-3 text-sm font-semibold">
            Color: <span className="font-normal">{selected?.color}</span>
          </legend>
          <div className="flex flex-wrap gap-3">
            {colors.map((color) => (
              <button
                key={color}
                type="button"
                aria-label={color}
                aria-pressed={color === selected?.color}
                onClick={() => selectColor(color)}
                style={{ backgroundColor: color }}
                className="size-9 rounded-full border border-input ring-primary ring-offset-2 ring-offset-background transition-shadow aria-pressed:ring-2"
              />
            ))}
          </div>
        </fieldset>
      )}

      {sizes.length > 0 && (
        <fieldset>
          <legend className="mb-3 text-sm font-semibold">Size</legend>
          <div className="flex flex-wrap gap-2">
            {sizes.map((size) => (
              <button
                key={size}
                type="button"
                aria-pressed={size === selected?.size}
                onClick={() => selectSize(size)}
                className="h-11 min-w-11 rounded-md border border-input px-4 font-medium transition-colors hover:border-primary aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
              >
                {size}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <div className="space-y-3">
        {stockQty < 1 ? (
          <p className="font-medium text-sale">Out of stock</p>
        ) : (
          stockQty <= product.lowStock && (
            <p className="font-medium text-sale">Only {stockQty} left</p>
          )
        )}
        <Button
          disabled={!inCart && stockQty < 1}
          variant={inCart ? "outline" : "default"}
          className="h-13 w-full rounded-full text-base active:scale-[0.98]"
          onClick={toggleCart}
        >
          {inCart ? "Remove from cart" : "Add to cart"}
        </Button>
        {inCart && (
          <Button
            asChild
            className="animate-rise h-13 w-full rounded-full text-base"
          >
            <Link href="/checkout">Checkout</Link>
          </Button>
        )}
      </div>

      <p className="max-w-prose border-t pt-6 leading-relaxed whitespace-pre-line text-muted-foreground">
        {product.description}
      </p>
    </div>
  );
};

export default ProductInfos;

"use client";
import { Button } from "./ui/button";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/store/useCart";
import { ProductVariantsImagesStock } from "@/types";
import { addToCartDb, removeCartItemDb } from "@/actions/cart";
import { ProductVariant } from "@/app/generated/prisma/client";

const ProductInfos = ({ product }: { product: ProductVariantsImagesStock }) => {
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const { addToCart, cartItems, cartId, removeFromCart } = useCart();

  //initial color and size to the first variant
  useEffect(() => {
    const first = product.variants[0];
    if (!first) return;
    setSelectedColor(first.color);
    setSelectedSize(first.size);
  }, [product.variants]);
  // when user select another color a size is selected automatically

  const selectedVariant = product.variants.find(
    (variant) =>
      variant.color === selectedColor && variant.size === selectedSize
  );
  const colorsSizesMap = product.variants.reduce(
    (acc, variant: ProductVariant) => {
      const color = variant.color || "default";
      if (!acc[color]) {
        acc[color] = [];
      }
      acc[color].push(variant.size || "");
      return acc;
    },
    {} as Record<string, string[]>
  );
  useEffect(() => {
    setSelectedSize(colorsSizesMap[selectedColor || ""]?.[0]);
  }, [setSelectedSize, selectedColor]);

  const availableQty = selectedVariant?.stock?.qty ?? 0;
  const isOutOfStock = availableQty < 1;
  const variantInCart = selectedVariant
    ? cartItems.find((item) => item.prodVariantId === selectedVariant.id)
    : undefined;

  async function addToCartHandler() {
    if (!selectedVariant) return;
    const newItem = {
      id: selectedVariant.id,
      title: product.name,
      image: product.image,
      price: selectedVariant.price,
      color: selectedColor,
      size: selectedSize,
      quantity: 1,
      stockQty: availableQty,
      prodVariantId: selectedVariant.id,
      cartId: cartId ?? "",
    };
    addToCart(newItem);
    await addToCartDb(selectedVariant.id, 1);
  }
  async function removeFromCartHandler() {
    if (!selectedVariant) return;
    removeFromCart(selectedVariant.id);
    await removeCartItemDb(selectedVariant.id);
  }
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-2xl font-semibold">{product?.name}</h1>
      <h2>Colors</h2>
      <div className="flex gap-3">
        {Object.keys(colorsSizesMap)?.map((color) => (
          <div
            key={color}
            style={{ backgroundColor: color || "" }}
            className={
              "w-6 h-6 rounded-full ring-1 cursor-pointer" +
              (selectedColor === color ? " border-2 border-gray-500" : "")
            }
            onClick={() => setSelectedColor(color)}
          ></div>
        ))}
      </div>
      <h2>Size</h2>
      <div className="flex gap-3">
        {colorsSizesMap[selectedColor || ""]?.map((size, index) => (
          <span
            key={`${size}-${index}`}
            className={
              "rounded-full hover:border-gray-500 border-1 p-2 cursor-pointer" +
              (selectedSize === size ? " border-2 border-gray-500" : "")
            }
            onClick={() => setSelectedSize(size)}
          >
            {size}
          </span>
        ))}
      </div>
      <p className="text-3xl text-bg-red-500 font-bold">
        {selectedVariant?.price !== undefined
          ? selectedVariant.price + "DA"
          : "—"}
      </p>
      {isOutOfStock ? <p className="text-red-500">Out of Stock</p> : null}
      <Button
        disabled={selectedVariant?.price === undefined || isOutOfStock}
        className="cursor-pointer"
        onClick={variantInCart ? removeFromCartHandler : addToCartHandler}
      >
        {variantInCart ? "Remove from Cart" : "Add to Cart"}
      </Button>
      <Button variant={"secondary"} asChild>
        <Link href={"/checkout"}>Checkout</Link>
      </Button>
      <p>{product?.description}</p>
    </div>
  );
};

export default ProductInfos;

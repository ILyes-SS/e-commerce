"use client";

import React from "react";
import { CartItem } from "@/types";
import SafeImage from "./SafeImage";
import { Button } from "./ui/button";
import { Trash2Icon } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import {
  decreaseItemQuantityDb,
  increaseItemQuantityDb,
  removeCartItemDb,
} from "@/actions/cart";

const CartItemComponent = ({
  item,
  increaseItemQuantity,
  decreaseItemQuantity,
  removeFromCart,
}: {
  item: CartItem;
  increaseItemQuantity: (productId: string) => void;
  decreaseItemQuantity: (productId: string) => void;
  removeFromCart: (productId: string) => void;
}) => {
  async function handleIncrease() {
    increaseItemQuantity(item.id);
    await increaseItemQuantityDb(item.prodVariantId, item.cartId);
  }
  async function handleDecrease() {
    decreaseItemQuantity(item.id);
    await decreaseItemQuantityDb(item.prodVariantId, item.cartId);
  }
  async function handleRemove() {
    removeFromCart(item.id);
    await removeCartItemDb(item.prodVariantId, item.cartId);
  }
  return (
    <div className="flex w-full items-start gap-4 border-b pb-4">
      <SafeImage
        src={item.image}
        alt={item.title}
        width={80}
        height={80}
        className="h-24 w-20 rounded-md bg-secondary object-cover"
      />
      <div className="flex-1 flex flex-col gap-2">
        <p className="font-medium">{item.title}</p>
        {item.color && (
          <div className="flex items-center gap-2">
            <div
              className="rounded-full w-4 h-4 border border-input"
              style={{ backgroundColor: item.color }}
            ></div>
            <span className="text-sm text-muted-foreground">{item.color}</span>
          </div>
        )}
        {item.size && (
          <span className="text-sm text-muted-foreground">
            Size: {item.size}
          </span>
        )}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <div className="flex items-center gap-2">
            <Button
              className="w-8 h-8 rounded-full p-0"
              variant="outline"
              onClick={handleDecrease}
              title="Decrease quantity"
              disabled={item.quantity <= 1}
            >
              -
            </Button>
            <span className="w-8 text-center">{item.quantity}</span>
            <Button
              className="w-8 h-8 rounded-full p-0"
              variant="outline"
              onClick={handleIncrease}
              title="Increase quantity"
              disabled={item.quantity >= item.stockQty}
            >
              +
            </Button>
          </div>
          <p className="font-semibold whitespace-nowrap tabular-nums">
            {formatPrice(item.price * item.quantity)}
          </p>
        </div>
      </div>
      <Button
        variant="ghost"
        size="icon"
        onClick={handleRemove}
        aria-label={`Remove ${item.title}`}
        className="text-muted-foreground hover:text-destructive"
      >
        <Trash2Icon className="h-5 w-5" />
      </Button>
    </div>
  );
};

export default CartItemComponent;

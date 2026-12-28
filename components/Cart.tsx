"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./ui/sheet";
import { useCart } from "@/store/useCart";
import { CartItem } from "@/types";
import { Button } from "./ui/button";
import { addToCartDb, clearCartDb } from "@/actions/cart";
import { formatPrice } from "@/lib/utils";
import CartItemComponent from "./CartItemComponent";

const Cart = ({
  initialCartItems = [],
  initialCartId,
}: {
  initialCartItems?: CartItem[];
  initialCartId?: string;
}) => {
  const {
    cartItems,
    cartId,
    isOpen,
    setOpen,
    setCartItems,
    increaseItemQuantity,
    decreaseItemQuantity,
    removeFromCart,
  } = useCart();
  const router = useRouter();

  useEffect(() => {
    async function sync() {
      // Client navigation re-renders this with the same guest cart: load it from the browser once
      if (!useCart.persist.hasHydrated()) await useCart.persist.rehydrate();
      if (!initialCartId) return;

      // Signed in: the database cart wins, plus anything picked while signed out
      const picked = useCart
        .getState()
        .cartItems.filter(
          (item) =>
            !item.cartId && !initialCartItems.some((i) => i.id === item.id)
        )
        .map((item) => ({ ...item, cartId: initialCartId }));
      useCart.setState({
        cartId: initialCartId,
        cartItems: [...initialCartItems, ...picked],
      });
      if (picked.length > 0) {
        await Promise.all(picked.map((i) => addToCartDb(initialCartId, i)));
        router.refresh();
      }
    }
    sync();
  }, [initialCartItems, initialCartId, router]);

  async function handleClearCart() {
    setCartItems([]);
    await clearCartDb(cartId ?? undefined);
  }

  const count = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const total = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}
        >
          <ShoppingCart className="size-5" />
          {count > 0 && (
            <span
              key={count}
              className="animate-pop absolute -top-0.5 -right-0.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-sale px-1 text-[0.6875rem] font-semibold text-white tabular-nums"
            >
              {count}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader className="border-b">
          <SheetTitle className="font-heading text-2xl">Your cart</SheetTitle>
        </SheetHeader>
        {cartItems.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
            <p className="text-muted-foreground">Your cart is empty.</p>
            <SheetClose asChild>
              <Button asChild>
                <Link href="/search">See all products</Link>
              </Button>
            </SheetClose>
          </div>
        ) : (
          <>
            <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4">
              {cartItems.map((item) => (
                <CartItemComponent
                  key={item.id}
                  item={item}
                  increaseItemQuantity={increaseItemQuantity}
                  decreaseItemQuantity={decreaseItemQuantity}
                  removeFromCart={removeFromCart}
                />
              ))}
            </div>
            <SheetFooter className="border-t">
              <div className="flex justify-between text-lg font-semibold tabular-nums">
                <p>Total</p>
                <p>{formatPrice(total)}</p>
              </div>
              <p className="text-sm text-muted-foreground">
                Delivery is added at checkout.
              </p>
              <SheetClose asChild>
                <Button asChild className="h-12 rounded-full text-base">
                  <Link href="/checkout">Checkout</Link>
                </Button>
              </SheetClose>
              <Button variant="ghost" onClick={handleClearCart}>
                Clear cart
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default Cart;

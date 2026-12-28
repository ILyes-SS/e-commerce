import { CartItem } from "@/types";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CartStore } from "../types";

export const useCart = create<CartStore>()(
  persist(
    (set) => ({
      cartId: null,
      cartItems: [] as CartItem[],
      isOpen: false,
      setOpen: (isOpen) => set({ isOpen }),
      addToCart: (product: CartItem) =>
        set((state) => ({
          cartItems: [...state.cartItems, product],
          cartId: state.cartId || product.cartId,
        })),
      removeFromCart: (productId: string) =>
        set((state) => ({
          cartItems: state.cartItems.filter((item) => item.id !== productId),
          cartId: state.cartId || state.cartItems[0]?.cartId,
        })),
      setCartItems: (cartItems: CartItem[]) =>
        set((state) => ({
          cartItems,
          cartId: state.cartId || cartItems[0]?.cartId,
        })),
      setCartId: (cartId: string | null) =>
        set((state) => ({ cartId, cartItems: state.cartItems })),
      increaseItemQuantity: (productId: string) =>
        set((state) => ({
          cartItems: state.cartItems.map((item) =>
            item.id === productId
              ? { ...item, quantity: item.quantity + 1 }
              : item
          ),
          cartId: state.cartId || state.cartItems[0]?.cartId,
        })),
      decreaseItemQuantity: (productId: string) =>
        set((state) => ({
          cartItems: state.cartItems
            .map((item) =>
              item.id === productId
                ? { ...item, quantity: item.quantity - 1 }
                : item
            )
            .filter((item) => item.quantity > 0),
          cartId: state.cartId || state.cartItems[0]?.cartId,
        })),
    }),
    {
      name: "cart",
      // Signed-in carts live in the database, so only a guest cart is kept in the browser
      partialize: (state) => ({
        cartItems: state.cartId ? [] : state.cartItems,
      }),
      // The server can't see localStorage: components/Cart.tsx rehydrates after mount
      skipHydration: true,
    }
  )
);

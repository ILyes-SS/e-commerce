import { CartItem } from "@/types";
import { create } from "zustand";
import { CartStore } from "../types";

export const useCart = create<CartStore>((set, get) => ({
  cartId: null,
  cartItems: [] as CartItem[],
  addToCart: (product: CartItem) =>
    set((state) => {
      // Respect the DB's unique (cart, variant) constraint: adding an existing
      // variant increments its quantity instead of creating a duplicate row.
      const existing = state.cartItems.find(
        (item) => item.prodVariantId === product.prodVariantId
      );
      const cartItems = existing
        ? state.cartItems.map((item) =>
            item.prodVariantId === product.prodVariantId
              ? { ...item, quantity: item.quantity + product.quantity }
              : item
          )
        : [...state.cartItems, product];
      return {
        cartItems,
        cartId: state.cartId || product.cartId,
      };
    }),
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
  getCartTotal: () =>
    get().cartItems.reduce(
      (total: number, item: CartItem) => total + item.price * item.quantity,
      0
    ),
  increaseItemQuantity: (productId: string) =>
    set((state) => ({
      cartItems: state.cartItems.map((item) =>
        item.id === productId ? { ...item, quantity: item.quantity + 1 } : item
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
}));

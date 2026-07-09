"use server";

import prisma from "@/lib/prisma";
import { CartWithItems } from "@/types";
import { getUser } from "@/lib/supabase/server";
import { ensureDbUser } from "@/lib/auth";
import { requireId, requirePositiveInt } from "@/lib/validation";

/**
 * Resolve (and lazily create) the caller's OWN cart id from the session.
 * Returns null for guests (their cart lives only in the client store). Because
 * the cart is always looked up by the authenticated user id, a caller can never
 * read or mutate another user's cart.
 */
async function getSessionCartId(): Promise<string | null> {
  const user = await getUser();
  if (!user) return null;
  await ensureDbUser(user);
  const cart = await prisma.cart.upsert({
    where: { userId: user.id },
    update: {},
    create: { userId: user.id },
    select: { id: true },
  });
  return cart.id;
}

export async function getCartWithItems(): Promise<CartWithItems | null> {
  try {
    const user = await getUser();
    if (!user) return null;
    await ensureDbUser(user);

    const cart = await prisma.cart.upsert({
      where: { userId: user.id },
      update: {},
      create: { userId: user.id },
      include: {
        items: {
          include: {
            productVariant: {
              include: {
                product: true,
                stock: true,
              },
            },
          },
        },
      },
    });

    return cart as unknown as CartWithItems; // Type assertion needed due to Prisma's generated types
  } catch (error) {
    console.error("Error getting cart with items:", error);
    return null;
  }
}

export async function addToCartDb(variantId: string, quantity = 1) {
  try {
    const cartId = await getSessionCartId();
    if (!cartId) {
      return { success: true }; // guest: cart is client-side only
    }
    const id = requireId(variantId, "variantId");
    const qty = requirePositiveInt(quantity, "quantity", { max: 1000 });

    // Respect the @@unique([cartId, prodVariantId]) constraint: adding an
    // existing variant increments instead of failing.
    const item = await prisma.cartItem.upsert({
      where: { cartId_prodVariantId: { cartId, prodVariantId: id } },
      update: { quantity: { increment: qty } },
      create: { cartId, prodVariantId: id, quantity: qty },
    });
    return { success: true, item };
  } catch (error) {
    console.error("Error adding to cart:", error);
    return { success: false, error: "Failed to add to cart" };
  }
}

export async function clearCartDb() {
  try {
    const cartId = await getSessionCartId();
    if (!cartId) {
      return { success: true };
    }
    await prisma.cartItem.deleteMany({
      where: { cartId },
    });
    return { success: true };
  } catch (error) {
    console.error("Error clearing cart:", error);
    return { success: false, error: "Failed to clear cart" };
  }
}

export async function decreaseItemQuantityDb(variantId: string) {
  try {
    const cartId = await getSessionCartId();
    if (!cartId) {
      return { success: true };
    }
    const id = requireId(variantId, "variantId");

    const items = await prisma.cartItem.updateManyAndReturn({
      where: {
        prodVariantId: id,
        cartId,
      },
      data: {
        quantity: {
          decrement: 1,
        },
      },
    });
    if (items.length > 0 && items[0].quantity <= 0) {
      await removeCartItemDb(id);
    }
    return { success: true };
  } catch (error) {
    console.error("Error decreasing item quantity:", error);
    return { success: false, error: "Failed to update cart" };
  }
}

export async function increaseItemQuantityDb(variantId: string) {
  try {
    const cartId = await getSessionCartId();
    if (!cartId) {
      return { success: true };
    }
    const id = requireId(variantId, "variantId");

    await prisma.cartItem.updateMany({
      where: {
        prodVariantId: id,
        cartId,
      },
      data: {
        quantity: {
          increment: 1,
        },
      },
    });
    return { success: true };
  } catch (error) {
    console.error("Error increasing item quantity:", error);
    return { success: false, error: "Failed to update cart" };
  }
}

export async function removeCartItemDb(variantId: string) {
  try {
    const cartId = await getSessionCartId();
    if (!cartId) {
      return { success: true };
    }
    const id = requireId(variantId, "variantId");

    await prisma.cartItem.deleteMany({
      where: {
        prodVariantId: id,
        cartId,
      },
    });
    return { success: true };
  } catch (error) {
    console.error("Error removing cart item:", error);
    return { success: false, error: "Failed to remove item" };
  }
}

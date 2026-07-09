"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getUser } from "@/lib/supabase/server";
import { ensureDbUser } from "@/lib/auth";
import {
  requireId,
  requireString,
  requireEmail,
  requirePhone,
  requirePositiveInt,
} from "@/lib/validation";

/**
 * Client-supplied order payload. Note that prices and the total are NOT
 * accepted from the client — they are recomputed authoritatively from the
 * database. The client only says *which* variants and *how many*.
 */
export interface CreateOrderInput {
  name: string;
  email: string;
  phone: string;
  wilayaId: string;
  items: {
    prodVariantId: string;
    quantity: number;
  }[];
  /** Optional client-generated key to make submission idempotent. */
  idempotencyKey?: string;
}

export async function createOrder(orderData: CreateOrderInput) {
  try {
    // --- Validate the contact/shipping fields the client is allowed to set ---
    const name = requireString(orderData.name, "name", { max: 200 });
    const email = requireEmail(orderData.email);
    const phone = requirePhone(orderData.phone);
    const wilayaId = requireId(orderData.wilayaId, "wilayaId");

    if (!Array.isArray(orderData.items) || orderData.items.length === 0) {
      throw new Error("Cart is empty");
    }

    // Collapse duplicate variant lines and validate quantities.
    const quantities = new Map<string, number>();
    for (const item of orderData.items) {
      const variantId = requireId(item.prodVariantId, "prodVariantId");
      const qty = requirePositiveInt(item.quantity, "quantity", { max: 1000 });
      quantities.set(variantId, (quantities.get(variantId) ?? 0) + qty);
    }

    // Identity is derived from the session, never trusted from the client.
    const user = await getUser();
    if (user) await ensureDbUser(user);
    const customerId = user?.id ?? null;

    const idempotencyKey =
      typeof orderData.idempotencyKey === "string" &&
      orderData.idempotencyKey.length > 0 &&
      orderData.idempotencyKey.length <= 200
        ? orderData.idempotencyKey
        : undefined;

    // Idempotency: if this key already produced an order, return it unchanged.
    if (idempotencyKey) {
      const existing = await prisma.order.findUnique({
        where: { idempotencyKey },
        include: { items: true, wilaya: true },
      });
      if (existing) {
        return { success: true, order: existing };
      }
    }

    const order = await prisma.$transaction(async (tx) => {
      // Authoritative delivery price.
      const wilaya = await tx.wilaya.findUnique({ where: { id: wilayaId } });
      if (!wilaya) throw new Error("Invalid wilaya");

      // Authoritative product prices + stock.
      const variantIds = [...quantities.keys()];
      const variants = await tx.productVariant.findMany({
        where: { id: { in: variantIds } },
        include: { stock: true },
      });
      if (variants.length !== variantIds.length) {
        throw new Error("One or more products are unavailable");
      }

      // Recompute line prices and the total from DB values. The client total is
      // never used.
      let itemsTotal = 0;
      const orderItems = variants.map((variant) => {
        const quantity = quantities.get(variant.id)!;
        itemsTotal += variant.price * quantity;
        return {
          prodVariantId: variant.id,
          quantity,
          priceAtPurchase: variant.price,
        };
      });
      const total = Math.round(itemsTotal + wilaya.price);

      // Atomic conditional decrement: only succeeds when enough stock exists,
      // which also serializes concurrent orders for the last unit and prevents
      // negative stock. A variant with no Stock row matches 0 rows and fails.
      for (const item of orderItems) {
        const updated = await tx.stock.updateMany({
          where: {
            prodVariantId: item.prodVariantId,
            qty: { gte: item.quantity },
          },
          data: { qty: { decrement: item.quantity } },
        });
        if (updated.count === 0) {
          throw new Error("Insufficient stock");
        }
      }

      const newOrder = await tx.order.create({
        data: {
          name,
          email,
          phone,
          total,
          status: "PENDING",
          wilayaId,
          customerId,
          idempotencyKey,
          items: {
            create: orderItems,
          },
        },
        include: {
          items: true,
          wilaya: true,
        },
      });

      // Clear the cart after order creation, for logged-in users.
      if (customerId) {
        const cart = await tx.cart.findUnique({
          where: { userId: customerId },
        });

        if (cart) {
          await tx.cartItem.deleteMany({
            where: { cartId: cart.id },
          });
        }
      }

      return newOrder;
    });

    revalidatePath("/checkout");
    return { success: true, order };
  } catch (error) {
    console.error("Error creating order:", error);
    return { success: false, error: "Failed to create order" };
  }
}

export async function getWilayas() {
  try {
    const wilayas = await prisma.wilaya.findMany({
      orderBy: {
        name: "asc",
      },
    });
    return wilayas;
  } catch (error) {
    console.error("Error fetching wilayas:", error);
    throw error;
  }
}

/**
 * Return the orders belonging to the currently authenticated user. Identity is
 * taken from the session — callers cannot request another user's orders.
 */
export async function getUserOrders() {
  try {
    const user = await getUser();
    if (!user) {
      return [];
    }

    const orders = await prisma.order.findMany({
      where: {
        OR: [
          { customerId: user.id },
          ...(user.email ? [{ email: user.email }] : []),
        ],
      },
      include: {
        items: {
          include: {
            productVariant: {
              include: {
                product: true,
              },
            },
          },
        },
        wilaya: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return orders;
  } catch (error) {
    console.error("Error fetching user orders:", error);
    return [];
  }
}

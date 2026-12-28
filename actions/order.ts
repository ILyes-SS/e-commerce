"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getUser } from "@/lib/supabase/server";

export interface CreateOrderData {
  name: string;
  email: string;
  phone: string;
  wilayaId: string;
  items: {
    prodVariantId: string;
    quantity: number;
    /** Price the customer saw. Only compared with the database, never charged. */
    priceAtPurchase: number;
  }[];
}

/** An order problem the customer can act on, so its message is safe to show. */
class OrderError extends Error {
  constructor(message: string, public prices?: Record<string, number>) {
    super(message);
  }
}

export async function createOrder(orderData: CreateOrderData) {
  try {
    const { items, wilayaId } = orderData;
    const name = orderData.name?.trim();
    const email = orderData.email?.trim();
    const phone = orderData.phone?.trim();

    if (!name || !email || !phone) {
      throw new OrderError("Please fill in your name, email and phone number.");
    }
    if (!items?.length) throw new OrderError("Your cart is empty.");
    if (items.some((i) => !Number.isInteger(i.quantity) || i.quantity < 1)) {
      throw new OrderError("One of the quantities in your cart is not valid.");
    }

    // The customer comes from the session, never from the browser's payload
    const customerId = (await getUser())?.id ?? null;

    // Order creation and stock decrement must succeed or fail together
    const order = await prisma.$transaction(async (tx) => {
      const variants = await tx.productVariant.findMany({
        where: { id: { in: items.map((i) => i.prodVariantId) } },
        include: { product: { select: { name: true } } },
      });
      const variantById = new Map(variants.map((v) => [v.id, v]));
      const wilaya = await tx.wilaya.findUnique({ where: { id: wilayaId } });
      if (!wilaya) throw new OrderError("Please select a wilaya.");

      for (const item of items) {
        if (!variantById.has(item.prodVariantId)) {
          throw new OrderError(
            "A product in your cart is no longer sold. Remove it and try again."
          );
        }
      }
      if (
        items.some(
          (i) => variantById.get(i.prodVariantId)!.price !== i.priceAtPurchase
        )
      ) {
        throw new OrderError(
          "Some prices changed since you filled your cart. Check the new total, then order again.",
          Object.fromEntries(variants.map((v) => [v.id, v.price]))
        );
      }

      for (const item of items) {
        // Conditional update: two customers can't both buy the last unit
        const { count } = await tx.stock.updateMany({
          where: {
            prodVariantId: item.prodVariantId,
            qty: { gte: item.quantity },
          },
          data: { qty: { decrement: item.quantity } },
        });
        if (count === 0) {
          throw new OrderError(
            `Not enough stock left for ${variantById.get(item.prodVariantId)!.product.name}.`
          );
        }
      }

      const subtotal = items.reduce(
        (sum, i) => sum + i.quantity * i.priceAtPurchase,
        0
      );
      const newOrder = await tx.order.create({
        data: {
          name,
          email,
          phone,
          total: Math.round(subtotal + wilaya.price),
          status: "PENDING",
          wilayaId,
          customerId,
          items: {
            create: items.map((item) => ({
              quantity: item.quantity,
              priceAtPurchase: item.priceAtPurchase,
              prodVariantId: item.prodVariantId,
            })),
          },
        },
        include: { items: true, wilaya: true },
      });

      if (customerId) {
        await tx.cartItem.deleteMany({
          where: { cart: { userId: customerId } },
        });
      }

      return newOrder;
    });

    revalidatePath("/checkout");
    return { success: true as const, order };
  } catch (error) {
    if (error instanceof OrderError) {
      return {
        success: false as const,
        error: error.message,
        prices: error.prices,
      };
    }
    console.error("Error creating order:", error);
    return {
      success: false as const,
      error: "Failed to create order. Please try again.",
    };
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

export async function getUserOrders(
  userId: string | undefined,
  userEmail: string | undefined
) {
  try {
    if (!userId && !userEmail) {
      return [];
    }

    const orders = await prisma.order.findMany({
      where: {
        OR: [
          ...(userId ? [{ customerId: userId }] : []),
          ...(userEmail ? [{ email: userEmail }] : []),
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
        id: "desc", // Order by ID descending (newest first)
      },
    });

    return orders;
  } catch (error) {
    console.error("Error fetching user orders:", error);
    throw error;
  }
}

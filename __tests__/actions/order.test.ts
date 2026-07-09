import { describe, it, expect, beforeEach, vi } from "vitest";
import prismaMock from "../mocks/prisma";
import "../mocks/next-cache";
import { mockGetUser } from "../mocks/auth";

import { createOrder, getWilayas, getUserOrders } from "@/actions/order";

describe("Order Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // --- createOrder ---
  describe("createOrder", () => {
    const input = {
      name: "John Doe",
      email: "john@example.com",
      phone: "0555123456",
      wilayaId: "w-1",
      items: [
        { prodVariantId: "pv-1", quantity: 2 },
        { prodVariantId: "pv-2", quantity: 1 },
      ],
    };

    function primeHappyPath() {
      prismaMock.order.findUnique.mockResolvedValue(null);
      prismaMock.wilaya.findUnique.mockResolvedValue({ id: "w-1", price: 500 });
      prismaMock.productVariant.findMany.mockResolvedValue([
        { id: "pv-1", price: 1000, stock: { qty: 10 } },
        { id: "pv-2", price: 2000, stock: { qty: 10 } },
      ]);
      prismaMock.stock.updateMany.mockResolvedValue({ count: 1 });
      prismaMock.order.create.mockResolvedValue({ id: "order-1", status: "PENDING" });
      prismaMock.cart.findUnique.mockResolvedValue(null);
    }

    it("recomputes prices and total from the DB, ignoring client values", async () => {
      primeHappyPath();

      const result = await createOrder(input);

      expect(result.success).toBe(true);
      // total = 1000*2 + 2000*1 + 500 delivery = 4500
      expect(prismaMock.order.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            total: 4500,
            items: {
              create: [
                { prodVariantId: "pv-1", quantity: 2, priceAtPurchase: 1000 },
                { prodVariantId: "pv-2", quantity: 1, priceAtPurchase: 2000 },
              ],
            },
          }),
        })
      );
    });

    it("derives customerId from the session, not from the client", async () => {
      primeHappyPath();

      await createOrder(input);

      expect(prismaMock.order.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ customerId: "user-1" }),
        })
      );
    });

    it("decrements stock conditionally for each item", async () => {
      primeHappyPath();

      await createOrder(input);

      expect(prismaMock.stock.updateMany).toHaveBeenCalledTimes(2);
      expect(prismaMock.stock.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            prodVariantId: "pv-1",
            qty: { gte: 2 },
          }),
        })
      );
    });

    it("fails on insufficient stock without creating the order (no oversell)", async () => {
      primeHappyPath();
      prismaMock.stock.updateMany.mockResolvedValue({ count: 0 });

      const result = await createOrder(input);

      expect(result.success).toBe(false);
      expect(prismaMock.order.create).not.toHaveBeenCalled();
    });

    it("clears the cart for logged-in users", async () => {
      primeHappyPath();
      prismaMock.cart.findUnique.mockResolvedValue({ id: "cart-1" });
      prismaMock.cartItem.deleteMany.mockResolvedValue({ count: 1 });

      await createOrder(input);

      expect(prismaMock.cart.findUnique).toHaveBeenCalledWith({
        where: { userId: "user-1" },
      });
      expect(prismaMock.cartItem.deleteMany).toHaveBeenCalled();
    });

    it("does not clear a cart for guest orders and stores customerId null", async () => {
      mockGetUser.mockResolvedValueOnce(null);
      primeHappyPath();

      await createOrder(input);

      expect(prismaMock.cart.findUnique).not.toHaveBeenCalled();
      expect(prismaMock.order.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ customerId: null }),
        })
      );
    });

    it("is idempotent: returns the existing order for a reused key", async () => {
      const existing = { id: "order-existing", items: [], wilaya: {} };
      prismaMock.order.findUnique.mockResolvedValue(existing);

      const result = await createOrder({ ...input, idempotencyKey: "key-1" });

      expect(result.success).toBe(true);
      expect(result.order).toEqual(existing);
      expect(prismaMock.order.create).not.toHaveBeenCalled();
    });

    it("rejects an empty cart", async () => {
      const result = await createOrder({ ...input, items: [] });
      expect(result.success).toBe(false);
    });

    it("rejects a tampered (invalid) quantity", async () => {
      const result = await createOrder({
        ...input,
        items: [{ prodVariantId: "pv-1", quantity: -5 }],
      });
      expect(result.success).toBe(false);
    });
  });

  // --- getWilayas ---
  describe("getWilayas", () => {
    it("should return wilayas ordered by name", async () => {
      const mockWilayas = [
        { id: "w-1", name: "Alger", price: 500 },
        { id: "w-2", name: "Oran", price: 800 },
      ];
      prismaMock.wilaya.findMany.mockResolvedValue(mockWilayas);

      const result = await getWilayas();

      expect(result).toEqual(mockWilayas);
      expect(prismaMock.wilaya.findMany).toHaveBeenCalledWith({
        orderBy: { name: "asc" },
      });
    });

    it("should throw on error", async () => {
      prismaMock.wilaya.findMany.mockRejectedValue(new Error("DB error"));
      await expect(getWilayas()).rejects.toThrow("DB error");
    });
  });

  // --- getUserOrders ---
  describe("getUserOrders", () => {
    it("should return [] for guests", async () => {
      mockGetUser.mockResolvedValueOnce(null);
      const result = await getUserOrders();
      expect(result).toEqual([]);
    });

    it("should fetch only the session user's own orders", async () => {
      const mockOrders = [{ id: "order-1", customerId: "user-1" }];
      prismaMock.order.findMany.mockResolvedValue(mockOrders);

      const result = await getUserOrders();

      expect(result).toEqual(mockOrders);
      expect(prismaMock.order.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            OR: expect.arrayContaining([{ customerId: "user-1" }]),
          }),
          orderBy: { createdAt: "desc" },
        })
      );
    });

    it("should return [] on error", async () => {
      prismaMock.order.findMany.mockRejectedValue(new Error("DB error"));
      const result = await getUserOrders();
      expect(result).toEqual([]);
    });
  });
});

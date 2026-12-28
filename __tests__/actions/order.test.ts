import { describe, it, expect, beforeEach, vi } from "vitest";
import prismaMock from "../mocks/prisma";
import "../mocks/next-cache";

const getUser = vi.hoisted(() => vi.fn());
vi.mock("@/lib/supabase/server", () => ({ getUser }));

import { createOrder, getWilayas, getUserOrders } from "@/actions/order";

describe("Order Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // --- createOrder ---
  describe("createOrder", () => {
    const validOrderData = {
      name: "John Doe",
      email: "john@example.com",
      phone: "0555123456",
      wilayaId: "w-1",
      items: [
        { prodVariantId: "pv-1", quantity: 2, priceAtPurchase: 1000 },
        { prodVariantId: "pv-2", quantity: 1, priceAtPurchase: 1999.7 },
      ],
    };

    beforeEach(() => {
      getUser.mockResolvedValue({ id: "user-1" });
      prismaMock.productVariant.findMany.mockResolvedValue([
        { id: "pv-1", price: 1000, product: { name: "Shoes" } },
        { id: "pv-2", price: 1999.7, product: { name: "Hoodie" } },
      ]);
      prismaMock.wilaya.findUnique.mockResolvedValue({ id: "w-1", price: 500 });
      prismaMock.stock.updateMany.mockResolvedValue({ count: 1 });
      prismaMock.order.create.mockResolvedValue({ id: "order-1" });
    });

    it("should charge database prices plus delivery, rounded", async () => {
      const result = await createOrder(validOrderData);

      expect(result.success).toBe(true);
      expect(prismaMock.$transaction).toHaveBeenCalledOnce();
      expect(prismaMock.order.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ total: 4500, customerId: "user-1" }),
        })
      );
    });

    it("should refuse a price that differs from the database", async () => {
      const result = await createOrder({
        ...validOrderData,
        items: [{ prodVariantId: "pv-1", quantity: 1, priceAtPurchase: 1 }],
      });

      expect(result).toMatchObject({ success: false, prices: { "pv-1": 1000 } });
      expect(prismaMock.order.create).not.toHaveBeenCalled();
    });

    it("should only take stock that is available", async () => {
      await createOrder(validOrderData);

      expect(prismaMock.stock.updateMany).toHaveBeenCalledTimes(2);
      expect(prismaMock.stock.updateMany).toHaveBeenCalledWith({
        where: { prodVariantId: "pv-1", qty: { gte: 2 } },
        data: { qty: { decrement: 2 } },
      });
    });

    it("should refuse the order when stock runs out", async () => {
      prismaMock.stock.updateMany.mockResolvedValue({ count: 0 });

      const result = await createOrder(validOrderData);

      expect(result).toMatchObject({
        success: false,
        error: "Not enough stock left for Shoes.",
      });
      expect(prismaMock.order.create).not.toHaveBeenCalled();
    });

    it.each([0, -3, 1.5])("should refuse a quantity of %s", async (quantity) => {
      const result = await createOrder({
        ...validOrderData,
        items: [{ prodVariantId: "pv-1", quantity, priceAtPurchase: 1000 }],
      });

      expect(result.success).toBe(false);
      expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });

    it("should clear cart for logged-in users", async () => {
      await createOrder(validOrderData);

      expect(prismaMock.cartItem.deleteMany).toHaveBeenCalledWith({
        where: { cart: { userId: "user-1" } },
      });
    });

    it("should not clear cart for guest orders", async () => {
      getUser.mockResolvedValue(null);

      const result = await createOrder(validOrderData);

      expect(result.success).toBe(true);
      expect(prismaMock.cartItem.deleteMany).not.toHaveBeenCalled();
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
    it("should return empty array when no userId or email", async () => {
      const result = await getUserOrders(undefined, undefined);
      expect(result).toEqual([]);
    });

    it("should fetch orders by userId", async () => {
      const mockOrders = [{ id: "order-1", customerId: "user-1" }];
      prismaMock.order.findMany.mockResolvedValue(mockOrders);

      const result = await getUserOrders("user-1", undefined);

      expect(result).toEqual(mockOrders);
      expect(prismaMock.order.findMany).toHaveBeenCalledOnce();
    });

    it("should fetch orders by email", async () => {
      const mockOrders = [{ id: "order-1", email: "test@test.com" }];
      prismaMock.order.findMany.mockResolvedValue(mockOrders);

      const result = await getUserOrders(undefined, "test@test.com");

      expect(result).toEqual(mockOrders);
    });

    it("should throw on error", async () => {
      prismaMock.order.findMany.mockRejectedValue(new Error("DB error"));

      await expect(getUserOrders("user-1", "a@b.com")).rejects.toThrow();
    });
  });
});

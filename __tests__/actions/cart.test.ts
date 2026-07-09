import { describe, it, expect, beforeEach, vi } from "vitest";
import prismaMock from "../mocks/prisma";
import "../mocks/next-cache";
import { mockGetUser } from "../mocks/auth";

import {
  getCartWithItems,
  addToCartDb,
  clearCartDb,
  decreaseItemQuantityDb,
  increaseItemQuantityDb,
  removeCartItemDb,
} from "@/actions/cart";

describe("Cart Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Default: a logged-in user whose cart resolves to "cart-1".
    prismaMock.cart.upsert.mockResolvedValue({ id: "cart-1" });
  });

  // --- getCartWithItems ---
  describe("getCartWithItems", () => {
    it("should return null for guests", async () => {
      mockGetUser.mockResolvedValueOnce(null);
      const result = await getCartWithItems();
      expect(result).toBeNull();
    });

    it("should upsert and return the session user's cart", async () => {
      const mockCart = { id: "cart-1", userId: "user-1", items: [] };
      prismaMock.cart.upsert.mockResolvedValueOnce(mockCart);

      const result = await getCartWithItems();

      expect(prismaMock.cart.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId: "user-1" },
          create: { userId: "user-1" },
        })
      );
      expect(result).toEqual(mockCart);
    });

    it("should return null when prisma errors", async () => {
      prismaMock.cart.upsert.mockRejectedValueOnce(new Error("DB error"));
      const result = await getCartWithItems();
      expect(result).toBeNull();
    });
  });

  // --- addToCartDb ---
  describe("addToCartDb", () => {
    it("should upsert the cart item for a logged-in user", async () => {
      const mockItem = { id: "ci-1", quantity: 1, cartId: "cart-1" };
      prismaMock.cartItem.upsert.mockResolvedValue(mockItem);

      const result = await addToCartDb("pv-1", 1);

      expect(result.success).toBe(true);
      expect(result.item).toEqual(mockItem);
      expect(prismaMock.cartItem.upsert).toHaveBeenCalledOnce();
    });

    it("should no-op for guests (no DB write)", async () => {
      mockGetUser.mockResolvedValueOnce(null);
      const result = await addToCartDb("pv-1", 1);
      expect(result.success).toBe(true);
      expect(prismaMock.cartItem.upsert).not.toHaveBeenCalled();
    });

    it("should return error for an invalid variant id", async () => {
      const result = await addToCartDb("", 1);
      expect(result.success).toBe(false);
    });
  });

  // --- clearCartDb ---
  describe("clearCartDb", () => {
    it("should delete all items in the session cart", async () => {
      prismaMock.cartItem.deleteMany.mockResolvedValue({ count: 3 });

      const result = await clearCartDb();

      expect(result.success).toBe(true);
      expect(prismaMock.cartItem.deleteMany).toHaveBeenCalledWith({
        where: { cartId: "cart-1" },
      });
    });

    it("should no-op for guests", async () => {
      mockGetUser.mockResolvedValueOnce(null);
      const result = await clearCartDb();
      expect(result.success).toBe(true);
      expect(prismaMock.cartItem.deleteMany).not.toHaveBeenCalled();
    });
  });

  // --- increaseItemQuantityDb ---
  describe("increaseItemQuantityDb", () => {
    it("should increment quantity within the session cart", async () => {
      prismaMock.cartItem.updateMany.mockResolvedValue({ count: 1 });

      const result = await increaseItemQuantityDb("pv-1");

      expect(result.success).toBe(true);
      expect(prismaMock.cartItem.updateMany).toHaveBeenCalledWith({
        where: { prodVariantId: "pv-1", cartId: "cart-1" },
        data: { quantity: { increment: 1 } },
      });
    });

    it("should return error when variantId is empty", async () => {
      const result = await increaseItemQuantityDb("");
      expect(result.success).toBe(false);
    });
  });

  // --- decreaseItemQuantityDb ---
  describe("decreaseItemQuantityDb", () => {
    it("should decrement quantity", async () => {
      prismaMock.cartItem.updateManyAndReturn.mockResolvedValue([
        { id: "ci-1", quantity: 2, prodVariantId: "pv-1", cartId: "cart-1" },
      ]);

      const result = await decreaseItemQuantityDb("pv-1");

      expect(result.success).toBe(true);
      expect(prismaMock.cartItem.updateManyAndReturn).toHaveBeenCalledWith({
        where: { prodVariantId: "pv-1", cartId: "cart-1" },
        data: { quantity: { decrement: 1 } },
      });
    });

    it("should remove item when quantity reaches 0", async () => {
      prismaMock.cartItem.updateManyAndReturn.mockResolvedValue([
        { id: "ci-1", quantity: 0, prodVariantId: "pv-1", cartId: "cart-1" },
      ]);
      prismaMock.cartItem.deleteMany.mockResolvedValue({ count: 1 });

      await decreaseItemQuantityDb("pv-1");

      expect(prismaMock.cartItem.deleteMany).toHaveBeenCalledWith({
        where: { prodVariantId: "pv-1", cartId: "cart-1" },
      });
    });

    it("should not throw when the variant is not in the cart (empty result)", async () => {
      prismaMock.cartItem.updateManyAndReturn.mockResolvedValue([]);

      const result = await decreaseItemQuantityDb("pv-1");

      expect(result.success).toBe(true);
      expect(prismaMock.cartItem.deleteMany).not.toHaveBeenCalled();
    });
  });

  // --- removeCartItemDb ---
  describe("removeCartItemDb", () => {
    it("should delete matching cart items in the session cart", async () => {
      prismaMock.cartItem.deleteMany.mockResolvedValue({ count: 1 });

      const result = await removeCartItemDb("pv-1");

      expect(result.success).toBe(true);
      expect(prismaMock.cartItem.deleteMany).toHaveBeenCalledWith({
        where: { prodVariantId: "pv-1", cartId: "cart-1" },
      });
    });

    it("should handle prisma errors gracefully", async () => {
      prismaMock.cartItem.deleteMany.mockRejectedValue(new Error("DB error"));

      const result = await removeCartItemDb("pv-1");

      expect(result.success).toBe(false);
    });
  });
});

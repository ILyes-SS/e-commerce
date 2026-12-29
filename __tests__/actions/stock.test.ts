import { describe, it, expect, beforeEach, vi } from "vitest";
import prismaMock from "../mocks/prisma";
import "../mocks/next-cache";

import { bulkUpdateStock, getStock } from "@/actions/stock";

describe("Stock Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("returns the variants", async () => {
    const variants = [{ id: "v-1", stock: { qty: 5 } }];
    prismaMock.productVariant.findMany.mockResolvedValue(variants);
    expect(await getStock()).toEqual({ success: true, data: variants });
  });

  it("reports a failed read", async () => {
    prismaMock.productVariant.findMany.mockRejectedValue(new Error("fail"));
    expect((await getStock()).success).toBe(false);
  });

  it("updates existing stock and creates missing stock", async () => {
    prismaMock.stock.upsert.mockResolvedValue({});
    const result = await bulkUpdateStock([
      { variantId: "v-1", qty: 10 },
      { variantId: "v-2", qty: 0 },
    ]);
    expect(result.success).toBe(true);
    expect(prismaMock.stock.upsert).toHaveBeenCalledTimes(2);
    expect(prismaMock.stock.upsert).toHaveBeenCalledWith({
      where: { prodVariantId: "v-2" },
      update: { qty: 0 },
      create: { prodVariantId: "v-2", qty: 0 },
    });
  });

  it.each([-1, 1.5, NaN])("rejects a quantity of %s", async (qty) => {
    const result = await bulkUpdateStock([{ variantId: "v-1", qty }]);
    expect(result.success).toBe(false);
    expect(prismaMock.stock.upsert).not.toHaveBeenCalled();
  });

  it("reports a failed save", async () => {
    prismaMock.stock.upsert.mockRejectedValue(new Error("fail"));
    const result = await bulkUpdateStock([{ variantId: "v-1", qty: 10 }]);
    expect(result.success).toBe(false);
  });
});

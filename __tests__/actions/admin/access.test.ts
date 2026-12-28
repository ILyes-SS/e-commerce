/// <reference types="vite/client" />
import { describe, it, expect, beforeEach, vi } from "vitest";
import prismaMock from "../../mocks/prisma";
import "../../mocks/next-cache";
import { requireAdmin } from "@/lib/auth";

const modules = {
  ...import.meta.glob("../../../actions/admin/*.ts", { eager: true }),
  ...import.meta.glob("../../../actions/stock.ts", { eager: true }),
} as Record<string, Record<string, (...args: unknown[]) => Promise<unknown>>>;

const actions = Object.values(modules).flatMap((m) => Object.entries(m));

describe("Admin actions refuse non-admins", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(requireAdmin).mockRejectedValue(new Error("Forbidden"));
  });

  it("finds the actions", () => expect(actions.length).toBeGreaterThan(40));

  it.each(actions)("%s", async (_name, action) => {
    expect(await action("id", {})).toMatchObject({ success: false });

    const calls = Object.values(prismaMock)
      .flatMap((model) => (typeof model === "object" ? Object.values(model) : []))
      .flatMap((fn) => fn.mock.calls);
    expect(calls).toHaveLength(0);
  });
});

import { describe, it, expect, beforeEach, vi } from "vitest";
import prismaMock from "../mocks/prisma";

// Mock the Supabase session source; test the REAL lib/auth implementation.
const { mockGetUser } = vi.hoisted(() => ({ mockGetUser: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(),
  getUser: mockGetUser,
}));

import {
  requireUser,
  requireAdmin,
  getAdminUser,
  ensureDbUser,
  AuthError,
} from "@/lib/auth";

const authedUser = {
  id: "user-1",
  email: "u@test.com",
  user_metadata: {},
} as never;

describe("auth helpers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prismaMock.user.upsert.mockResolvedValue({
      id: "user-1",
      email: "u@test.com",
      name: "u@test.com",
      role: "USER",
    });
  });

  describe("requireUser", () => {
    it("throws AuthError when unauthenticated", async () => {
      mockGetUser.mockResolvedValue(null);
      await expect(requireUser()).rejects.toBeInstanceOf(AuthError);
    });

    it("provisions the DB row and returns the user when authenticated", async () => {
      mockGetUser.mockResolvedValue(authedUser);
      const user = await requireUser();
      expect(user.id).toBe("user-1");
      expect(prismaMock.user.upsert).toHaveBeenCalled();
    });
  });

  describe("requireAdmin", () => {
    it("throws when unauthenticated", async () => {
      mockGetUser.mockResolvedValue(null);
      await expect(requireAdmin()).rejects.toBeInstanceOf(AuthError);
    });

    it("throws when the user is not an admin", async () => {
      mockGetUser.mockResolvedValue(authedUser);
      prismaMock.user.upsert.mockResolvedValue({ id: "user-1", role: "USER" });
      await expect(requireAdmin()).rejects.toBeInstanceOf(AuthError);
    });

    it("returns the user when they are an admin", async () => {
      mockGetUser.mockResolvedValue(authedUser);
      prismaMock.user.upsert.mockResolvedValue({ id: "user-1", role: "ADMIN" });
      const user = await requireAdmin();
      expect(user.id).toBe("user-1");
    });
  });

  describe("getAdminUser", () => {
    it("returns null for a non-admin instead of throwing", async () => {
      mockGetUser.mockResolvedValue(authedUser);
      prismaMock.user.upsert.mockResolvedValue({ id: "user-1", role: "USER" });
      expect(await getAdminUser()).toBeNull();
    });

    it("returns the user for an admin", async () => {
      mockGetUser.mockResolvedValue(authedUser);
      prismaMock.user.upsert.mockResolvedValue({ id: "user-1", role: "ADMIN" });
      const user = await getAdminUser();
      expect(user?.id).toBe("user-1");
    });
  });

  describe("ensureDbUser", () => {
    it("upserts by id with the name falling back to the email", async () => {
      await ensureDbUser(authedUser);
      expect(prismaMock.user.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: "user-1" },
          create: expect.objectContaining({
            id: "user-1",
            email: "u@test.com",
            name: "u@test.com",
          }),
        })
      );
    });
  });
});

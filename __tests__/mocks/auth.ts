import { vi } from "vitest";

// Default authenticated (admin) user used across server-action tests. Individual
// tests can override behaviour via the exported mocks, e.g.
//   mockGetUser.mockResolvedValueOnce(null) // simulate a guest
export const mockAuthUser = {
  id: "user-1",
  email: "user@test.com",
  user_metadata: { name: "Test User" },
};

export const mockGetUser = vi.fn<() => Promise<typeof mockAuthUser | null>>(
  async () => mockAuthUser
);
export const mockEnsureDbUser = vi.fn(async () => ({
  id: "user-1",
  email: "user@test.com",
  name: "Test User",
  role: "ADMIN",
}));
export const mockRequireUser = vi.fn(async () => mockAuthUser);
export const mockRequireAdmin = vi.fn(async () => mockAuthUser);
export const mockGetAdminUser = vi.fn(async () => mockAuthUser);

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(),
  getUser: mockGetUser,
}));

vi.mock("@/lib/auth", () => ({
  AuthError: class AuthError extends Error {},
  ensureDbUser: mockEnsureDbUser,
  requireUser: mockRequireUser,
  requireAdmin: mockRequireAdmin,
  getAdminUser: mockGetAdminUser,
}));

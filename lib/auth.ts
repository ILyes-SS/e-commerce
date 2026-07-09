import type { User } from "@supabase/supabase-js";
import prisma from "@/lib/prisma";
import { getUser } from "@/lib/supabase/server";
import type { User as DbUser } from "@/app/generated/prisma/client";

/**
 * Thrown when the caller is not authenticated, or lacks the required role.
 * Carries only a generic message so internal details never reach the client.
 */
export class AuthError extends Error {
  constructor(message = "Unauthorized") {
    super(message);
    this.name = "AuthError";
  }
}

/**
 * Provision (or refresh) the Prisma `User` row for an authenticated Supabase
 * user. The Prisma row's `id` is kept equal to the Supabase auth user id so the
 * `Order.customerId` foreign key and role lookups line up. Returns the row, or
 * `null` when the Supabase user has no email (should not happen in practice).
 */
export async function ensureDbUser(user: User): Promise<DbUser | null> {
  const email = user.email;
  if (!email) return null;

  const metadataName =
    typeof user.user_metadata?.name === "string"
      ? user.user_metadata.name.trim()
      : "";
  const name = metadataName || email;

  return prisma.user.upsert({
    where: { id: user.id },
    update: { email, name },
    create: { id: user.id, email, name },
  });
}

/**
 * Return the authenticated Supabase user, provisioning the matching Prisma row.
 * Throws {@link AuthError} when there is no valid session.
 */
export async function requireUser(): Promise<User> {
  const user = await getUser();
  if (!user) throw new AuthError();
  await ensureDbUser(user);
  return user;
}

/**
 * Return the authenticated user only when they have the ADMIN role. Throws
 * {@link AuthError} otherwise. Authoritative check — do not rely on middleware
 * or page routing for authorization of mutations.
 */
export async function requireAdmin(): Promise<User> {
  const user = await getUser();
  if (!user) throw new AuthError();

  const dbUser = await ensureDbUser(user);
  if (!dbUser || dbUser.role !== "ADMIN") throw new AuthError();
  return user;
}

/**
 * Non-throwing admin check for use in server components / layouts where a
 * redirect (rather than an error boundary) is the desired response. Returns the
 * user when they are an admin, otherwise `null`.
 */
export async function getAdminUser(): Promise<User | null> {
  try {
    return await requireAdmin();
  } catch {
    return null;
  }
}

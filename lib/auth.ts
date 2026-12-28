import { cache } from "react";
import prisma from "@/lib/prisma";
import { getUser } from "@/lib/supabase/server";

export const isAdmin = cache(async () => {
  const user = await getUser();
  if (!user?.email) return false;
  const row = await prisma.user.findUnique({
    where: { email: user.email },
    select: { role: true },
  });
  return row?.role === "ADMIN";
});

/** Server actions are public endpoints: every admin action must call this first. */
export async function requireAdmin() {
  if (!(await isAdmin())) throw new Error("Forbidden");
}

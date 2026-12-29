import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { cache } from "react";

/**
 * If using Fluid compute: Don't put this client in a global variable. Always create a new client within each
 * function when using it.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
      },
    }
  );
}

// Cached per request: the header, page and auth checks all ask for the user.
export const getUser = cache(async () => {
  const { auth } = await createClient();

  const userObject = await auth.getUser();

  if (userObject.error) {
    // "Session missing" is just a signed-out visitor, not an error worth logging.
    if (userObject.error.name !== "AuthSessionMissingError") {
      console.error(userObject.error);
    }
    return null;
  }

  return userObject.data.user;
});

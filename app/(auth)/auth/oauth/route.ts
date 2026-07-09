import { NextResponse } from "next/server";
// The client you created from the Server-Side Auth instructions
import { createClient } from "@/lib/supabase/server";
import { ensureDbUser } from "@/lib/auth";

/**
 * Only honour an `X-Forwarded-Host` that matches the configured site host.
 * The header is attacker-controllable, so using it verbatim to build the
 * post-login redirect would allow host-header injection / open redirect.
 */
function resolveRedirectBase(origin: string, forwardedHost: string | null): string {
  if (!forwardedHost) return origin;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (siteUrl) {
    try {
      if (new URL(siteUrl).host === forwardedHost) {
        return `https://${forwardedHost}`;
      }
    } catch {
      // fall through to origin
    }
  }
  // Not on the allowlist — fall back to the request origin.
  return origin;
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  // if "next" is in param, use it as the redirect URL
  let next = searchParams.get("next") ?? "/";
  if (!next.startsWith("/")) {
    // if "next" is not a relative URL, use the default
    next = "/";
  }

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // Provision the Prisma User row so role checks and Order FKs line up.
      if (data.user) {
        try {
          await ensureDbUser(data.user);
        } catch (provisionError) {
          console.error("Failed to provision user:", provisionError);
        }
      }

      const isLocalEnv = process.env.NODE_ENV === "development";
      if (isLocalEnv) {
        // No load balancer locally, so no need to watch for X-Forwarded-Host.
        return NextResponse.redirect(`${origin}${next}`);
      }
      const base = resolveRedirectBase(
        origin,
        request.headers.get("x-forwarded-host")
      );
      return NextResponse.redirect(`${base}${next}`);
    }
  }

  // return the user to an error page with instructions
  return NextResponse.redirect(`${origin}/auth/error`);
}

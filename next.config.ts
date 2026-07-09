import type { NextConfig } from "next";

const dns = require("dns");

// ⚠️ Force IPv4 - this fixes many 'fetch failed' errors in Node 18+
dns.setDefaultResultOrder("ipv4first");

// Content-Security-Policy. Kept functional for Next.js (which relies on inline
// bootstrap scripts) while still locking down framing, plugins, and base URI.
// Combined with escaped JSON-LD output and server-side input validation.
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data: https:",
  "font-src 'self' data:",
  "connect-src 'self' https: wss:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
]
  .join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "upload.wikimedia.org",
        port: "",
        pathname: "/**", // This allows any path on that hostname
      },
      {
        protocol: "https",
        hostname: "crytxsgaywtfzyafcngi.supabase.co",
        port: "",
        pathname: "/**", // This allows any path on that hostname
      },
      {
        protocol: "https",
        hostname: "eduindex.org",
        port: "",
        pathname: "/**", // This allows any path on that hostname
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        port: "",
        pathname: "/**", // This allows any path on that hostname
      },
      {
        protocol: "https",
        hostname: "media.istockphoto.com",
        port: "",
        pathname: "/**", // This allows any path on that hostname
      },
      {
        protocol: "https",
        hostname: "cdn.pixabay.com",
        port: "",
        pathname: "/**", // This allows any path on that hostname
      },
      // You can add other domains here as needed
    ],
  },
};

export default nextConfig;

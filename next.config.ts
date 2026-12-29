import type { NextConfig } from "next";
import dns from "node:dns";
import { IMAGE_HOSTS } from "./lib/images";

// ⚠️ Force IPv4 - this fixes many 'fetch failed' errors in Node 18+
dns.setDefaultResultOrder("ipv4first");

const nextConfig: NextConfig = {
  images: {
    remotePatterns: IMAGE_HOSTS.map((hostname) => ({
      protocol: "https" as const,
      hostname,
    })),
  },
};

export default nextConfig;

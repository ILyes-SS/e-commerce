/** Hosts whose photos Next.js may resize and cache (used by next.config.ts). */
export const IMAGE_HOSTS = [
  "upload.wikimedia.org",
  "crytxsgaywtfzyafcngi.supabase.co",
  "eduindex.org",
  "images.unsplash.com",
  "media.istockphoto.com",
  "cdn.pixabay.com",
];

/** next/image throws on any other host, so those photos must be served as they are. */
export function canOptimize(src: string) {
  if (src.startsWith("/")) return true;
  try {
    const { protocol, hostname } = new URL(src);
    return protocol === "https:" && IMAGE_HOSTS.includes(hostname);
  } catch {
    return false;
  }
}

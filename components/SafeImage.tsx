"use client";
import { useState } from "react";
import Image, { ImageProps } from "next/image";
import { canOptimize } from "@/lib/images";

/**
 * Product photos are links typed in the admin panel, so they can die or live on
 * any host: fall back to the placeholder, and skip resizing for unknown hosts.
 */
const SafeImage = ({ src, alt, ...props }: ImageProps) => {
  const [failedSrc, setFailedSrc] = useState<ImageProps["src"]>();
  const usable =
    src && src !== failedSrc && (typeof src !== "string" || /^(\/|https?:)/.test(src));
  return (
    <Image
      {...props}
      alt={alt}
      src={usable ? src : "/placeholder.png"}
      unoptimized={!!usable && typeof src === "string" && !canOptimize(src)}
      onError={() => setFailedSrc(src)}
    />
  );
};

export default SafeImage;

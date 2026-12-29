"use client";
import { useState } from "react";
import Image, { ImageProps } from "next/image";

/** Product photos are links typed in the admin panel, so they can die: fall back to the placeholder. */
const SafeImage = ({ src, alt, ...props }: ImageProps) => {
  const [failed, setFailed] = useState(false);
  return (
    <Image
      {...props}
      alt={alt}
      src={failed || !src ? "/placeholder.png" : src}
      onError={() => setFailed(true)}
    />
  );
};

export default SafeImage;

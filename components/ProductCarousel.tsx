"use client";
import { useState } from "react";
import SafeImage from "./SafeImage";

const ProductCarousel = ({
  images,
  name,
}: {
  images: string[];
  name: string;
}) => {
  const [active, setActive] = useState(0);
  return (
    <div className="space-y-3">
      <div className="group relative aspect-[4/5] overflow-hidden rounded-lg bg-secondary">
        <SafeImage
          key={images[active]}
          className="animate-in fade-in object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          src={images[active]}
          alt={name}
          fill
          priority
          sizes="(min-width: 1024px) 55vw, 100vw"
        />
      </div>
      {images.length > 1 && (
        <div className="flex gap-3 overflow-x-auto p-0.5">
          {images.map((image, index) => (
            <button
              key={image}
              onClick={() => setActive(index)}
              aria-label={`Show photo ${index + 1}`}
              aria-current={index === active}
              className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-md bg-secondary opacity-60 transition-opacity hover:opacity-100 aria-[current=true]:opacity-100 aria-[current=true]:ring-2 aria-[current=true]:ring-primary"
            >
              <SafeImage
                src={image}
                alt=""
                fill
                sizes="80px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductCarousel;

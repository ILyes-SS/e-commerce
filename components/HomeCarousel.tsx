"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Pause, Play } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Autoplay, EffectFade } from "swiper/modules";
import type { Swiper as SwiperInstance } from "swiper";
import "swiper/css";
import "swiper/css/effect-fade";
import { CarouselSlide } from "@/app/generated/prisma/client";
import { Button } from "./ui/button";

const fallbackSlide = {
  id: "fallback",
  title: "Hoodies",
  imageUrl: "/images/hoodies.jpg",
  linkUrl: "/category/hoodies",
};

const HomeCarousel = ({ slides }: { slides: CarouselSlide[] }) => {
  const items = slides.length > 0 ? slides : [fallbackSlide];
  const [swiper, setSwiper] = useState<SwiperInstance | null>(null);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!swiper || swiper.destroyed) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPlaying(false);
      swiper.autoplay.stop();
    }
  }, [swiper]);

  function togglePlaying() {
    if (playing) swiper?.autoplay.stop();
    else swiper?.autoplay.start();
    setPlaying(!playing);
  }

  return (
    <div className="relative bg-primary text-white">
      <Swiper
        modules={[Autoplay, EffectFade, A11y]}
        effect="fade"
        speed={900}
        rewind
        autoplay={
          items.length > 1 && { delay: 6000, disableOnInteraction: false }
        }
        onSwiper={setSwiper}
        onSlideChange={(s) => setActive(s.activeIndex)}
      >
        {items.map((slide, index) => (
          <SwiperSlide key={slide.id} className="hero-slide">
            <div className="relative h-[78svh] max-h-[820px] min-h-[460px] overflow-hidden">
              <Image
                src={slide.imageUrl}
                alt=""
                fill
                priority={index === 0}
                sizes="100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/10" />
              <div className="hero-copy container absolute inset-x-0 bottom-20 flex flex-col items-start gap-6">
                {slide.title && (
                  <h2 className="text-[clamp(3.5rem,13vw,10rem)] leading-[0.85] font-extrabold tracking-tight">
                    {slide.title}
                  </h2>
                )}
                <Button
                  asChild
                  size="lg"
                  className="h-12 rounded-full bg-white px-8 text-base text-primary hover:bg-white/85"
                >
                  <Link href={slide.linkUrl || "/search"}>
                    Shop {slide.title || "now"}
                  </Link>
                </Button>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {items.length > 1 && (
        <div className="container absolute inset-x-0 bottom-5 z-10 flex items-center gap-3">
          {items.map((slide, index) => (
            <button
              key={slide.id}
              onClick={() => swiper?.slideTo(index)}
              aria-label={`Show slide ${index + 1}`}
              aria-current={index === active}
              className="group h-6 w-16"
            >
              <span className="block h-0.5 overflow-hidden bg-white/40 group-hover:bg-white/70">
                {index === active && (
                  <span
                    className={
                      "block h-full origin-left bg-white" +
                      (playing ? " animate-fill" : "")
                    }
                  />
                )}
              </span>
            </button>
          ))}
          <button
            onClick={togglePlaying}
            aria-label={playing ? "Pause slides" : "Play slides"}
            className="grid size-8 place-items-center"
          >
            {playing ? (
              <Pause className="size-4" />
            ) : (
              <Play className="size-4" />
            )}
          </button>
        </div>
      )}
    </div>
  );
};

export default HomeCarousel;

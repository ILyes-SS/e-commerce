export const dynamic = "force-dynamic";

import CategoriesCards from "@/components/CategoriesCards";
import HomeCarousel from "@/components/HomeCarousel";
import prisma from "@/lib/prisma";
import TrendingProducts from "@/components/TrendingProducts";
import Location from "@/components/Location";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { site } from "@/lib/site";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export default async function Home() {
  const slides = await prisma.carouselSlide.findMany({
    orderBy: {
      sortOrder: "asc",
    },
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.name,
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    contactPoint: {
      "@type": "ContactPoint",
      telephone: site.phone,
      contactType: "customer service",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <h1 className="sr-only">{site.name}: clothes and shoes</h1>
      <HomeCarousel slides={slides} />
      <div className="space-y-24 pt-16">
        <CategoriesCards />
        <TrendingProducts />
        <section className="relative overflow-hidden bg-primary text-white">
          <Image
            src="/images/delivery.jpg"
            alt=""
            fill
            sizes="100vw"
            className="parallax object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/75 to-black/20" />
          <div className="container relative flex min-h-[28rem] flex-col items-start justify-center gap-5 py-16">
            <h2 className="max-w-2xl text-4xl font-extrabold tracking-tight sm:text-6xl">
              Delivered to your wilaya
            </h2>
            <p className="max-w-md text-lg text-white/90">
              Pick your wilaya at checkout and see the exact delivery price
              before you order. No account needed.
            </p>
            <Button
              asChild
              size="lg"
              className="h-12 rounded-full bg-white px-8 text-base text-primary hover:bg-white/85"
            >
              <Link href="/search">Shop all products</Link>
            </Button>
          </div>
        </section>
        <Location />
      </div>
    </>
  );
}

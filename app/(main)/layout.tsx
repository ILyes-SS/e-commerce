import type { Metadata } from "next";
import "../globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { fontVariables } from "@/lib/fonts";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "E-Commerce Store — Quality Products, Best Prices",
    template: "%s | E-Commerce Store",
  },
  description:
    "Shop our curated collection of quality products at competitive prices. Fast delivery and secure checkout.",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "E-Commerce Store",
    title: "E-Commerce Store — Quality Products, Best Prices",
    description:
      "Shop our curated collection of quality products at competitive prices. Fast delivery and secure checkout.",
    images: [{ url: "/images/hoodies.jpg", alt: "E-Commerce Store" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "E-Commerce Store — Quality Products, Best Prices",
    description:
      "Shop our curated collection of quality products at competitive prices.",
    images: ["/images/hoodies.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={fontVariables}>
      <body className="antialiased flex flex-col min-h-screen font-sans">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}

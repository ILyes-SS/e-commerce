import type { Metadata } from "next";
import "../globals.css";
import Image from "next/image";
import Link from "next/link";
import { fontVariables } from "@/lib/fonts";

export const metadata: Metadata = {
  title: "Sign In | E-Commerce Store",
  description:
    "Sign in to your E-Commerce Store account to manage orders, wishlist, and more.",
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={fontVariables}>
      <body className="grid min-h-screen font-sans antialiased lg:grid-cols-2">
        <div className="relative hidden overflow-hidden lg:block">
          <Image
            src="/images/auth.jpg"
            alt=""
            fill
            priority
            sizes="50vw"
            className="animate-in fade-in zoom-in-105 object-cover duration-1000"
          />
        </div>
        <div className="relative">
          <Link
            href="/"
            className="absolute top-6 left-6 z-10 text-sm font-medium underline-offset-4 hover:underline"
          >
            Back to the store
          </Link>
          {children}
        </div>
      </body>
    </html>
  );
}

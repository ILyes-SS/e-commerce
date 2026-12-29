import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container flex min-h-[60svh] flex-col items-start justify-center gap-6">
      <h1 className="text-5xl font-extrabold tracking-tight sm:text-7xl">
        This page isn&apos;t on the rack
      </h1>
      <p className="text-lg text-muted-foreground">
        The product or page you followed has moved or is no longer sold.
      </p>
      <Button asChild size="lg">
        <Link href="/search">See all products</Link>
      </Button>
    </div>
  );
}

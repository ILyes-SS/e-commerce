import type { ReactNode } from "react";
import SafeImage from "@/components/SafeImage";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export const AdminPage = ({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) => (
  <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:py-8">
    <div>
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      <p className="mt-1 text-muted-foreground">{description}</p>
    </div>
    {children}
  </div>
);

/** Headline figures: two per row on a phone, one row on a desktop. */
export const Stats = ({
  items,
}: {
  items: { label: string; value: ReactNode; hint?: string }[];
}) => (
  <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
    {items.map(({ label, value, hint }) => (
      <div key={label} className="min-w-0 rounded-xl border bg-card p-4 sm:p-5">
        <dt className="text-sm text-muted-foreground">{label}</dt>
        <dd className="mt-1 font-heading text-xl font-bold break-words sm:text-3xl">
          {value}
        </dd>
        {hint && (
          <dd className="mt-1 text-xs text-muted-foreground">{hint}</dd>
        )}
      </div>
    ))}
  </dl>
);

export const Thumb = ({ src, className }: { src: string; className?: string }) => (
  <span
    className={cn(
      "relative block size-11 shrink-0 overflow-hidden rounded-md bg-muted",
      className
    )}
  >
    <SafeImage src={src} alt="" fill sizes="128px" className="object-cover" />
  </span>
);

export const VariantLabel = ({
  color,
  size,
  unit,
}: {
  color: string | null;
  size: string | null;
  unit?: string | null;
}) => (
  <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
    {color && (
      <span
        aria-hidden
        className="size-3 shrink-0 rounded-full border border-input"
        style={{ backgroundColor: color }}
      />
    )}
    {[color, size, unit].filter(Boolean).join(" / ") || "Default"}
  </span>
);

export const StockBadge = ({ qty, low }: { qty: number; low: number }) => {
  const [label, style] =
    qty <= 0
      ? ["Out of stock", "border-red-300 bg-red-50 text-red-900"]
      : qty <= low
        ? ["Low", "border-amber-300 bg-amber-50 text-amber-900"]
        : ["In stock", "border-emerald-300 bg-emerald-50 text-emerald-900"];
  return (
    <span
      className={cn(
        "inline-block rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        style
      )}
    >
      {label}
    </span>
  );
};

export const ListSkeleton = () => (
  <div role="status" aria-label="Loading" className="space-y-3">
    <Skeleton className="h-10 w-full sm:w-72" />
    {Array.from({ length: 6 }, (_, i) => (
      <Skeleton key={i} className="h-16 w-full" />
    ))}
  </div>
);

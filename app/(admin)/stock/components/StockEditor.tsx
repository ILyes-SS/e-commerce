"use client";
import { useState, useTransition } from "react";
import { bulkUpdateStock } from "@/actions/stock";
import DataTable from "@/components/admin/DataTable";
import { run } from "@/components/admin/form";
import { Stats, StockBadge, Thumb, VariantLabel } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatPrice } from "@/lib/utils";

type Variant = {
  id: string;
  color: string | null;
  size: string | null;
  unit: string | null;
  price: number;
  stock: { qty: number } | null;
  product: { name: string; image: string; lowStock: number };
};

const qtyOf = (v: Variant) => v.stock?.qty ?? 0;
const isAlert = (v: Variant) => qtyOf(v) <= v.product.lowStock;

export default function StockEditor({
  variants,
  alertsFirst,
}: {
  variants: Variant[];
  alertsFirst: boolean;
}) {
  const [alertsOnly, setAlertsOnly] = useState(alertsFirst);
  // What was typed, by variant. Only these are saved, so sales made meanwhile on other rows are kept.
  const [typed, setTyped] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();

  const changes = variants.flatMap((v) => {
    const value = typed[v.id];
    return value === undefined || value === "" || Number(value) === qtyOf(v)
      ? []
      : [{ variantId: v.id, qty: Number(value) }];
  });
  const valid = changes.every(({ qty }) => Number.isInteger(qty) && qty >= 0);
  const out = variants.filter((v) => qtyOf(v) <= 0).length;
  const alerts = variants.filter(isAlert).length;

  return (
    <form
      noValidate
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (!changes.length || !valid || pending) return;
        startTransition(async () => {
          if (await run(bulkUpdateStock(changes), "Stock saved")) setTyped({});
        });
      }}
    >
      <Stats
        items={[
          { label: "Variants", value: variants.length },
          { label: "In stock", value: variants.length - alerts },
          { label: "Low", value: alerts - out },
          { label: "Out of stock", value: out },
        ]}
      />
      <DataTable
        // A row being edited stays visible even once it is no longer an alert
        rows={alertsOnly ? variants.filter((v) => isAlert(v) || v.id in typed) : variants}
        empty={
          alertsOnly
            ? "Everything is well stocked."
            : "No variants yet. Add them in the catalogue."
        }
        searchText={(v) => [v.product.name, v.color, v.size, v.unit].join(" ")}
        toolbar={
          <label className="flex h-10 cursor-pointer items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              className="size-5 accent-primary"
              checked={alertsOnly}
              onChange={(e) => setAlertsOnly(e.target.checked)}
            />
            Only alerts
          </label>
        }
        columns={[
          {
            label: "Product",
            cell: (v) => (
              <span className="flex items-center gap-3">
                <Thumb src={v.product.image} /> {v.product.name}
              </span>
            ),
          },
          { label: "Variant", cell: (v) => <VariantLabel {...v} /> },
          { label: "Price", cell: (v) => formatPrice(v.price) },
          {
            label: "Status",
            cell: (v) => <StockBadge qty={qtyOf(v)} low={v.product.lowStock} />,
          },
          {
            label: "Quantity",
            cell: (v) => (
              <Input
                type="number"
                inputMode="numeric"
                min="0"
                step="1"
                aria-label={`Quantity of ${v.product.name} ${[v.color, v.size, v.unit].filter(Boolean).join(" ")}`}
                className="h-10 w-24 tabular-nums"
                value={typed[v.id] ?? qtyOf(v)}
                onChange={(e) =>
                  setTyped({ ...typed, [v.id]: e.target.value })
                }
              />
            ),
          },
        ]}
      />
      {changes.length > 0 && (
        <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-primary p-3 pl-5 text-primary-foreground shadow-lg">
          <p role="status" className="text-sm font-medium">
            {valid
              ? `${changes.length} ${changes.length === 1 ? "change" : "changes"} to save`
              : "Quantities must be whole numbers, 0 or more"}
          </p>
          <div className="ml-auto flex gap-2">
            <Button
              type="button"
              variant="ghost"
              className="h-10"
              onClick={() => setTyped({})}
            >
              Discard
            </Button>
            <Button
              type="submit"
              variant="secondary"
              className="h-10"
              disabled={!valid || pending}
            >
              {pending ? "Saving…" : "Save"}
            </Button>
          </div>
        </div>
      )}
    </form>
  );
}

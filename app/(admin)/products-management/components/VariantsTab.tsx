"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import {
  createVariant,
  deleteVariant,
  updateVariant,
} from "@/actions/admin/variants";
import DataTable from "@/components/admin/DataTable";
import {
  Field,
  FormDialog,
  number,
  optional,
  RowActions,
  run,
  SelectField,
  text,
} from "@/components/admin/form";
import { StockBadge, Thumb, VariantLabel } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";

type Variant = {
  id: string;
  price: number;
  compareAtPrice: number | null;
  color: string | null;
  size: string | null;
  unit: string | null;
  prodId: string;
  product: { name: string; image: string; lowStock: number };
  stock: { qty: number } | null;
  _count: { orderItems: number };
};
type Product = { id: string; name: string };

function VariantForm({
  variant,
  products,
  onClose,
}: {
  variant?: Variant;
  products: Product[];
  onClose: () => void;
}) {
  return (
    <FormDialog
      title={variant ? `Edit ${variant.product.name}` : "Add variant"}
      onClose={onClose}
      onSave={(form) => {
        const stockQty = number(form, "stockQty") ?? 0;
        const data = {
          prodId: text(form, "prodId"),
          price: number(form, "price") ?? 0,
          compareAtPrice: number(form, "compareAtPrice"),
          color: optional(form, "color"),
          size: optional(form, "size"),
          unit: optional(form, "unit"),
          // Only send stock that was edited, or a sale made meanwhile would be undone
          stockQty: stockQty === variant?.stock?.qty ? undefined : stockQty,
        };
        return variant
          ? run(updateVariant(variant.id, data), "Variant updated")
          : run(createVariant(data), "Variant added");
      }}
    >
      <SelectField
        label="Product"
        name="prodId"
        required
        wide
        placeholder="Select a product"
        options={products.map(({ id, name }) => ({ id, label: name }))}
        defaultValue={variant?.prodId}
      />
      <Field
        label="Price (DA)"
        name="price"
        type="number"
        min="0.01"
        step="0.01"
        required
        defaultValue={variant?.price}
      />
      <Field
        label="Price before discount"
        name="compareAtPrice"
        type="number"
        min="0"
        step="0.01"
        defaultValue={variant?.compareAtPrice ?? ""}
      />
      <Field
        label="Color"
        name="color"
        placeholder="Black"
        defaultValue={variant?.color ?? ""}
      />
      <Field
        label="Size"
        name="size"
        placeholder="M"
        defaultValue={variant?.size ?? ""}
      />
      <Field
        label="Unit"
        name="unit"
        placeholder="Pack of 6"
        defaultValue={variant?.unit ?? ""}
      />
      <Field
        label="Stock"
        name="stockQty"
        type="number"
        min="0"
        required
        defaultValue={variant?.stock?.qty ?? 0}
      />
    </FormDialog>
  );
}

export default function VariantsTab({
  variants,
  products,
}: {
  variants: Variant[];
  products: Product[];
}) {
  const [editing, setEditing] = useState<Variant | "new">();
  return (
    <>
      <DataTable
        rows={variants}
        empty="No variants yet. Add one so customers can buy a product."
        searchText={(v) =>
          [v.product.name, v.color, v.size, v.unit].join(" ")
        }
        toolbar={
          <Button className="h-10" onClick={() => setEditing("new")}>
            <Plus /> Add variant
          </Button>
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
          {
            label: "Price",
            cell: (v) => (
              <span className="tabular-nums">
                {formatPrice(v.price)}{" "}
                {v.compareAtPrice && (
                  <s className="text-muted-foreground">
                    {formatPrice(v.compareAtPrice)}
                  </s>
                )}
              </span>
            ),
          },
          {
            label: "Stock",
            cell: (v) => (
              <span className="flex items-center gap-2 tabular-nums">
                {v.stock?.qty ?? 0}
                <StockBadge qty={v.stock?.qty ?? 0} low={v.product.lowStock} />
              </span>
            ),
          },
        ]}
        actions={(v) => (
          <RowActions
            name={`this ${v.product.name} variant`}
            onEdit={() => setEditing(v)}
            onDelete={() => run(deleteVariant(v.id), "Variant deleted")}
            blocked={
              v._count.orderItems > 0 &&
              "It is part of an order. Set its stock to 0 instead."
            }
          />
        )}
      />
      {editing && (
        <VariantForm
          variant={editing === "new" ? undefined : editing}
          products={products}
          onClose={() => setEditing(undefined)}
        />
      )}
    </>
  );
}

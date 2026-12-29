"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import { addTrending, removeTrending } from "@/actions/admin/trending";
import DataTable from "@/components/admin/DataTable";
import {
  FormDialog,
  RowActions,
  run,
  SelectField,
  text,
} from "@/components/admin/form";
import { Thumb } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";

type Trending = {
  id: string;
  product: {
    name: string;
    image: string;
    category: { title: string };
    brand: { title: string };
  };
};

export default function TrendingTab({
  trending,
  available,
}: {
  trending: Trending[];
  available: { id: string; name: string }[];
}) {
  const [adding, setAdding] = useState(false);
  return (
    <>
      <DataTable
        rows={trending}
        empty="No top products yet. Add the ones to show on the home page."
        searchText={(t) => `${t.product.name} ${t.product.category.title}`}
        toolbar={
          <Button
            className="h-10"
            disabled={available.length === 0}
            title={
              available.length === 0
                ? "Every product is already in the list"
                : undefined
            }
            onClick={() => setAdding(true)}
          >
            <Plus /> Add product
          </Button>
        }
        columns={[
          {
            label: "Product",
            cell: ({ product }) => (
              <span className="flex items-center gap-3">
                <Thumb src={product.image} /> {product.name}
              </span>
            ),
          },
          { label: "Category", cell: (t) => t.product.category.title },
          { label: "Brand", cell: (t) => t.product.brand.title },
        ]}
        actions={(t) => (
          <RowActions
            name={`${t.product.name} from top products`}
            onDelete={() =>
              run(removeTrending(t.id), "Removed from top products")
            }
          />
        )}
      />
      {adding && (
        <FormDialog
          title="Add to top products"
          onClose={() => setAdding(false)}
          onSave={(form) =>
            run(addTrending(text(form, "prodId")), "Added to top products")
          }
        >
          <SelectField
            label="Product"
            name="prodId"
            required
            wide
            placeholder="Select a product"
            options={available.map(({ id, name }) => ({ id, label: name }))}
          />
        </FormDialog>
      )}
    </>
  );
}

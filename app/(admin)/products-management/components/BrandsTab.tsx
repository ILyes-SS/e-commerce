"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import { createBrand, deleteBrand, updateBrand } from "@/actions/admin/brands";
import DataTable from "@/components/admin/DataTable";
import {
  Field,
  FormDialog,
  RowActions,
  run,
  SelectField,
  text,
} from "@/components/admin/form";
import { Button } from "@/components/ui/button";

type Brand = {
  id: string;
  title: string;
  categoryId: string;
  category: { title: string };
  _count: { products: number };
};

export default function BrandsTab({
  brands,
  categories,
}: {
  brands: Brand[];
  categories: { id: string; title: string }[];
}) {
  const [editing, setEditing] = useState<Brand | "new">();
  const brand = editing === "new" ? undefined : editing;
  return (
    <>
      <DataTable
        rows={brands}
        empty="No brands yet. Add your first one."
        searchText={(b) => `${b.title} ${b.category.title}`}
        toolbar={
          <Button className="h-10" onClick={() => setEditing("new")}>
            <Plus /> Add brand
          </Button>
        }
        columns={[
          { label: "Brand", cell: (b) => b.title },
          { label: "Category", cell: (b) => b.category.title },
          { label: "Products", cell: (b) => b._count.products },
        ]}
        actions={(b) => (
          <RowActions
            name={b.title}
            onEdit={() => setEditing(b)}
            onDelete={() => run(deleteBrand(b.id), "Brand deleted")}
            blocked={b._count.products > 0 && "Delete or move its products first"}
          />
        )}
      />
      {editing && (
        <FormDialog
          title={brand ? `Edit ${brand.title}` : "Add brand"}
          onClose={() => setEditing(undefined)}
          onSave={(form) => {
            const data = {
              title: text(form, "title"),
              categoryId: text(form, "categoryId"),
            };
            return brand
              ? run(updateBrand(brand.id, data), "Brand updated")
              : run(createBrand(data), "Brand added");
          }}
        >
          <Field
            label="Name"
            name="title"
            required
            wide
            defaultValue={brand?.title}
          />
          <SelectField
            label="Category"
            name="categoryId"
            required
            wide
            placeholder="Select a category"
            options={categories.map(({ id, title }) => ({ id, label: title }))}
            defaultValue={brand?.categoryId}
          />
        </FormDialog>
      )}
    </>
  );
}

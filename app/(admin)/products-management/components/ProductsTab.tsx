"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import {
  createProduct,
  deleteProduct,
  updateProduct,
} from "@/actions/admin/products";
import DataTable from "@/components/admin/DataTable";
import {
  Field,
  FormDialog,
  ImageField,
  number,
  RowActions,
  run,
  SelectField,
  slugify,
  text,
  TextareaField,
} from "@/components/admin/form";
import { Thumb } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";

type Product = {
  id: string;
  name: string;
  slug: string;
  image: string;
  description: string;
  weight: number | null;
  dimension: number | null;
  lowStock: number;
  categoryId: string;
  brandId: string;
  category: { title: string };
  brand: { title: string };
  _count: { variants: number };
};
type Option = { id: string; title: string };
type Brand = Option & { categoryId: string };

const toOption = ({ id, title }: Option) => ({ id, label: title });

function ProductForm({
  product,
  categories,
  brands,
  onClose,
}: {
  product?: Product;
  categories: Option[];
  brands: Brand[];
  onClose: () => void;
}) {
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");

  return (
    <FormDialog
      title={product ? `Edit ${product.name}` : "Add product"}
      onClose={onClose}
      onSave={(form) => {
        const data = {
          name: text(form, "name"),
          slug: text(form, "slug"),
          image: text(form, "image"),
          description: text(form, "description"),
          weight: number(form, "weight"),
          dimension: number(form, "dimension"),
          lowStock: number(form, "lowStock") ?? 5,
          categoryId: text(form, "categoryId"),
          brandId: text(form, "brandId"),
        };
        return product
          ? run(updateProduct(product.id, data), "Product updated")
          : run(createProduct(data), "Product added");
      }}
    >
      <Field
        label="Name"
        name="name"
        required
        defaultValue={product?.name}
        // Renaming keeps the slug: changing it would break links to the product
        onChange={(e) => !product && setSlug(slugify(e.target.value))}
      />
      <Field
        label="Slug (page address)"
        name="slug"
        required
        value={slug}
        onChange={(e) => setSlug(e.target.value)}
      />
      <ImageField
        label="Photo link"
        name="image"
        required
        defaultValue={product?.image}
      />
      <TextareaField
        label="Description"
        name="description"
        required
        wide
        rows={4}
        defaultValue={product?.description}
      />
      <SelectField
        label="Category"
        name="categoryId"
        required
        placeholder="Select a category"
        options={categories.map(toOption)}
        value={categoryId}
        onChange={(e) => setCategoryId(e.target.value)}
      />
      <SelectField
        key={categoryId}
        label="Brand"
        name="brandId"
        required
        disabled={!categoryId}
        placeholder={categoryId ? "Select a brand" : "Select a category first"}
        options={brands
          .filter((b) => b.categoryId === categoryId)
          .map(toOption)}
        defaultValue={
          categoryId === product?.categoryId ? product.brandId : ""
        }
      />
      <Field
        label="Weight (kg)"
        name="weight"
        type="number"
        min="0"
        step="any"
        defaultValue={product?.weight ?? ""}
      />
      <Field
        label="Dimension"
        name="dimension"
        type="number"
        min="0"
        step="any"
        defaultValue={product?.dimension ?? ""}
      />
      <Field
        label="Warn me when stock reaches"
        name="lowStock"
        type="number"
        min="0"
        required
        defaultValue={product?.lowStock ?? 5}
      />
    </FormDialog>
  );
}

export default function ProductsTab({
  products,
  categories,
  brands,
}: {
  products: Product[];
  categories: Option[];
  brands: Brand[];
}) {
  const [editing, setEditing] = useState<Product | "new">();
  return (
    <>
      <DataTable
        rows={products}
        empty="No products yet. Add your first one."
        searchText={(p) => `${p.name} ${p.category.title} ${p.brand.title}`}
        toolbar={
          <Button className="h-10" onClick={() => setEditing("new")}>
            <Plus /> Add product
          </Button>
        }
        columns={[
          {
            label: "Product",
            cell: (p) => (
              <span className="flex items-center gap-3">
                <Thumb src={p.image} /> {p.name}
              </span>
            ),
          },
          { label: "Category", cell: (p) => p.category.title },
          { label: "Brand", cell: (p) => p.brand.title },
          { label: "Variants", cell: (p) => p._count.variants },
          { label: "Low stock at", cell: (p) => p.lowStock },
        ]}
        actions={(p) => (
          <RowActions
            name={p.name}
            onEdit={() => setEditing(p)}
            onDelete={() => run(deleteProduct(p.id), "Product deleted")}
            blocked={p._count.variants > 0 && "Delete its variants first"}
          />
        )}
      />
      {editing && (
        <ProductForm
          product={editing === "new" ? undefined : editing}
          categories={categories}
          brands={brands}
          onClose={() => setEditing(undefined)}
        />
      )}
    </>
  );
}

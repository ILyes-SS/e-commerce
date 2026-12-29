"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import {
  createCategory,
  deleteCategory,
  updateCategory,
} from "@/actions/admin/categories";
import DataTable from "@/components/admin/DataTable";
import {
  Field,
  FormDialog,
  ImageField,
  optional,
  RowActions,
  run,
  SelectField,
  slugify,
  text,
} from "@/components/admin/form";
import { Thumb } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";

type Category = {
  id: string;
  title: string;
  slug: string | null;
  image: string | null;
  parentCategoryId: string | null;
  parentCategory: { title: string } | null;
  _count: { products: number; brands: number; subcategories: number };
};

function CategoryForm({
  category,
  categories,
  onClose,
}: {
  category?: Category;
  categories: Category[];
  onClose: () => void;
}) {
  const [slug, setSlug] = useState(
    category?.slug ?? slugify(category?.title ?? "")
  );
  return (
    <FormDialog
      title={category ? `Edit ${category.title}` : "Add category"}
      onClose={onClose}
      onSave={(form) => {
        const data = {
          title: text(form, "title"),
          slug: optional(form, "slug"),
          image: optional(form, "image"),
          parentCategoryId: form.has("parentCategoryId")
            ? optional(form, "parentCategoryId")
            : undefined,
        };
        return category
          ? run(updateCategory(category.id, data), "Category updated")
          : run(createCategory(data), "Category added");
      }}
    >
      <Field
        label="Title"
        name="title"
        required
        defaultValue={category?.title}
        onChange={(e) => !category && setSlug(slugify(e.target.value))}
      />
      <Field
        label="Slug (page address)"
        name="slug"
        required
        value={slug}
        onChange={(e) => setSlug(e.target.value)}
      />
      {category && category._count.subcategories > 0 ? (
        <p className="text-sm text-muted-foreground sm:col-span-2">
          It has subcategories, so it stays a main category.
        </p>
      ) : (
        <SelectField
          label="Inside category"
          name="parentCategoryId"
          wide
          placeholder="None, it is a main category"
          options={categories
            .filter((c) => !c.parentCategoryId && c.id !== category?.id)
            .map(({ id, title }) => ({ id, label: title }))}
          defaultValue={category?.parentCategoryId ?? ""}
        />
      )}
      <ImageField
        label="Photo link"
        name="image"
        defaultValue={category?.image ?? ""}
      />
    </FormDialog>
  );
}

export default function CategoriesTab({
  categories,
}: {
  categories: Category[];
}) {
  const [editing, setEditing] = useState<Category | "new">();
  return (
    <>
      <DataTable
        rows={categories}
        empty="No categories yet. Add your first one."
        searchText={(c) => `${c.title} ${c.parentCategory?.title ?? ""}`}
        toolbar={
          <Button className="h-10" onClick={() => setEditing("new")}>
            <Plus /> Add category
          </Button>
        }
        columns={[
          {
            label: "Category",
            cell: (c) => (
              <span className="flex items-center gap-3">
                <Thumb src={c.image ?? ""} /> {c.title}
              </span>
            ),
          },
          { label: "Inside", cell: (c) => c.parentCategory?.title ?? "–" },
          {
            label: "Page",
            cell: (c) =>
              c.slug ? (
                `/category/${c.slug}`
              ) : (
                <span className="text-amber-800">No slug, so no page</span>
              ),
          },
          { label: "Products", cell: (c) => c._count.products },
        ]}
        actions={(c) => (
          <RowActions
            name={c.title}
            onEdit={() => setEditing(c)}
            onDelete={() => run(deleteCategory(c.id), "Category deleted")}
            blocked={
              Object.values(c._count).some(Boolean) &&
              "Delete or move its products, brands and subcategories first"
            }
          />
        )}
      />
      {editing && (
        <CategoryForm
          category={editing === "new" ? undefined : editing}
          categories={categories}
          onClose={() => setEditing(undefined)}
        />
      )}
    </>
  );
}

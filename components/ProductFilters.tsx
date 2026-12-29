import Form from "next/form";
import Link from "next/link";
import { ListingParams, toList } from "@/lib/products";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Select } from "./ui/select";

/** A plain GET form: the URL holds the filters, so they survive refresh, back and sharing. */
const ProductFilters = ({
  action,
  brands,
  params,
}: {
  action: string;
  brands: string[];
  params: ListingParams;
}) => {
  const selected = toList(params.brands);
  return (
    // The key resets the uncontrolled inputs when the URL changes
    <Form action={action} key={JSON.stringify(params)} className="space-y-6">
      {params.q && <input type="hidden" name="q" value={params.q} />}

      <label className="block space-y-2">
        <span className="text-sm font-semibold">Sort by</span>
        <Select
          name="sort"
          defaultValue={params.sort === "desc" ? "desc" : "asc"}
        >
          <option value="asc">Price, low to high</option>
          <option value="desc">Price, high to low</option>
        </Select>
      </label>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold">Price (DA)</legend>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            name="min"
            min={0}
            step="any"
            placeholder="Min"
            aria-label="Minimum price"
            defaultValue={params.min}
          />
          <Input
            type="number"
            name="max"
            min={0}
            step="any"
            placeholder="Max"
            aria-label="Maximum price"
            defaultValue={params.max}
          />
        </div>
      </fieldset>

      {brands.length > 0 && (
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Brand</legend>
          {brands.map((brand) => (
            <label key={brand} className="flex items-center gap-3 py-1.5">
              <input
                type="checkbox"
                name="brands"
                value={brand}
                defaultChecked={selected.includes(brand)}
                className="size-4 accent-primary"
              />
              {brand}
            </label>
          ))}
        </fieldset>
      )}

      <div className="flex gap-2">
        <Button type="submit" className="flex-1">
          Apply
        </Button>
        <Button asChild variant="ghost">
          <Link
            href={
              params.q ? `${action}?q=${encodeURIComponent(params.q)}` : action
            }
          >
            Reset
          </Link>
        </Button>
      </div>
    </Form>
  );
};

export default ProductFilters;

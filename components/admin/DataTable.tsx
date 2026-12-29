"use client";
import { useDeferredValue, useState, type ReactNode } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export type Column<T> = {
  label: string;
  cell: (row: T) => ReactNode;
};

/**
 * A table when there is room, one card per row when there isn't (container
 * query, so it also adapts to the open sidebar). The first column is the title.
 */
export default function DataTable<T extends { id: string }>({
  rows,
  columns,
  actions,
  searchText,
  toolbar,
  empty,
}: {
  rows: T[];
  columns: Column<T>[];
  actions?: (row: T) => ReactNode;
  searchText?: (row: T) => string;
  toolbar?: ReactNode;
  empty: string;
}) {
  const [search, setSearch] = useState("");
  const words = useDeferredValue(search).toLowerCase().split(/\s+/);
  const shown = searchText
    ? rows.filter((row) => {
        const text = searchText(row).toLowerCase();
        return words.every((word) => text.includes(word));
      })
    : rows;

  return (
    <div className="@container space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        {searchText && (
          <div className="relative min-w-48 flex-1 sm:max-w-80">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              aria-label="Search this list"
              placeholder="Search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 bg-card pl-9"
            />
          </div>
        )}
        <p className="text-sm text-muted-foreground tabular-nums" role="status">
          {shown.length === rows.length
            ? `${rows.length} total`
            : `${shown.length} of ${rows.length}`}
        </p>
        <div className="ml-auto flex items-center gap-2">{toolbar}</div>
      </div>

      {shown.length === 0 ? (
        <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
          {rows.length ? "Nothing matches your search." : empty}
        </p>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-card">
          <table className="w-full text-sm @max-3xl:block">
            <thead className="border-b bg-muted/50 text-left text-muted-foreground @max-3xl:sr-only">
              <tr>
                {columns.map(({ label }) => (
                  <th key={label} className="px-4 py-3 font-medium">
                    {label}
                  </th>
                ))}
                {actions && (
                  <th className="px-4 py-3">
                    <span className="sr-only">Actions</span>
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y @max-3xl:block">
              {shown.map((row) => (
                <tr
                  key={row.id}
                  className="@max-3xl:relative @max-3xl:grid @max-3xl:grid-cols-2 @max-3xl:gap-x-4 @max-3xl:gap-y-3 @max-3xl:p-4"
                >
                  {columns.map(({ label, cell }, i) => (
                    <td
                      key={label}
                      className={cn(
                        "min-w-0 px-4 py-2.5 break-words @max-3xl:p-0",
                        i === 0 && "font-medium @max-3xl:col-span-full",
                        i === 0 && actions && "@max-3xl:pr-24"
                      )}
                    >
                      {i > 0 && (
                        <span className="mb-0.5 block text-xs text-muted-foreground @3xl:hidden">
                          {label}
                        </span>
                      )}
                      {cell(row)}
                    </td>
                  ))}
                  {actions && (
                    <td className="px-2 py-2.5 @max-3xl:absolute @max-3xl:top-3 @max-3xl:right-2 @max-3xl:p-0">
                      <div className="flex justify-end">{actions(row)}</div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

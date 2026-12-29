export const dynamic = "force-dynamic";

import Form from "next/form";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronDown, Search } from "lucide-react";
import prisma from "@/lib/prisma";
import type { OrderStatus, Prisma } from "@/app/generated/prisma/client";
import { isAdmin } from "@/lib/auth";
import { ORDER_STATUS, ORDER_STATUSES, orderRef } from "@/lib/order-status";
import { cn, formatPrice } from "@/lib/utils";
import { AdminPage, Thumb, VariantLabel } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import OrderStatusSelect from "./components/OrderStatusSelect";

const PAGE_SIZE = 20;

type Params = { status?: string; q?: string; page?: string };

function matching(q: string): Prisma.OrderWhereInput {
  if (!q) return {};
  const contains = { contains: q, mode: "insensitive" as const };
  return {
    OR: [
      { name: contains },
      { email: contains },
      { phone: contains },
      { id: { startsWith: q.replace(/^#/, "").toLowerCase() } },
    ],
  };
}

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  // Pages render in parallel with the layout, so its redirect alone would not protect this data.
  if (!(await isAdmin())) redirect("/");

  const params = await searchParams;
  const q = String(params.q ?? "").trim();
  const status = ORDER_STATUSES.find((s) => s === params.status);
  const page = Math.min(Math.max(parseInt(params.page ?? "") || 1, 1), 100_000);
  const where = matching(q);

  const [byStatus, orders] = await Promise.all([
    prisma.order.groupBy({ by: ["status"], where, _count: true }),
    prisma.order.findMany({
      where: { ...where, status },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        total: true,
        status: true,
        wilaya: { select: { name: true } },
        items: {
          select: {
            id: true,
            quantity: true,
            priceAtPurchase: true,
            productVariant: {
              select: {
                color: true,
                size: true,
                unit: true,
                product: { select: { name: true, image: true } },
              },
            },
          },
        },
      },
      orderBy: { id: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);

  const count = (key?: OrderStatus) =>
    byStatus.reduce(
      (sum, s) => sum + (!key || s.status === key ? s._count : 0),
      0
    );
  const pages = Math.max(Math.ceil(count(status) / PAGE_SIZE), 1);
  const href = (next: Params) =>
    `/orders?${new URLSearchParams(
      Object.entries({ q, status, ...next }).filter(
        (entry): entry is [string, string] => !!entry[1]
      )
    )}`;

  return (
    <AdminPage title="Orders" description="Call, prepare and ship orders.">
      <div className="space-y-4">
        <Form action="/orders" className="flex gap-2 sm:max-w-md">
          {status && <input type="hidden" name="status" value={status} />}
          <Input
            key={q}
            type="search"
            name="q"
            defaultValue={q}
            aria-label="Search orders"
            placeholder="Name, phone, email or order number"
            className="h-10 bg-card"
          />
          <Button className="h-10" aria-label="Search">
            <Search />
          </Button>
        </Form>
        <nav
          aria-label="Filter by status"
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0"
        >
          {[undefined, ...ORDER_STATUSES].map((key) => (
            <Link
              key={key ?? "all"}
              href={href({ status: key })}
              prefetch={false}
              aria-current={key === status ? "page" : undefined}
              className={cn(
                "flex h-10 shrink-0 items-center gap-2 rounded-full border bg-card px-4 text-sm font-medium transition-colors hover:bg-accent",
                key === status &&
                  "border-primary bg-primary text-primary-foreground hover:bg-primary"
              )}
            >
              {key && (
                <span
                  aria-hidden
                  className={cn("size-2 rounded-full", ORDER_STATUS[key].dot)}
                />
              )}
              {key ? ORDER_STATUS[key].label : "All"}
              <span className="tabular-nums opacity-70">{count(key)}</span>
            </Link>
          ))}
        </nav>
      </div>

      {orders.length === 0 ? (
        <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
          {q || status || page > 1
            ? "No order matches these filters."
            : "No orders yet."}
        </p>
      ) : (
        <ul className="space-y-3">
          {orders.map((order) => (
            <li key={order.id} className="rounded-xl border bg-card">
              <div className="grid grid-cols-[1fr_auto] items-start gap-x-4 gap-y-3 p-4 sm:grid-cols-[1fr_auto_auto] sm:items-center sm:px-5">
                <div className="min-w-0">
                  <h2 className="font-sans font-semibold break-words">
                    {order.name ?? "Guest"}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {orderRef(order.id)}, {order.wilaya.name}
                  </p>
                </div>
                <p className="text-lg font-bold whitespace-nowrap tabular-nums">
                  {formatPrice(order.total)}
                </p>
                <div className="max-sm:col-span-full">
                  <OrderStatusSelect
                    orderId={order.id}
                    currentStatus={order.status}
                  />
                </div>
                <p className="col-span-full flex flex-wrap gap-x-5 text-sm">
                  <a
                    href={`tel:${order.phone}`}
                    className="py-1 font-medium underline underline-offset-4"
                  >
                    {order.phone}
                  </a>
                  <a
                    href={`mailto:${order.email}`}
                    className="py-1 break-all underline underline-offset-4"
                  >
                    {order.email}
                  </a>
                </p>
              </div>
              <details className="group border-t">
                <summary className="flex list-none items-center gap-2 px-4 py-3 text-sm font-medium sm:px-5 [&::-webkit-details-marker]:hidden">
                  <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
                  {order.items.length}{" "}
                  {order.items.length === 1 ? "item" : "items"}
                </summary>
                <ul className="divide-y border-t px-4 sm:px-5">
                  {order.items.map(({ productVariant, ...item }) => (
                    <li key={item.id} className="flex items-center gap-3 py-3">
                      <Thumb src={productVariant.product.image} />
                      <div className="min-w-0 flex-1">
                        <p className="font-medium">
                          {productVariant.product.name}
                        </p>
                        <VariantLabel {...productVariant} />
                      </div>
                      <div className="shrink-0 text-right text-sm tabular-nums">
                        <p className="font-medium">
                          {formatPrice(item.quantity * item.priceAtPurchase)}
                        </p>
                        <p className="text-muted-foreground">
                          {item.quantity} × {formatPrice(item.priceAtPurchase)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </details>
            </li>
          ))}
        </ul>
      )}

      {pages > 1 && (
        <nav
          aria-label="Pages"
          className="flex items-center justify-center gap-4 text-sm"
        >
          {page > 1 && (
            <Button asChild variant="outline" className="h-10">
              <Link href={href({ page: String(page - 1) })}>Previous</Link>
            </Button>
          )}
          <span className="tabular-nums">
            Page {page} of {pages}
          </span>
          {page < pages && (
            <Button asChild variant="outline" className="h-10">
              <Link href={href({ page: String(page + 1) })}>Next</Link>
            </Button>
          )}
        </nav>
      )}
    </AdminPage>
  );
}

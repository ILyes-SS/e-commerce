export const dynamic = "force-dynamic";

import Link from "next/link";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";
import { ORDER_STATUS, ORDER_STATUSES, orderRef } from "@/lib/order-status";
import { cn, formatPrice } from "@/lib/utils";
import {
  AdminPage,
  Stats,
  StockBadge,
  Thumb,
  VariantLabel,
} from "@/components/admin/ui";

type StockAlert = {
  id: string;
  name: string;
  image: string;
  color: string | null;
  size: string | null;
  unit: string | null;
  qty: number;
  lowStock: number;
  total: number;
};
type BestSeller = { id: string; name: string; image: string; sold: number };

async function getDashboard() {
  const [byStatus, products, pending, stockAlerts, bestSellers] =
    await Promise.all([
      prisma.order.groupBy({
        by: ["status"],
        _count: true,
        _sum: { total: true },
      }),
      prisma.product.count(),
      prisma.order.findMany({
        where: { status: "PENDING" },
        select: {
          id: true,
          name: true,
          total: true,
          wilaya: { select: { name: true } },
          _count: { select: { items: true } },
        },
        orderBy: { id: "desc" },
        take: 6,
      }),
      // Raw SQL: Prisma can't compare a quantity with its product's own low-stock level
      prisma.$queryRaw<StockAlert[]>`
        SELECT v.id, p.name, p.image, v.color, v.size, v.unit, p."lowStock",
               COALESCE(s.qty, 0)::int AS qty, (COUNT(*) OVER ())::int AS total
        FROM "ProductVariant" v
        JOIN "Product" p ON p.id = v."prodId"
        LEFT JOIN "Stock" s ON s."prodVariantId" = v.id
        WHERE COALESCE(s.qty, 0) <= p."lowStock"
        ORDER BY qty, p.name, v.id
        LIMIT 6`,
      prisma.$queryRaw<BestSeller[]>`
        SELECT p.id, p.name, p.image, SUM(i.quantity)::int AS sold
        FROM "OrderProd" i
        JOIN "Order" o ON o.id = i."orderId" AND o.status <> 'CANCELLED'
        JOIN "ProductVariant" v ON v.id = i."prodVariantId"
        JOIN "Product" p ON p.id = v."prodId"
        GROUP BY p.id
        ORDER BY sold DESC, p.name
        LIMIT 5`,
    ]);
  return { byStatus, products, pending, stockAlerts, bestSellers };
}

const Panel = ({
  title,
  href,
  link,
  children,
}: {
  title: string;
  href?: string;
  link?: string;
  children: React.ReactNode;
}) => (
  <section className="min-w-0 rounded-xl border bg-card">
    <div className="flex items-center justify-between gap-4 border-b px-4 py-2 sm:px-5">
      <h2 className="py-2 text-lg font-bold">{title}</h2>
      {href && (
        <Link
          href={href}
          className="shrink-0 py-2 text-sm font-medium underline-offset-4 hover:underline"
        >
          {link}
        </Link>
      )}
    </div>
    {children}
  </section>
);

const Empty = ({ children }: { children: React.ReactNode }) => (
  <p className="px-5 py-10 text-center text-muted-foreground">{children}</p>
);

export default async function DashboardPage() {
  // Pages render in parallel with the layout, so its redirect alone would not protect this data.
  if (!(await isAdmin())) redirect("/");
  const { byStatus, products, pending, stockAlerts, bestSellers } =
    await getDashboard();

  const status = Object.fromEntries(byStatus.map((s) => [s.status, s]));
  const count = (key: string) => status[key]?._count ?? 0;
  const totalOrders = byStatus.reduce((sum, s) => sum + s._count, 0);
  const revenue = byStatus
    .filter((s) => s.status !== "CANCELLED")
    .reduce((sum, s) => sum + (s._sum.total ?? 0), 0);

  return (
    <AdminPage
      title="Dashboard"
      description="What needs your attention, and how the shop is doing."
    >
      <Stats
        items={[
          {
            label: "Revenue",
            value: formatPrice(revenue),
            hint: "With delivery, without cancelled orders",
          },
          { label: "Orders", value: totalOrders, hint: "Since the start" },
          {
            label: "To prepare",
            value: count("PENDING"),
            hint: "Pending orders",
          },
          {
            label: "Stock alerts",
            value: stockAlerts[0]?.total ?? 0,
            hint: `Low or sold out, across ${products} products`,
          },
        ]}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel
          title="Pending orders"
          href="/orders?status=PENDING"
          link="See all"
        >
          {pending.length === 0 ? (
            <Empty>No order is waiting.</Empty>
          ) : (
            <ul className="divide-y">
              {pending.map((order) => (
                <li key={order.id}>
                  <Link
                    href={`/orders?q=${order.id}`}
                    className="flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-muted/60 sm:px-5"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium">
                        {order.name ?? "Guest"}
                      </span>
                      <span className="block truncate text-sm text-muted-foreground">
                        {orderRef(order.id)}, {order.wilaya.name},{" "}
                        {order._count.items}{" "}
                        {order._count.items === 1 ? "item" : "items"}
                      </span>
                    </span>
                    <span className="shrink-0 font-semibold tabular-nums">
                      {formatPrice(order.total)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Stock alerts" href="/stock?show=alerts" link="Restock">
          {stockAlerts.length === 0 ? (
            <Empty>Everything is well stocked.</Empty>
          ) : (
            <ul className="divide-y">
              {stockAlerts.map((variant) => (
                <li
                  key={variant.id}
                  className="flex items-center gap-3 px-4 py-2.5 sm:px-5"
                >
                  <Thumb src={variant.image} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">
                      {variant.name}
                    </span>
                    <VariantLabel {...variant} />
                  </span>
                  <span className="text-sm tabular-nums">
                    {variant.qty > 0 && `${variant.qty} left`}
                  </span>
                  <StockBadge qty={variant.qty} low={variant.lowStock} />
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Best sellers">
          {bestSellers.length === 0 ? (
            <Empty>Sales will show here after the first order.</Empty>
          ) : (
            <ol className="space-y-4 p-4 sm:p-5">
              {bestSellers.map((product) => (
                <li key={product.id} className="flex items-center gap-3">
                  <Thumb src={product.image} />
                  <div className="min-w-0 flex-1">
                    <div className="mb-1.5 flex justify-between gap-4 text-sm">
                      <span className="truncate font-medium">
                        {product.name}
                      </span>
                      <span className="shrink-0 tabular-nums">
                        {product.sold} sold
                      </span>
                    </div>
                    <div
                      aria-hidden
                      className="h-2 rounded-r-[4px] bg-chart-3"
                      style={{
                        width: `${(product.sold / bestSellers[0].sold) * 100}%`,
                      }}
                    />
                  </div>
                </li>
              ))}
            </ol>
          )}
        </Panel>

        <Panel title="Orders by status">
          <ul className="divide-y">
            {ORDER_STATUSES.map((key) => (
              <li key={key}>
                <Link
                  href={`/orders?status=${key}`}
                  className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-muted/60 sm:px-5"
                >
                  <span
                    aria-hidden
                    className={cn("size-2.5 rounded-full", ORDER_STATUS[key].dot)}
                  />
                  {ORDER_STATUS[key].label}
                  <span className="ml-auto font-semibold tabular-nums">
                    {count(key)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </AdminPage>
  );
}

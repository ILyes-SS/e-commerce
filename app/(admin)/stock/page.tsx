import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { getStock } from "@/actions/stock";
import { AdminPage } from "@/components/admin/ui";
import StockEditor from "./components/StockEditor";

export const dynamic = "force-dynamic";

export default async function StockPage({
  searchParams,
}: {
  searchParams: Promise<{ show?: string }>;
}) {
  // Pages render in parallel with the layout, so its redirect alone would not protect this data.
  if (!(await isAdmin())) redirect("/");
  const [{ show }, stock] = await Promise.all([searchParams, getStock()]);
  if (!stock.data) throw new Error(stock.error);

  return (
    <AdminPage
      title="Stock"
      description="Type the new quantities, then save them all at once."
    >
      <StockEditor variants={stock.data} alertsFirst={show === "alerts"} />
    </AdminPage>
  );
}

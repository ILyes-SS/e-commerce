import { redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { getUserOrders } from "@/actions/order";
import OrderHistory from "@/components/OrderHistory";

export const metadata = { title: "Order History", robots: { index: false } };

export default async function HistoryPage() {
  const user = await getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const orders = await getUserOrders(user.id, user.email);

  return (
    <div className="container py-10">
      <h1 className="mb-8 text-5xl font-extrabold tracking-tight sm:text-6xl">Order history</h1>
      <OrderHistory orders={orders} />
    </div>
  );
}

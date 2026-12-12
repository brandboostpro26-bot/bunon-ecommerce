import { createAdminClient } from "@/lib/supabase/admin";
import { OrderManager } from "@/components/admin/OrderManager";

export const instant = false;


export default async function AdminOrdersPage() {
  const db = createAdminClient();
  const { data } = await db
    .from("orders")
    .select("*, order_items(*)")
    .order("created_at", { ascending: false });

  return (
    <div className="max-w-6xl mx-auto">
      <OrderManager orders={(data as never[]) ?? []} />
    </div>
  );
}

import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { Package, FolderTree, ShoppingBag, Plus } from "lucide-react";

export const instant = false;


export default async function AdminDashboardPage() {
  let productCount = 0;
  let categoryCount = 0;
  let orderCount = 0;
  let pendingOrderCount = 0;

  try {
    const db = createAdminClient();
    const [productsRes, categoriesRes, ordersRes, pendingRes] = await Promise.all([
      db.from("products").select("id", { count: "exact", head: true }),
      db.from("categories").select("id", { count: "exact", head: true }),
      db.from("orders").select("id", { count: "exact", head: true }),
      db
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("status", "pending"),
    ]);

    productCount = productsRes.count ?? 0;
    categoryCount = categoriesRes.count ?? 0;
    orderCount = ordersRes.count ?? 0;
    pendingOrderCount = pendingRes.count ?? 0;
  } catch {
    // Graceful fallback if tables are not yet migrated
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">ড্যাশবোর্ড ওভারভিউ</h1>
          <p className="text-sm text-stone-500 mt-1">
            আপনার স্টোরের পণ্য, ক্যাটাগরি, অর্ডার এবং কন্টেন্ট এখান থেকে পরিচালনা করুন।
          </p>
        </div>
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-rose-700 hover:bg-rose-800 text-white text-sm font-medium rounded-xl transition"
        >
          <Plus className="w-4 h-4" />
          নতুন পণ্য যোগ করুন
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-6 rounded-2xl border border-stone-200">
          <div className="flex items-center justify-between">
            <span className="text-sm text-stone-500">মোট পণ্য</span>
            <Package className="w-5 h-5 text-rose-700" />
          </div>
          <p className="text-3xl font-bold mt-3">{productCount}</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-stone-200">
          <div className="flex items-center justify-between">
            <span className="text-sm text-stone-500">ক্যাটাগরি</span>
            <FolderTree className="w-5 h-5 text-amber-600" />
          </div>
          <p className="text-3xl font-bold mt-3">{categoryCount}</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-stone-200">
          <div className="flex items-center justify-between">
            <span className="text-sm text-stone-500">মোট অর্ডার</span>
            <ShoppingBag className="w-5 h-5 text-emerald-600" />
          </div>
          <p className="text-3xl font-bold mt-3">{orderCount}</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-stone-200">
          <div className="flex items-center justify-between">
            <span className="text-sm text-stone-500">পেন্ডিং অর্ডার</span>
            <ShoppingBag className="w-5 h-5 text-blue-600" />
          </div>
          <p className="text-3xl font-bold mt-3">{pendingOrderCount}</p>
        </div>
      </div>
    </div>
  );
}

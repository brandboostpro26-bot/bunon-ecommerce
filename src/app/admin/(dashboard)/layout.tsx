import { Suspense } from "react";
import { connection } from "next/server";
import { requireAdmin } from "@/lib/auth/admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export const instant = false;

async function AdminShell({ children }: { children: React.ReactNode }) {
  await connection();
  const admin = await requireAdmin();

  let newOrderCount = 0;
  try {
    const db = createAdminClient();
    const { count } = await db
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("status", "নতুন অর্ডার");
    newOrderCount = count ?? 0;
  } catch {
    newOrderCount = 0;
  }

  return (
    <div className="min-h-screen flex bg-stone-50 text-stone-900">
      <AdminSidebar adminEmail={admin.email} newOrderCount={newOrderCount} />
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">{children}</main>
    </div>
  );
}

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-stone-50 text-stone-500 text-sm">
          লোড হচ্ছে...
        </div>
      }
    >
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}

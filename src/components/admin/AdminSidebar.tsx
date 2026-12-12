"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingBag,
  Image as ImageIcon,
  LogOut,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";

const NAV_ITEMS = [
  { href: "/admin", label: "ড্যাশবোর্ড", icon: LayoutDashboard },
  { href: "/admin/products", label: "পণ্যসমূহ (Products)", icon: Package },
  { href: "/admin/categories", label: "ক্যাটাগরি", icon: FolderTree },
  { href: "/admin/orders", label: "অর্ডারসমূহ", icon: ShoppingBag },
  { href: "/admin/content", label: "ব্যানার ও কন্টেন্ট", icon: ImageIcon },
];

export function AdminSidebar({
  adminEmail,
  newOrderCount = 0,
}: {
  adminEmail: string;
  newOrderCount?: number;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [liveCount, setLiveCount] = useState(newOrderCount);

  useEffect(() => {
    setLiveCount(newOrderCount);
  }, [newOrderCount]);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel("sidebar-orders-count")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "orders" },
        (payload) => {
          const newOrder = payload.new as { order_number?: string; status?: string };
          if (!newOrder.status || newOrder.status === "নতুন অর্ডার") {
            setLiveCount((c) => c + 1);
          }
          toast.success(`নতুন অর্ডার এসেছে! #${newOrder.order_number || ""}`);
          router.refresh();
        }
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "orders" },
        () => {
          router.refresh();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [router]);

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    toast.success("লগআউট সম্পন্ন হয়েছে");
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <aside className="w-64 bg-white border-r border-stone-200 min-h-screen flex flex-col justify-between shrink-0">
      <div>
        <div className="p-6 border-b border-stone-200">
          <Link href="/admin" className="text-xl font-bold text-rose-800 block">
            বুনন অ্যাডমিন
          </Link>
          <p className="text-xs text-stone-500 mt-1 truncate">{adminEmail}</p>
        </div>

        <nav className="p-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? "bg-rose-50 text-rose-800"
                    : "text-stone-600 hover:bg-stone-50 hover:text-stone-900"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </span>
                {item.href === "/admin/orders" && (
                  <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-rose-700 text-white">
                    {liveCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-stone-200 space-y-2">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm text-stone-600 hover:bg-stone-50 transition"
        >
          <ExternalLink className="w-4 h-4" />
          স্টোরফ্রন্ট দেখুন
        </Link>
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm text-rose-700 hover:bg-rose-50 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          লগআউট
        </button>
      </div>
    </aside>
  );
}

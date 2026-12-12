"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { updateOrderStatusAction } from "@/app/actions/admin";
import { toast } from "sonner";
import { Eye, X } from "lucide-react";

interface OrderLineItem {
  id: string;
  product_name_bn: string;
  quantity: number;
  unit_price: number;
  line_total: number;
}

interface OrderItem {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  customer_email?: string | null;
  division?: string | null;
  district?: string | null;
  upazila?: string | null;
  full_address: string;
  customer_note?: string | null;
  subtotal?: number;
  delivery_charge?: number;
  total_amount: number;
  status: string;
  created_at: string;
  order_items?: OrderLineItem[];
}

const STATUS_OPTIONS = [
  { value: "নতুন অর্ডার", label: "নতুন অর্ডার" },
  { value: "নিশ্চিত করা হয়েছে", label: "নিশ্চিত করা হয়েছে" },
  { value: "প্রসেসিং", label: "প্রসেসিং" },
  { value: "পাঠানো হয়েছে", label: "পাঠানো হয়েছে" },
  { value: "ডেলিভারি সম্পন্ন", label: "ডেলিভারি সম্পন্ন" },
  { value: "বাতিল", label: "বাতিল" },
];

export function OrderManager({ orders }: { orders: OrderItem[] }) {
  const router = useRouter();
  const [selectedOrder, setSelectedOrder] = useState<OrderItem | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filteredOrders =
    statusFilter === "all"
      ? orders
      : orders.filter((order) => order.status === statusFilter);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel("admin-orders-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "orders" },
        (payload) => {
          const newOrder = payload.new as { order_number?: string; customer_name?: string };
          toast.success(
            `নতুন অর্ডার এসেছে! #${newOrder.order_number || ""} (${newOrder.customer_name || ""})`
          );
          router.refresh();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [router]);

  async function handleStatusChange(id: string, status: string) {
    const res = await updateOrderStatusAction(id, status);
    if (res.success) {
      toast.success("অর্ডার স্ট্যাটাস আপডেট হয়েছে");
      router.refresh();
    } else {
      toast.error(res.error || "আপডেট করা যায়নি");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">অর্ডারসমূহ</h1>
        <p className="text-sm text-stone-500 mt-1">
          কাস্টমারের অর্ডার দেখুন, বিস্তারিত জানুন এবং স্ট্যাটাস পরিবর্তন করুন।
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setStatusFilter("all")}
          className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
            statusFilter === "all"
              ? "bg-rose-700 text-white"
              : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
          }`}
        >
          সকল ({orders.length})
        </button>
        {STATUS_OPTIONS.map((opt) => {
          const count = orders.filter((o) => o.status === opt.value).length;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => setStatusFilter(opt.value)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                statusFilter === opt.value
                  ? "bg-rose-700 text-white"
                  : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
              }`}
            >
              {opt.label} ({count})
            </button>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-stone-50 border-b border-stone-200 text-stone-600">
              <tr>
                <th className="px-5 py-3.5 font-medium">অর্ডার নং</th>
                <th className="px-5 py-3.5 font-medium">কাস্টমার</th>
                <th className="px-5 py-3.5 font-medium">ফোন</th>
                <th className="px-5 py-3.5 font-medium">মোট</th>
                <th className="px-5 py-3.5 font-medium">স্ট্যাটাস</th>
                <th className="px-5 py-3.5 font-medium text-right">বিস্তারিত</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-stone-500">
                    এই স্ট্যাটাসে কোনো অর্ডার পাওয়া যায়নি।
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-stone-50/50">
                    <td className="px-5 py-3.5 font-medium text-stone-900">
                      #{order.order_number}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-stone-900">{order.customer_name}</p>
                      <p className="text-xs text-stone-500 truncate max-w-xs">
                        {order.full_address}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-stone-600">
                      {order.customer_phone}
                    </td>
                    <td className="px-5 py-3.5 font-medium">৳{order.total_amount}</td>
                    <td className="px-5 py-3.5">
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        className="px-3 py-1.5 rounded-lg border border-stone-300 text-xs bg-white"
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg transition cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        দেখুন
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <div>
                <h2 className="text-lg font-bold text-stone-900">
                  অর্ডার #{selectedOrder.order_number}
                </h2>
                <p className="text-xs text-stone-500">
                  {new Date(selectedOrder.created_at).toLocaleString("bn-BD")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-1.5 text-stone-500 hover:bg-stone-100 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-sm">
              <p>
                <span className="font-medium text-stone-700">নাম:</span>{" "}
                {selectedOrder.customer_name}
              </p>
              <p>
                <span className="font-medium text-stone-700">ফোন:</span>{" "}
                {selectedOrder.customer_phone}
              </p>
              <p>
                <span className="font-medium text-stone-700">ঠিকানা:</span>{" "}
                {selectedOrder.full_address}
                {selectedOrder.upazila ? `, ${selectedOrder.upazila}` : ""}
                {selectedOrder.district ? `, ${selectedOrder.district}` : ""}
              </p>
              {selectedOrder.customer_note && (
                <p>
                  <span className="font-medium text-stone-700">নোট:</span>{" "}
                  {selectedOrder.customer_note}
                </p>
              )}
            </div>

            <div className="border-t border-stone-200 pt-4 space-y-2">
              <h3 className="text-sm font-semibold text-stone-900">অর্ডারকৃত পণ্যসমূহ</h3>
              {selectedOrder.order_items && selectedOrder.order_items.length > 0 ? (
                <div className="divide-y divide-stone-100 text-sm">
                  {selectedOrder.order_items.map((item) => (
                    <div key={item.id} className="py-2 flex justify-between gap-2">
                      <span>
                        {item.product_name_bn} × {item.quantity}
                      </span>
                      <span className="font-medium">৳{item.line_total}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-stone-500">পণ্যের তালিকা পাওয়া যায়নি।</p>
              )}
            </div>

            <div className="border-t border-stone-200 pt-4 space-y-1 text-sm">
              {selectedOrder.subtotal !== undefined && (
                <div className="flex justify-between text-stone-600">
                  <span>সাবটোটাল</span>
                  <span>৳{selectedOrder.subtotal}</span>
                </div>
              )}
              {selectedOrder.delivery_charge !== undefined && (
                <div className="flex justify-between text-stone-600">
                  <span>ডেলিভারি চার্জ</span>
                  <span>৳{selectedOrder.delivery_charge}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-base text-stone-900 pt-1">
                <span>সর্বমোট</span>
                <span>৳{selectedOrder.total_amount}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

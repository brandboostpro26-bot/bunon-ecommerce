import { Suspense } from "react";
import Link from "next/link";
import { CheckCircle2, ShoppingBag, Truck } from "lucide-react";
import { StorefrontHeader } from "@/components/storefront/header";
import { StorefrontFooter } from "@/components/storefront/footer";
import { CopyOrderButton } from "@/components/storefront/copy-order-button";
import { AutoWhatsAppRedirect } from "@/components/storefront/auto-whatsapp-redirect";
import { Button } from "@/components/ui/button";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStoreSettings, isSupabaseConfigured } from "@/lib/data/storefront";
import { formatBanglaDate, formatTaka, toBengaliDigits } from "@/lib/format";
import type { Order, OrderItem } from "@/types/database";

async function getVerifiedOrder(orderNumber?: string, token?: string) {
  if (
    !orderNumber ||
    !token ||
    !isSupabaseConfigured() ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return null;
  }

  try {
    const adminDb = createAdminClient();
    const { data, error } = await adminDb
      .from("orders")
      .select("*, order_items(*)")
      .eq("order_number", orderNumber)
      .eq("confirmation_token", token)
      .maybeSingle();

    if (error || !data) return null;

    return {
      ...(data as unknown as Order),
      subtotal: Number(data.subtotal),
      delivery_charge: Number(data.delivery_charge),
      total_amount: Number(data.total_amount),
      items: ((data.order_items as OrderItem[]) ?? []).map((item) => ({
        ...item,
        unit_price: Number(item.unit_price),
        line_total: Number(item.line_total),
      })),
    };
  } catch {
    return null;
  }
}

async function OrderSuccessContent({
  searchParams,
}: {
  searchParams: Promise<{ order?: string; token?: string }>;
}) {
  const { order: orderNumber, token } = await searchParams;
  const [{ settings }, order] = await Promise.all([
    getStoreSettings(),
    getVerifiedOrder(orderNumber, token),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <StorefrontHeader settings={settings} />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        {!order ? (
          <div className="rounded-2xl border border-[#e6dcd0] bg-white p-8 text-center">
            <h1 className="text-2xl font-bold text-neutral-900">
              অর্ডার তথ্য পাওয়া যায়নি
            </h1>
            <p className="mt-2 text-sm text-neutral-600">
              সঠিক অর্ডার কনফার্মেশন লিংক ছাড়া অর্ডারের তথ্য দেখা সম্ভব নয়।
            </p>
            <Button
              render={<Link href="/shop" />}
              nativeButton={false}
              className="mt-6 bg-[#6b1d2f] text-white hover:bg-[#581525]"
            >
              সকল শাড়ি দেখুন
            </Button>
          </div>
        ) : (
          <div className="space-y-6 rounded-2xl border border-[#e6dcd0] bg-white p-6 sm:p-10">
            <div className="flex flex-col items-center text-center">
              <div className="flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="size-8" />
              </div>
              <h1 className="mt-4 text-2xl font-bold text-[#1a1615] sm:text-3xl">
                ধন্যবাদ! আপনার অর্ডার সফলভাবে গ্রহণ করা হয়েছে
              </h1>
              <p className="mt-2 text-sm text-neutral-600">
                আমাদের টিম খুব শীঘ্রই আপনার সাথে যোগাযোগ করে অর্ডারটি নিশ্চিত
                করবে।
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-3 rounded-xl border border-[#e6dcd0] bg-[#faf7f2] px-5 py-3">
                <div>
                  <span className="text-xs text-neutral-500">অর্ডার নম্বর:</span>
                  <p className="font-mono text-lg font-bold text-[#6b1d2f]">
                    {order.order_number}
                  </p>
                </div>
                <CopyOrderButton orderNumber={order.order_number} />
              </div>
            </div>

            {/* Customer & Delivery Summary */}
            <div className="grid gap-4 border-y border-[#f0e7db] py-6 sm:grid-cols-2">
              <div className="space-y-1.5 text-sm">
                <h2 className="font-semibold text-neutral-900">
                  গ্রাহক ও ডেলিভারি তথ্য
                </h2>
                <p className="text-neutral-700">{order.customer_name}</p>
                <p className="font-mono text-neutral-700">
                  {order.customer_phone}
                </p>
                <p className="text-neutral-600">{order.full_address}</p>
                {[order.upazila, order.district, order.division]
                  .filter(Boolean)
                  .length > 0 ? (
                  <p className="text-neutral-600">
                    {[order.upazila, order.district, order.division]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5 text-sm">
                <h2 className="font-semibold text-neutral-900">
                  পেমেন্ট ও স্ট্যাটাস
                </h2>
                <p className="flex items-center gap-1.5 text-neutral-700">
                  <Truck className="size-4 text-[#6b1d2f]" />
                  ক্যাশ অন ডেলিভারি (COD) — পণ্য হাতে পেয়ে মূল্য পরিশোধ করুন
                </p>
                <p className="text-neutral-600">
                  তারিখ: {formatBanglaDate(order.created_at)}
                </p>
                <p className="text-neutral-600">অবস্থা: {order.status}</p>
              </div>
            </div>

            {/* Items */}
            <div className="space-y-3">
              <h2 className="font-semibold text-neutral-900">
                অর্ডারকৃত শাড়িসমূহ
              </h2>
              <div className="divide-y divide-[#f0e7db] rounded-xl border border-[#f0e7db] px-4">
                {(order.items ?? []).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-neutral-900">
                        {item.product_name_snapshot}
                      </p>
                      <p className="text-xs text-neutral-500">
                        {formatTaka(item.unit_price)} ×{" "}
                        {toBengaliDigits(item.quantity)}
                      </p>
                    </div>
                    <span className="font-semibold text-neutral-900">
                      {formatTaka(item.line_total)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Totals */}
            <div className="space-y-2 rounded-xl bg-[#faf7f2] p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-neutral-600">সাবটোটাল</span>
                <span>{formatTaka(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">ডেলিভারি চার্জ</span>
                <span>{formatTaka(order.delivery_charge)}</span>
              </div>
              <div className="flex justify-between border-t border-[#e6dcd0] pt-2 text-base font-bold text-[#6b1d2f]">
                <span>সর্বমোট পরিশোধযোগ্য</span>
                <span>{formatTaka(order.total_amount)}</span>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <AutoWhatsAppRedirect
                whatsappUrl={`https://wa.me/8801540163563?text=${encodeURIComponent(
                  `নতুন অর্ডার: #${order.order_number}\nনাম: ${order.customer_name}\nফোন: ${order.customer_phone}\nঠিকানা: ${order.full_address}\nমোট: ৳${order.total_amount}`
                )}`}
              />
              <Button
                render={
                  <a
                    href={`https://wa.me/8801540163563?text=${encodeURIComponent(
                      `নতুন অর্ডার: #${order.order_number}\nনাম: ${order.customer_name}\nফোন: ${order.customer_phone}\nঠিকানা: ${order.full_address}\nমোট: ৳${order.total_amount}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                }
                nativeButton={false}
                className="bg-emerald-600 text-white hover:bg-emerald-700 px-6 py-3.5 text-base font-semibold h-auto"
              >
                দ্রুত ডেলিভারি পেতে WhatsApp-এ কথা বলুন
              </Button>
              <Button
                render={<Link href="/shop" />}
                nativeButton={false}
                className="bg-[#6b1d2f] text-white hover:bg-[#581525]"
              >
                <ShoppingBag className="size-4" />
                আরও শাড়ি দেখুন
              </Button>
              <Button
                variant="outline"
                render={<Link href="/" />}
                nativeButton={false}
              >
                হোমে ফিরে যান
              </Button>
            </div>
          </div>
        )}
      </main>

      <StorefrontFooter settings={settings} />
    </div>
  );
}

export default function OrderSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string; token?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#faf7f2] text-sm text-neutral-600">
          অর্ডার কনফার্মেশন লোড হচ্ছে...
        </div>
      }
    >
      <OrderSuccessContent searchParams={searchParams} />
    </Suspense>
  );
}


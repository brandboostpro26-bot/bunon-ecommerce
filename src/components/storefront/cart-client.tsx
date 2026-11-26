"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { Button } from "@/components/ui/button";
import { formatTaka, toBengaliDigits } from "@/lib/format";
import type { StoreSettings } from "@/types/database";

export function CartClient({ settings }: { settings: StoreSettings }) {
  const { items, isHydrated, subtotal, updateQuantity, removeItem } = useCart();

  if (!isHydrated) {
    return (
      <div className="rounded-2xl border border-[#e6dcd0] bg-white p-12 text-center text-neutral-500">
        কার্ট লোড হচ্ছে...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#dfd2c3] bg-white px-6 py-16 text-center">
        <ShoppingBag className="mx-auto size-12 text-[#6b1d2f]/40" />
        <h2 className="mt-4 text-xl font-semibold text-neutral-900">
          আপনার কার্ট বর্তমানে খালি
        </h2>
        <p className="mt-1 text-sm text-neutral-500">
          আপনার পছন্দের শাড়ি বেছে নিতে আমাদের কালেকশন দেখুন।
        </p>
        <Button
          size="lg"
          render={<Link href="/shop" />}
          nativeButton={false}
          className="mt-6 bg-[#6b1d2f] text-white hover:bg-[#581525]"
        >
          কেনাকাটা শুরু করুন
        </Button>
      </div>
    );
  }

  const estimatedDelivery = settings.default_delivery_charge;
  const estimatedTotal = subtotal + estimatedDelivery;

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Cart Items */}
      <div className="space-y-4 lg:col-span-8">
        {items.map((item) => (
          <div
            key={item.productId}
            className="flex gap-4 rounded-2xl border border-[#e6dcd0] bg-white p-4 sm:gap-5"
          >
            <Link
              href={`/product/${item.slug}`}
              className="relative aspect-[3/4] w-24 shrink-0 overflow-hidden rounded-lg bg-[#f4ede2]"
            >
              <Image
                src={item.imageUrl}
                alt={item.name_bn}
                fill
                sizes="96px"
                className="object-cover"
              />
            </Link>

            <div className="flex flex-1 flex-col justify-between gap-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Link
                    href={`/product/${item.slug}`}
                    className="text-base font-semibold text-neutral-900 hover:text-[#6b1d2f]"
                  >
                    {item.name_bn}
                  </Link>
                  <p className="mt-1 text-sm font-medium text-[#6b1d2f]">
                    একক মূল্য: {formatTaka(item.unitPrice)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.productId)}
                  className="rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                  aria-label="পণ্য সরান"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center rounded-lg border border-[#dfd2c3]">
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(item.productId, item.quantity - 1)
                    }
                    className="px-2.5 py-1.5 text-neutral-700 hover:bg-[#faf7f2]"
                    aria-label="পরিমাণ কমান"
                  >
                    <Minus className="size-3.5" />
                  </button>
                  <span className="min-w-8 text-center text-sm font-semibold">
                    {toBengaliDigits(item.quantity)}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(item.productId, item.quantity + 1)
                    }
                    className="px-2.5 py-1.5 text-neutral-700 hover:bg-[#faf7f2]"
                    aria-label="পরিমাণ বাড়ান"
                  >
                    <Plus className="size-3.5" />
                  </button>
                </div>

                <p className="text-base font-bold text-neutral-900">
                  {formatTaka(item.unitPrice * item.quantity)}
                </p>
              </div>
            </div>
          </div>
        ))}

        <div className="pt-2">
          <Button
            variant="outline"
            render={<Link href="/shop" />}
            nativeButton={false}
          >
            কেনাকাটা চালিয়ে যান
          </Button>
        </div>
      </div>

      {/* Summary */}
      <div className="lg:col-span-4">
        <div className="sticky top-24 space-y-4 rounded-2xl border border-[#e6dcd0] bg-white p-6">
          <h2 className="text-lg font-bold text-neutral-900">অর্ডার সারাংশ</h2>
          <div className="space-y-2.5 border-y border-[#f0e7db] py-4 text-sm">
            <div className="flex justify-between">
              <span className="text-neutral-600">সাবটোটাল</span>
              <span className="font-semibold">{formatTaka(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">আনুমানিক ডেলিভারি চার্জ</span>
              <span className="font-semibold">
                {formatTaka(estimatedDelivery)}
              </span>
            </div>
            <p className="text-xs text-neutral-500">
              ঢাকার ভেতরে {formatTaka(settings.inside_dhaka_charge)} ও ঢাকার বাইরে{" "}
              {formatTaka(settings.outside_dhaka_charge)} (চেকআউটে নির্ধারিত হবে)।
            </p>
          </div>
          <div className="flex justify-between text-base font-bold text-neutral-900">
            <span>সর্বমোট</span>
            <span className="text-[#6b1d2f]">{formatTaka(estimatedTotal)}</span>
          </div>
          <Button
            size="lg"
            render={<Link href="/checkout" />}
            nativeButton={false}
            className="h-12 w-full bg-[#6b1d2f] text-base text-white hover:bg-[#581525]"
          >
            চেকআউটে যান
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}


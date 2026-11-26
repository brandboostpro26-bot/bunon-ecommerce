"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, ShieldCheck, Truck } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/providers/cart-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  formatTaka,
  isValidBangladeshPhone,
  toBengaliDigits,
} from "@/lib/format";
import type { DeliveryZone, StoreSettings } from "@/types/database";

export function CheckoutClient({ settings }: { settings: StoreSettings }) {
  const router = useRouter();
  const { items, isHydrated, subtotal, clearCart } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [fullAddress, setFullAddress] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [division, setDivision] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [customerNote, setCustomerNote] = useState("");
  const [deliveryZone, setDeliveryZone] =
    useState<DeliveryZone>("inside_dhaka");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const deliveryCharge =
    deliveryZone === "inside_dhaka"
      ? settings.inside_dhaka_charge
      : settings.outside_dhaka_charge;
  const totalAmount = subtotal + deliveryCharge;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);

    if (items.length === 0) {
      setErrorMessage("আপনার কার্ট খালি। আগে অন্তত একটি শাড়ি যোগ করুন।");
      return;
    }

    if (!customerName.trim()) {
      setErrorMessage("অনুগ্রহ করে গ্রাহকের নাম লিখুন।");
      return;
    }

    if (!isValidBangladeshPhone(customerPhone)) {
      setErrorMessage(
        "অনুগ্রহ করে সঠিক বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।"
      );
      return;
    }

    if (!fullAddress.trim() || fullAddress.trim().length < 6) {
      setErrorMessage("অনুগ্রহ করে সম্পূর্ণ ডেলিভারি ঠিকানা লিখুন।");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail,
          division,
          district,
          upazila,
          fullAddress,
          customerNote,
          deliveryZone,
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        const msg =
          payload?.error || "অর্ডার সম্পন্ন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।";
        setErrorMessage(msg);
        toast.error(msg);
        return;
      }

      clearCart();
      toast.success("আপনার অর্ডারটি সফলভাবে গ্রহণ করা হয়েছে!");
      router.push(
        `/order-success?order=${encodeURIComponent(
          payload.orderNumber
        )}&token=${encodeURIComponent(payload.confirmationToken)}`
      );
    } catch {
      const msg = "সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে। একটু পর আবার চেষ্টা করুন।";
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  if (!isHydrated) {
    return (
      <div className="rounded-2xl border border-[#e6dcd0] bg-white p-12 text-center text-neutral-500">
        চেকআউট লোড হচ্ছে...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#dfd2c3] bg-white px-6 py-16 text-center">
        <h2 className="text-xl font-semibold text-neutral-900">
          চেকআউটের জন্য আপনার কার্টে কোনো শাড়ি নেই
        </h2>
        <Button
          size="lg"
          render={<Link href="/shop" />}
          nativeButton={false}
          className="mt-6 bg-[#6b1d2f] text-white hover:bg-[#581525]"
        >
          শাড়ি দেখুন
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12">
      {/* Customer & Delivery Form */}
      <div className="space-y-6 lg:col-span-7">
        <div className="rounded-2xl border border-[#e6dcd0] bg-white p-6">
          <h2 className="text-lg font-bold text-neutral-900">
            ডেলিভারি তথ্য (কোনো অ্যাকাউন্ট প্রয়োজন নেই)
          </h2>
          <p className="mt-1 text-xs text-neutral-500">
            তারকা (*) চিহ্নিত ঘরগুলো পূরণ করা বাধ্যতামূলক।
          </p>

          {errorMessage ? (
            <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {errorMessage}
            </div>
          ) : null}

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="customerName">গ্রাহকের নাম *</Label>
              <Input
                id="customerName"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="আপনার পূর্ণ নাম লিখুন"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="customerPhone">মোবাইল নম্বর *</Label>
              <Input
                id="customerPhone"
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="017XXXXXXXX"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="customerEmail">ইমেইল (ঐচ্ছিক)</Label>
              <Input
                id="customerEmail"
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="name@example.com"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="fullAddress">সম্পূর্ণ ঠিকানা *</Label>
              <Textarea
                id="fullAddress"
                required
                rows={3}
                value={fullAddress}
                onChange={(e) => setFullAddress(e.target.value)}
                placeholder="বাসা/হোল্ডিং নম্বর, রোড, এলাকা লিখুন"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="division">বিভাগ (ঐচ্ছিক)</Label>
              <Input
                id="division"
                value={division}
                onChange={(e) => setDivision(e.target.value)}
                placeholder="যেমন: ঢাকা"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="district">জেলা (ঐচ্ছিক)</Label>
              <Input
                id="district"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="যেমন: ঢাকা"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="upazila">থানা / উপজেলা (ঐচ্ছিক)</Label>
              <Input
                id="upazila"
                value={upazila}
                onChange={(e) => setUpazila(e.target.value)}
                placeholder="যেমন: ধানমন্ডি"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="customerNote">অর্ডার সংক্রান্ত নোট (ঐচ্ছিক)</Label>
              <Textarea
                id="customerNote"
                rows={2}
                value={customerNote}
                onChange={(e) => setCustomerNote(e.target.value)}
                placeholder="ডেলিভারি সময় বা বিশেষ কোনো নির্দেশনা থাকলে লিখুন"
              />
            </div>
          </div>
        </div>

        {/* Delivery Zone Selection */}
        <div className="rounded-2xl border border-[#e6dcd0] bg-white p-6">
          <h3 className="text-base font-bold text-neutral-900">
            ডেলিভারি এলাকা নির্বাচন করুন
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setDeliveryZone("inside_dhaka")}
              className={`flex items-center justify-between rounded-xl border p-4 text-left transition-all ${
                deliveryZone === "inside_dhaka"
                  ? "border-[#6b1d2f] bg-[#faf7f2] ring-1 ring-[#6b1d2f]"
                  : "border-[#e6dcd0] hover:border-neutral-400"
              }`}
            >
              <div>
                <p className="text-sm font-semibold text-neutral-900">
                  ঢাকার ভেতরে
                </p>
                <p className="text-xs text-neutral-500">১–২ কার্যদিবস</p>
              </div>
              <span className="font-bold text-[#6b1d2f]">
                {formatTaka(settings.inside_dhaka_charge)}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setDeliveryZone("outside_dhaka")}
              className={`flex items-center justify-between rounded-xl border p-4 text-left transition-all ${
                deliveryZone === "outside_dhaka"
                  ? "border-[#6b1d2f] bg-[#faf7f2] ring-1 ring-[#6b1d2f]"
                  : "border-[#e6dcd0] hover:border-neutral-400"
              }`}
            >
              <div>
                <p className="text-sm font-semibold text-neutral-900">
                  ঢাকার বাইরে (সারা দেশ)
                </p>
                <p className="text-xs text-neutral-500">২–৪ কার্যদিবস</p>
              </div>
              <span className="font-bold text-[#6b1d2f]">
                {formatTaka(settings.outside_dhaka_charge)}
              </span>
            </button>
          </div>
        </div>

        {/* COD Payment Info */}
        <div className="rounded-2xl border border-[#6b1d2f]/25 bg-[#faf7f2] p-5">
          <div className="flex items-start gap-3">
            <Truck className="mt-0.5 size-5 shrink-0 text-[#6b1d2f]" />
            <div>
              <p className="font-semibold text-neutral-900">
                ক্যাশ অন ডেলিভারি (Cash on Delivery)
              </p>
              <p className="mt-1 text-sm text-neutral-700">
                পণ্য হাতে পেয়ে মূল্য পরিশোধ করুন।
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Order Summary */}
      <div className="lg:col-span-5">
        <div className="sticky top-24 space-y-5 rounded-2xl border border-[#e6dcd0] bg-white p-6">
          <h2 className="text-lg font-bold text-neutral-900">আপনার অর্ডার</h2>

          <div className="divide-y divide-[#f0e7db]">
            {items.map((item) => (
              <div
                key={item.productId}
                className="flex items-center gap-3 py-3 first:pt-0"
              >
                <div className="relative aspect-[3/4] w-14 shrink-0 overflow-hidden rounded-md bg-[#f4ede2]">
                  <Image
                    src={item.imageUrl}
                    alt={item.name_bn}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-neutral-900">
                    {item.name_bn}
                  </p>
                  <p className="text-xs text-neutral-500">
                    {formatTaka(item.unitPrice)} ×{" "}
                    {toBengaliDigits(item.quantity)}
                  </p>
                </div>
                <span className="text-sm font-bold text-neutral-900">
                  {formatTaka(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2.5 border-y border-[#f0e7db] py-4 text-sm">
            <div className="flex justify-between">
              <span className="text-neutral-600">সাবটোটাল</span>
              <span className="font-semibold">{formatTaka(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">ডেলিভারি চার্জ</span>
              <span className="font-semibold">
                {formatTaka(deliveryCharge)}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between text-lg font-bold text-neutral-900">
            <span>মোট পরিশোধযোগ্য</span>
            <span className="text-[#6b1d2f]">{formatTaka(totalAmount)}</span>
          </div>

          <Button
            type="submit"
            size="lg"
            disabled={submitting}
            className="h-12 w-full bg-[#6b1d2f] text-base font-semibold text-white hover:bg-[#581525]"
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                অর্ডার প্রক্রিয়াকরণ হচ্ছে...
              </>
            ) : (
              <>
                <CheckCircle2 className="size-4" />
                অর্ডার নিশ্চিত করুন
              </>
            )}
          </Button>

          <p className="flex items-center justify-center gap-1.5 text-xs text-neutral-500">
            <ShieldCheck className="size-4 text-emerald-700" />
            সার্ভারে দাম ও স্টক যাচাই করে অর্ডার সংরক্ষণ করা হয়।
          </p>
        </div>
      </div>
    </form>
  );
}


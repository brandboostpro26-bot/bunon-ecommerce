import { Suspense } from "react";
import { StorefrontHeader } from "@/components/storefront/header";
import { StorefrontFooter } from "@/components/storefront/footer";
import { CheckoutClient } from "@/components/storefront/checkout-client";
import { getStoreSettings } from "@/lib/data/storefront";

async function CheckoutContent() {
  const { settings } = await getStoreSettings();

  return (
    <div className="flex min-h-screen flex-col">
      <StorefrontHeader settings={settings} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#1a1615]">অর্ডার চেকআউট</h1>
          <p className="mt-1 text-sm text-neutral-600">
            অ্যাকাউন্ট ছাড়াই মাত্র কয়েকটি তথ্য দিয়ে ক্যাশ অন ডেলিভারিতে অর্ডার
            সম্পন্ন করুন।
          </p>
        </div>

        <CheckoutClient settings={settings} />
      </main>

      <StorefrontFooter settings={settings} />
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#faf7f2] text-sm text-neutral-600">
          চেকআউট লোড হচ্ছে...
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}


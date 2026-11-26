import { Suspense } from "react";
import { StorefrontHeader } from "@/components/storefront/header";
import { StorefrontFooter } from "@/components/storefront/footer";
import { CartClient } from "@/components/storefront/cart-client";
import { getStoreSettings } from "@/lib/data/storefront";

async function CartContent() {
  const { settings } = await getStoreSettings();

  return (
    <div className="flex min-h-screen flex-col">
      <StorefrontHeader settings={settings} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#1a1615]">শপিং কার্ট</h1>
          <p className="mt-1 text-sm text-neutral-600">
            আপনার নির্বাচিত শাড়িগুলো পর্যালোচনা করুন ও চেকআউটে যান।
          </p>
        </div>

        <CartClient settings={settings} />
      </main>

      <StorefrontFooter settings={settings} />
    </div>
  );
}

export default function CartPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#faf7f2] text-sm text-neutral-600">
          কার্ট লোড হচ্ছে...
        </div>
      }
    >
      <CartContent />
    </Suspense>
  );
}


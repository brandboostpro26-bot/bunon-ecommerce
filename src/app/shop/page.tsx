import { Suspense } from "react";
import { StorefrontHeader } from "@/components/storefront/header";
import { StorefrontFooter } from "@/components/storefront/footer";
import { ShopCatalog } from "@/components/storefront/shop-catalog";
import { getShopData } from "@/lib/data/storefront";

async function ShopContent({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string;
    collection?: string;
    q?: string;
  }>;
}) {
  const params = await searchParams;
  const { isDemoMode, settings, categories, products } = await getShopData();

  return (
    <div className="flex min-h-screen flex-col">
      <StorefrontHeader settings={settings} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        {isDemoMode ? (
          <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
            ডেমো প্রিভিউ মোড: নমুনা শাড়ির তালিকা প্রদর্শিত হচ্ছে।
          </div>
        ) : null}

        <div className="mb-8 space-y-2">
          <h1 className="text-3xl font-bold text-[#1a1615]">সকল শাড়ি</h1>
          <p className="text-sm text-neutral-600">
            পছন্দের শাড়ি খুঁজে নিতে সার্চ বা ক্যাটাগরি ফিল্টার ব্যবহার করুন।
          </p>
        </div>

        <ShopCatalog
          products={products}
          categories={categories}
          initialCategory={params.category || "all"}
          initialCollection={params.collection || "all"}
          initialQuery={params.q || ""}
        />
      </main>

      <StorefrontFooter settings={settings} />
    </div>
  );
}

export default function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string;
    collection?: string;
    q?: string;
  }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#faf7f2] text-sm text-neutral-600">
          শাড়ির কালেকশন লোড হচ্ছে...
        </div>
      }
    >
      <ShopContent searchParams={searchParams} />
    </Suspense>
  );
}


import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { StorefrontHeader } from "@/components/storefront/header";
import { StorefrontFooter } from "@/components/storefront/footer";
import { ProductDetailClient } from "@/components/storefront/product-detail-client";
import { ProductCard } from "@/components/storefront/product-card";
import { getProductBySlug, getStoreSettings } from "@/lib/data/storefront";

async function ProductDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ settings }, { product, related }] = await Promise.all([
    getStoreSettings(),
    getProductBySlug(slug),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col">
      <StorefrontHeader settings={settings} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link
            href="/shop"
            className="inline-flex items-center gap-1 text-sm font-medium text-neutral-600 hover:text-[#6b1d2f]"
          >
            <ChevronLeft className="size-4" />
            সকল শাড়িতে ফিরে যান
          </Link>
        </div>

        <ProductDetailClient product={product} />

        {related.length > 0 ? (
          <section className="mt-16 border-t border-[#e6dcd0] pt-12">
            <h2 className="mb-6 text-2xl font-bold text-[#1a1615]">
              আরও পছন্দের শাড়ি
            </h2>
            <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        ) : null}
      </main>

      <StorefrontFooter settings={settings} />
    </div>
  );
}

export default function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#faf7f2] text-sm text-neutral-600">
          শাড়ির বিস্তারিত লোড হচ্ছে...
        </div>
      }
    >
      <ProductDetailContent params={params} />
    </Suspense>
  );
}


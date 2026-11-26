import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles, ShieldCheck, Truck } from "lucide-react";
import { StorefrontHeader } from "@/components/storefront/header";
import { StorefrontFooter } from "@/components/storefront/footer";
import { ProductCard } from "@/components/storefront/product-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getHomepageData } from "@/lib/data/storefront";
import type { HomepageSection, Product } from "@/types/database";

function selectProductsForSection(
  sectionKey: string,
  products: Product[]
): Product[] {
  switch (sectionKey) {
    case "new_arrivals":
      return products.filter((p) => p.is_new_arrival).slice(0, 4);
    case "popular":
      return products.filter((p) => p.is_popular).slice(0, 4);
    case "special_offers":
      return products
        .filter(
          (p) => p.discount_price !== null && p.discount_price < p.regular_price
        )
        .slice(0, 4);
    case "festival":
      return products.filter((p) => p.is_festival).slice(0, 4);
    case "featured":
      return products.filter((p) => p.is_featured).slice(0, 4);
    default:
      return [];
  }
}

function getCollectionQuery(sectionKey: string): string {
  switch (sectionKey) {
    case "new_arrivals":
      return "new";
    case "popular":
      return "popular";
    case "special_offers":
      return "offer";
    case "festival":
      return "festival";
    case "featured":
      return "featured";
    default:
      return "all";
  }
}

async function HomeContent() {
  const { isDemoMode, settings, banners, sections, categories, products } =
    await getHomepageData();

  const heroBanner =
    banners.find((b) => b.placement === "hero") ?? banners[0] ?? null;
  const promoBanner = banners.find((b) => b.placement === "promo") ?? null;

  const sectionMap = new Map<string, HomepageSection>(
    sections.map((s) => [s.section_key, s])
  );

  const productSectionKeys = [
    "new_arrivals",
    "popular",
    "special_offers",
    "festival",
    "featured",
  ];

  const brandStory = sectionMap.get("brand_story");
  const promoSection = sectionMap.get("promo_banner");

  return (
    <div className="flex min-h-screen flex-col">
      <StorefrontHeader settings={settings} />

      <main className="flex-1">
        {isDemoMode ? (
          <div className="border-b border-amber-200 bg-amber-50/90 px-4 py-2 text-center text-xs text-amber-900">
            ডেমো প্রিভিউ মোড: নমুনা শাড়ি ও তথ্য প্রদর্শিত হচ্ছে। অ্যাডমিন
            ড্যাশবোর্ড ও Supabase সংযোগের পর আপনার আসল পণ্য যুক্ত করতে পারবেন।
          </div>
        ) : null}

        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-[#e6dcd0] bg-[#f4ede2]">
          <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 md:grid-cols-12 md:py-16 lg:px-8 lg:py-20">
            <div className="space-y-6 md:col-span-6 lg:pr-8">
              <Badge className="bg-[#6b1d2f]/10 text-[#6b1d2f] hover:bg-[#6b1d2f]/15">
                {settings.store_name_bn} — {settings.tagline_en}
              </Badge>

              <h1 className="text-3xl font-bold leading-[1.2] tracking-tight text-[#1a1615] sm:text-4xl lg:text-5xl">
                {heroBanner?.title_bn || "বাংলার তাঁতে বোনা আভিজাত্যের গল্প"}
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-neutral-700 sm:text-lg">
                {heroBanner?.subtitle_bn ||
                  "জামদানি, টাঙ্গাইল সুতি, রাজশাহী সিল্ক ও হ্যান্ডলুম শাড়ির নিখুঁত সম্ভার।"}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  size="lg"
                  render={<Link href={heroBanner?.cta_link || "/shop"} />}
                  nativeButton={false}
                  className="h-12 bg-[#6b1d2f] px-7 text-base font-semibold text-white hover:bg-[#581525]"
                >
                  {heroBanner?.cta_text_bn || "শাড়ি দেখুন"}
                  <ArrowRight className="size-4" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  render={<Link href="/shop?collection=new" />}
                  nativeButton={false}
                  className="h-12 border-[#6b1d2f]/30 bg-white/70 px-6 text-base text-[#1a1615] hover:bg-white"
                >
                  নতুন কালেকশন
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-3 border-t border-[#e0d4c5] pt-5 text-xs text-neutral-700">
                <div className="flex items-center gap-2">
                  <Sparkles className="size-4 shrink-0 text-[#6b1d2f]" />
                  <span>খাঁটি দেশি বুনন</span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck className="size-4 shrink-0 text-[#6b1d2f]" />
                  <span>ক্যাশ অন ডেলিভারি</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="size-4 shrink-0 text-[#6b1d2f]" />
                  <span>যাচাইকৃত মান</span>
                </div>
              </div>
            </div>

            <div className="md:col-span-6">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#dfd2c3] shadow-lg md:aspect-[4/3]">
                <Image
                  src={heroBanner?.image_url || "/images/hero-saree.jpg"}
                  alt={heroBanner?.title_bn || "বুনন শাড়ি কালেকশন"}
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Categories Grid */}
        {categories.length > 0 ? (
          <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="mb-8 flex items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-[#1a1615] sm:text-3xl">
                  শাড়ির ধরন অনুযায়ী বাছাই করুন
                </h2>
                <p className="mt-1 text-sm text-neutral-600">
                  ঐতিহ্যবাহী জামদানি থেকে প্রতিদিনের আরামদায়ক সুতি শাড়ি
                </p>
              </div>
              <Link
                href="/shop"
                className="text-sm font-semibold text-[#6b1d2f] hover:underline"
              >
                সব দেখুন →
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/shop?category=${cat.slug}`}
                  className="group overflow-hidden rounded-xl border border-[#e6dcd0] bg-white transition-all hover:-translate-y-0.5 hover:border-[#6b1d2f]/40 hover:shadow-sm"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f4ede2]">
                    <Image
                      src={cat.image_url || "/images/saree-cotton.jpg"}
                      alt={cat.name_bn}
                      fill
                      sizes="(max-width: 640px) 50vw, 180px"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-3 text-center">
                    <h3 className="text-sm font-semibold text-[#1a1615] group-hover:text-[#6b1d2f]">
                      {cat.name_bn}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        {/* Dynamic Product Sections */}
        {productSectionKeys.map((key) => {
          const section = sectionMap.get(key);
          if (section && !section.is_enabled) return null;

          const sectionProducts = selectProductsForSection(key, products);
          if (sectionProducts.length === 0) return null;

          return (
            <section
              key={key}
              className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
            >
              <div className="mb-7 flex items-end justify-between gap-4 border-b border-[#e6dcd0] pb-4">
                <div>
                  <h2 className="text-2xl font-bold text-[#1a1615] sm:text-3xl">
                    {section?.title_bn}
                  </h2>
                  {section?.subtitle_bn ? (
                    <p className="mt-1 text-sm text-neutral-600">
                      {section.subtitle_bn}
                    </p>
                  ) : null}
                </div>
                <Link
                  href={`/shop?collection=${getCollectionQuery(key)}`}
                  className="shrink-0 text-sm font-semibold text-[#6b1d2f] hover:underline"
                >
                  সব শাড়ি দেখুন →
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4">
                {sectionProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          );
        })}

        {/* Promotional Banner */}
        {promoBanner && (promoSection?.is_enabled ?? true) ? (
          <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-3xl border border-[#dfd2c3] bg-[#1a1615] text-white">
              <div className="grid items-center md:grid-cols-12">
                <div className="relative aspect-[16/10] w-full md:col-span-6 md:aspect-[4/3]">
                  <Image
                    src={promoBanner.image_url || "/images/promo-saree.jpg"}
                    alt={promoBanner.title_bn}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
                <div className="space-y-5 p-8 md:col-span-6 md:p-12">
                  <Badge className="bg-[#6b1d2f] text-white">
                    বিশেষ আয়োজন
                  </Badge>
                  <h2 className="text-2xl font-bold leading-snug sm:text-3xl">
                    {promoBanner.title_bn}
                  </h2>
                  {promoBanner.subtitle_bn ? (
                    <p className="text-sm leading-relaxed text-[#dfd2c3] sm:text-base">
                      {promoBanner.subtitle_bn}
                    </p>
                  ) : null}
                  <Button
                    size="lg"
                    render={<Link href={promoBanner.cta_link || "/shop"} />}
                    nativeButton={false}
                    className="bg-[#faf7f2] text-[#1a1615] hover:bg-white"
                  >
                    {promoBanner.cta_text_bn || "কালেকশন দেখুন"}
                    <ArrowRight className="size-4" />
                  </Button>
                </div>
              </div>
            </div>
          </section>
        ) : null}

        {/* Brand Story */}
        {brandStory?.is_enabled ? (
          <section
            id="about"
            className="border-t border-[#e6dcd0] bg-[#f4ede2] py-16"
          >
            <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
              <p className="text-xs font-semibold tracking-widest text-[#6b1d2f] uppercase">
                {settings.tagline_en}
              </p>
              <h2 className="mt-2 text-2xl font-bold text-[#1a1615] sm:text-3xl">
                {brandStory.title_bn}
              </h2>
              {brandStory.subtitle_bn ? (
                <p className="mt-2 text-sm font-medium text-[#6b1d2f]">
                  {brandStory.subtitle_bn}
                </p>
              ) : null}
              <p className="mt-5 text-base leading-relaxed text-neutral-700 sm:text-lg">
                {brandStory.content_bn}
              </p>
            </div>
          </section>
        ) : null}
      </main>

      <StorefrontFooter settings={settings} />
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#faf7f2] text-sm text-neutral-600">
          বুনন স্টোরফ্রন্ট লোড হচ্ছে...
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}

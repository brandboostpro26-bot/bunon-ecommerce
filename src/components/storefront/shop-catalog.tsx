"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { ProductCard } from "@/components/storefront/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getEffectivePrice, toBengaliDigits } from "@/lib/format";
import type { Category, Product } from "@/types/database";

const PAGE_SIZE = 12;

interface ShopCatalogProps {
  products: Product[];
  categories: Category[];
  initialCategory?: string;
  initialCollection?: string;
  initialQuery?: string;
}

export function ShopCatalog({
  products,
  categories,
  initialCategory = "all",
  initialCollection = "all",
  initialQuery = "",
}: ShopCatalogProps) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [collection, setCollection] = useState(initialCollection);
  const [priceRange, setPriceRange] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const filtered = useMemo(() => {
    let list = [...products];

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name_bn.toLowerCase().includes(q) ||
          (p.description_bn ?? "").toLowerCase().includes(q) ||
          (p.fabric_bn ?? "").toLowerCase().includes(q) ||
          (p.category?.name_bn ?? "").toLowerCase().includes(q)
      );
    }

    if (category !== "all") {
      list = list.filter((p) => p.category?.slug === category);
    }

    if (collection === "new") {
      list = list.filter((p) => p.is_new_arrival);
    } else if (collection === "popular") {
      list = list.filter((p) => p.is_popular);
    } else if (collection === "offer") {
      list = list.filter(
        (p) => p.discount_price !== null && p.discount_price < p.regular_price
      );
    } else if (collection === "festival") {
      list = list.filter((p) => p.is_festival);
    } else if (collection === "featured") {
      list = list.filter((p) => p.is_featured);
    }

    if (priceRange === "under-3000") {
      list = list.filter((p) => getEffectivePrice(p) < 3000);
    } else if (priceRange === "3000-8000") {
      list = list.filter((p) => {
        const price = getEffectivePrice(p);
        return price >= 3000 && price <= 8000;
      });
    } else if (priceRange === "above-8000") {
      list = list.filter((p) => getEffectivePrice(p) > 8000);
    }

    if (sortBy === "price_asc") {
      list.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
    } else if (sortBy === "price_desc") {
      list.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
    }

    return list;
  }, [products, query, category, collection, priceRange, sortBy]);

  const visibleProducts = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  function handleReset() {
    setQuery("");
    setCategory("all");
    setCollection("all");
    setPriceRange("all");
    setSortBy("newest");
    setVisibleCount(PAGE_SIZE);
  }

  return (
    <div className="space-y-8">
      {/* Filter Toolbar */}
      <div className="rounded-2xl border border-[#e6dcd0] bg-white p-4 shadow-xs sm:p-5">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
          {/* Search */}
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-400" />
            <Input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="শাড়ির নাম বা ধরন খুঁজুন..."
              className="pl-9"
              aria-label="শাড়ি খুঁজুন"
            />
          </div>

          {/* Category */}
          <Select
            value={category}
            onValueChange={(val) => {
              setCategory(val ?? "all");
              setVisibleCount(PAGE_SIZE);
            }}
          >
            <SelectTrigger className="w-full" aria-label="ক্যাটাগরি ফিল্টার">
              <SelectValue placeholder="সব ক্যাটাগরি" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">সব ক্যাটাগরি</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.slug}>
                  {cat.name_bn}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Price */}
          <Select
            value={priceRange}
            onValueChange={(val) => {
              setPriceRange(val ?? "all");
              setVisibleCount(PAGE_SIZE);
            }}
          >
            <SelectTrigger className="w-full" aria-label="মূল্য ফিল্টার">
              <SelectValue placeholder="সব মূল্য" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">সব মূল্য</SelectItem>
              <SelectItem value="under-3000">৳৩,০০০-এর নিচে</SelectItem>
              <SelectItem value="3000-8000">৳৩,০০০ – ৳৮,০০০</SelectItem>
              <SelectItem value="above-8000">৳৮,০০০-এর বেশি</SelectItem>
            </SelectContent>
          </Select>

          {/* Sort */}
          <Select
            value={sortBy}
            onValueChange={(val) => setSortBy(val ?? "newest")}
          >
            <SelectTrigger className="w-full" aria-label="সাজান">
              <SelectValue placeholder="নতুন আগে" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">নতুন আগে</SelectItem>
              <SelectItem value="price_asc">দাম: কম থেকে বেশি</SelectItem>
              <SelectItem value="price_desc">দাম: বেশি থেকে কম</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Collection Pills & Count */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#f0e7db] pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-neutral-500">
              <SlidersHorizontal className="size-3.5" /> কালেকশন:
            </span>
            {[
              { id: "all", label: "সবগুলো" },
              { id: "new", label: "নতুন কালেকশন" },
              { id: "popular", label: "জনপ্রিয়" },
              { id: "offer", label: "বিশেষ অফার" },
              { id: "festival", label: "উৎসব" },
              { id: "featured", label: "বিশেষ বাছাই" },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => {
                  setCollection(pill.id);
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  collection === pill.id
                    ? "bg-[#6b1d2f] text-white"
                    : "bg-[#faf7f2] text-neutral-700 hover:bg-[#efe6d9]"
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-xs text-neutral-600">
            <span>মোট {toBengaliDigits(filtered.length)}টি শাড়ি পাওয়া গেছে</span>
            {(query ||
              category !== "all" ||
              collection !== "all" ||
              priceRange !== "all") && (
              <button
                type="button"
                onClick={handleReset}
                className="font-medium text-[#6b1d2f] underline underline-offset-2"
              >
                রিসেট করুন
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {visibleProducts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#dfd2c3] bg-white px-6 py-16 text-center">
          <p className="text-lg font-semibold text-neutral-800">
            আপনার খোঁজার সাথে মিলে এমন কোনো শাড়ি পাওয়া যায়নি।
          </p>
          <p className="mt-1 text-sm text-neutral-500">
            অন্য ক্যাটাগরি বা কীওয়ার্ড দিয়ে আবার চেষ্টা করুন।
          </p>
          <Button
            onClick={handleReset}
            className="mt-5 bg-[#6b1d2f] text-white hover:bg-[#581525]"
          >
            সব শাড়ি দেখুন
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {visibleProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {hasMore ? (
        <div className="flex justify-center pt-4">
          <Button
            variant="outline"
            size="lg"
            onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
            className="border-[#6b1d2f] text-[#6b1d2f] hover:bg-[#6b1d2f] hover:text-white"
          >
            আরও শাড়ি দেখুন
          </Button>
        </div>
      ) : null}
    </div>
  );
}


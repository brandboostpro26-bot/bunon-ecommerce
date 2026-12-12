"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Minus, Plus, ShoppingBag, Truck, Zap } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/providers/cart-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  formatTaka,
  getDiscountPercent,
  getEffectivePrice,
  toBengaliDigits,
} from "@/lib/format";
import type { Product } from "@/types/database";

export function ProductDetailClient({ product }: { product: Product }) {
  const router = useRouter();
  const { addItem } = useCart();

  const images =
    product.images && product.images.length > 0
      ? product.images
      : [
          {
            id: "fallback",
            product_id: product.id,
            image_url: "/images/saree-jamdani.jpg",
            storage_path: null,
            alt_text: product.name_bn,
            is_primary: true,
            sort_order: 0,
          },
        ];

  const [selectedImage, setSelectedImage] = useState(images[0].image_url);
  const [quantity, setQuantity] = useState(1);

  const inStock = product.stock_quantity > 0;
  const effectivePrice = getEffectivePrice(product);
  const discountPercent = getDiscountPercent(
    product.regular_price,
    product.discount_price
  );

  const attributes = [
    { label: "কাপড়ের ধরন", value: product.fabric_bn },
    { label: "দৈর্ঘ্য", value: product.length_bn },
    { label: "ব্লাউজ পিস", value: product.blouse_piece_bn },
    { label: "রঙ", value: product.color_bn },
    { label: "যত্ন নির্দেশনা", value: product.care_bn },
    { label: "এসকেইউ (SKU)", value: product.sku },
  ].filter((attr) => Boolean(attr.value && attr.value.trim()));

  function buildCartPayload() {
    return {
      productId: product.id,
      slug: product.slug,
      name_bn: product.name_bn,
      unitPrice: effectivePrice,
      regularPrice: product.regular_price,
      imageUrl: images[0].image_url,
      stockQuantity: product.stock_quantity,
    };
  }

  function handleAddToCart() {
    if (!inStock) return;
    addItem(buildCartPayload(), quantity);
    toast.success("শাড়িটি কার্টে যোগ করা হয়েছে!");
  }

  function handleBuyNow() {
    if (!inStock) return;
    addItem(buildCartPayload(), quantity);
    router.push("/checkout");
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
      {/* Gallery */}
      <div className="space-y-4 lg:col-span-6">
        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-[#e6dcd0] bg-[#f4ede2]">
          <Image
            src={selectedImage}
            alt={product.name_bn}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          {discountPercent > 0 ? (
            <Badge className="absolute top-4 left-4 bg-[#6b1d2f] px-3 py-1 text-sm text-white">
              {toBengaliDigits(discountPercent)}% ছাড়
            </Badge>
          ) : null}
          {images.length > 1 ? (
            <>
              <button
                type="button"
                aria-label="আগের ছবি"
                onClick={() => {
                  const idx = images.findIndex((img) => img.image_url === selectedImage);
                  const prevIdx = (idx - 1 + images.length) % images.length;
                  setSelectedImage(images[prevIdx].image_url);
                }}
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/85 p-2 text-stone-800 shadow hover:bg-white transition cursor-pointer"
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                aria-label="পরের ছবি"
                onClick={() => {
                  const idx = images.findIndex((img) => img.image_url === selectedImage);
                  const nextIdx = (idx + 1) % images.length;
                  setSelectedImage(images[nextIdx].image_url);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/85 p-2 text-stone-800 shadow hover:bg-white transition cursor-pointer"
              >
                <ChevronRight className="size-5" />
              </button>
            </>
          ) : null}
        </div>

        {images.length > 1 ? (
          <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
            {images.map((img) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setSelectedImage(img.image_url)}
                className={`relative aspect-[3/4] overflow-hidden rounded-lg border-2 transition-all ${
                  selectedImage === img.image_url
                    ? "border-[#6b1d2f] ring-2 ring-[#6b1d2f]/20"
                    : "border-transparent opacity-75 hover:opacity-100"
                }`}
              >
                <Image
                  src={img.image_url}
                  alt={img.alt_text || product.name_bn}
                  fill
                  sizes="120px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {/* Product Info */}
      <div className="flex flex-col gap-6 lg:col-span-6">
        <div className="space-y-3 border-b border-[#e6dcd0] pb-6">
          <div className="flex flex-wrap items-center gap-2">
            {product.category?.name_bn ? (
              <Badge
                variant="secondary"
                className="bg-[#f0e7db] text-[#6b1d2f]"
              >
                {product.category.name_bn}
              </Badge>
            ) : null}
            <Badge
              variant="outline"
              className={
                inStock
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-rose-200 bg-rose-50 text-rose-800"
              }
            >
              {inStock
                ? `স্টকে আছে (${toBengaliDigits(product.stock_quantity)}টি)`
                : "বর্তমানে স্টক নেই"}
            </Badge>
          </div>

          <h1 className="text-2xl font-bold leading-snug text-[#1a1615] sm:text-3xl">
            {product.name_bn}
          </h1>

          <div className="flex items-baseline gap-3 pt-1">
            <span className="text-3xl font-bold text-[#6b1d2f]">
              {formatTaka(effectivePrice)}
            </span>
            {discountPercent > 0 ? (
              <span className="text-lg text-neutral-400 line-through">
                {formatTaka(product.regular_price)}
              </span>
            ) : null}
          </div>
        </div>

        {product.description_bn ? (
          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-neutral-900">
              শাড়ির বিবরণ
            </h2>
            <p className="whitespace-pre-line text-base leading-relaxed text-neutral-700">
              {product.description_bn}
            </p>
          </div>
        ) : null}

        {/* Quantity & Actions */}
        <div className="space-y-4 rounded-2xl border border-[#e6dcd0] bg-white p-5">
          {inStock ? (
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-neutral-800">
                পরিমাণ নির্বাচন করুন
              </span>
              <div className="inline-flex items-center rounded-lg border border-[#dfd2c3]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3 py-2 text-neutral-700 hover:bg-[#faf7f2]"
                  aria-label="পরিমাণ কমান"
                >
                  <Minus className="size-4" />
                </button>
                <span className="min-w-10 text-center text-sm font-semibold">
                  {toBengaliDigits(quantity)}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) =>
                      Math.min(product.stock_quantity, q + 1)
                    )
                  }
                  className="px-3 py-2 text-neutral-700 hover:bg-[#faf7f2]"
                  aria-label="পরিমাণ বাড়ান"
                >
                  <Plus className="size-4" />
                </button>
              </div>
            </div>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2">
            <Button
              size="lg"
              variant="outline"
              disabled={!inStock}
              onClick={handleAddToCart}
              className="h-12 border-[#6b1d2f] text-base text-[#6b1d2f] hover:bg-[#6b1d2f] hover:text-white"
            >
              <ShoppingBag className="size-4" />
              কার্টে যোগ করুন
            </Button>
            <Button
              size="lg"
              disabled={!inStock}
              onClick={handleBuyNow}
              className="h-12 bg-[#6b1d2f] text-base text-white hover:bg-[#581525]"
            >
              <Zap className="size-4" />
              এখনই অর্ডার করুন
            </Button>
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-[#faf7f2] px-3 py-2.5 text-xs text-neutral-700">
            <Truck className="size-4 shrink-0 text-[#6b1d2f]" />
            <span>
              সারা বাংলাদেশে ক্যাশ অন ডেলিভারি সুবিধা — পণ্য হাতে পেয়ে মূল্য
              পরিশোধ করুন।
            </span>
          </div>
        </div>

        {/* Specifications (only non-empty fields) */}
        {attributes.length > 0 ? (
          <div className="space-y-3 rounded-2xl border border-[#e6dcd0] bg-white p-5">
            <h2 className="text-sm font-semibold text-neutral-900">
              বিস্তারিত তথ্য
            </h2>
            <dl className="divide-y divide-[#f0e7db] text-sm">
              {attributes.map((attr) => (
                <div
                  key={attr.label}
                  className="flex justify-between gap-4 py-2.5"
                >
                  <dt className="text-neutral-500">{attr.label}</dt>
                  <dd className="text-right font-medium text-neutral-900">
                    {attr.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ) : null}
      </div>
    </div>
  );
}


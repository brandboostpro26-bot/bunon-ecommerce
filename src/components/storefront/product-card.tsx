import Link from "next/link";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import {
  formatTaka,
  getDiscountPercent,
  getEffectivePrice,
  getPrimaryProductImage,
  toBengaliDigits,
} from "@/lib/format";
import type { Product } from "@/types/database";

export function ProductCard({ product }: { product: Product }) {
  const imageUrl = getPrimaryProductImage(product);
  const effectivePrice = getEffectivePrice(product);
  const discountPercent = getDiscountPercent(
    product.regular_price,
    product.discount_price
  );
  const inStock = product.stock_quantity > 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#e6dcd0] bg-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
      <Link
        href={`/product/${product.slug}`}
        className="relative aspect-[3/4] w-full overflow-hidden bg-[#f4ede2]"
      >
        <Image
          src={imageUrl}
          alt={product.name_bn}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {discountPercent > 0 ? (
            <Badge className="bg-[#6b1d2f] text-white hover:bg-[#6b1d2f]">
              {toBengaliDigits(discountPercent)}% ছাড়
            </Badge>
          ) : null}
          {product.is_new_arrival ? (
            <Badge
              variant="secondary"
              className="bg-[#faf7f2]/90 text-[#1a1615]"
            >
              নতুন
            </Badge>
          ) : null}
        </div>

        {!inStock ? (
          <div className="absolute inset-0 flex items-center justify-center bg-black/45">
            <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-neutral-900">
              স্টক শেষ
            </span>
          </div>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div className="space-y-1.5">
          {product.category?.name_bn ? (
            <p className="text-xs font-medium text-[#6b1d2f]">
              {product.category.name_bn}
            </p>
          ) : null}
          <Link href={`/product/${product.slug}`}>
            <h3 className="line-clamp-2 text-base font-semibold leading-snug text-[#1a1615] transition-colors group-hover:text-[#6b1d2f]">
              {product.name_bn}
            </h3>
          </Link>
        </div>

        <div className="space-y-3 pt-1">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-[#1a1615]">
                {formatTaka(effectivePrice)}
              </span>
              {discountPercent > 0 ? (
                <span className="text-xs text-neutral-400 line-through">
                  {formatTaka(product.regular_price)}
                </span>
              ) : null}
            </div>
            <span
              className={`text-xs font-medium ${
                inStock ? "text-emerald-700" : "text-rose-700"
              }`}
            >
              {inStock ? "স্টকে আছে" : "স্টক নেই"}
            </span>
          </div>

          <Link
            href={`/product/${product.slug}`}
            className="inline-flex w-full items-center justify-center rounded-lg border border-[#6b1d2f]/25 bg-[#faf7f2] px-3 py-2 text-sm font-medium text-[#6b1d2f] transition-colors hover:bg-[#6b1d2f] hover:text-white"
          >
            বিস্তারিত দেখুন
          </Link>
        </div>
      </div>
    </article>
  );
}


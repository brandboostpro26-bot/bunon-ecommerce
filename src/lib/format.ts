import type { OrderStatus, Product } from "@/types/database";

const BENGALI_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBengaliDigits(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => BENGALI_DIGITS[Number(digit)] ?? digit);
}

export function formatTaka(amount: number, useBengaliDigits = true): string {
  const rounded = Math.round(Number(amount) || 0);
  const formatted = rounded.toLocaleString("en-IN");
  return `৳${useBengaliDigits ? toBengaliDigits(formatted) : formatted}`;
}

export function getEffectivePrice(
  product: Pick<Product, "regular_price" | "discount_price">
): number {
  if (
    product.discount_price !== null &&
    product.discount_price !== undefined &&
    product.discount_price > 0 &&
    product.discount_price < product.regular_price
  ) {
    return Number(product.discount_price);
  }
  return Number(product.regular_price);
}

export function getDiscountPercent(
  regularPrice: number,
  discountPrice: number | null
): number {
  if (!discountPrice || discountPrice <= 0 || discountPrice >= regularPrice) {
    return 0;
  }
  return Math.round(((regularPrice - discountPrice) / regularPrice) * 100);
}

export function getPrimaryProductImage(product: Product): string {
  const images = product.images ?? [];
  const primary = images.find((img) => img.is_primary) ?? images[0];
  return primary?.image_url || "/images/saree-jamdani.png";
}

export function isValidBangladeshPhone(phone: string): boolean {
  const normalized = phone.replace(/[\s\-()]/g, "");
  return /^(\+?88)?01[3-9]\d{8}$/.test(normalized);
}

export function normalizeBangladeshPhone(phone: string): string {
  const normalized = phone.replace(/[\s\-()]/g, "");
  if (normalized.startsWith("+88")) return normalized;
  if (normalized.startsWith("88")) return `+${normalized}`;
  return normalized;
}

export function slugifyText(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function formatBanglaDate(dateStr: string): string {
  try {
    return new Intl.DateTimeFormat("bn-BD", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(new Date(dateStr));
  } catch {
    return dateStr;
  }
}

export function getOrderStatusStyle(status: OrderStatus): string {
  switch (status) {
    case "নতুন অর্ডার":
      return "bg-amber-100 text-amber-900 border-amber-200";
    case "নিশ্চিত করা হয়েছে":
      return "bg-sky-100 text-sky-900 border-sky-200";
    case "প্রসেসিং":
      return "bg-indigo-100 text-indigo-900 border-indigo-200";
    case "পাঠানো হয়েছে":
      return "bg-purple-100 text-purple-900 border-purple-200";
    case "ডেলিভারি সম্পন্ন":
      return "bg-emerald-100 text-emerald-900 border-emerald-200";
    case "বাতিল":
      return "bg-rose-100 text-rose-900 border-rose-200";
    default:
      return "bg-neutral-100 text-neutral-800 border-neutral-200";
  }
}


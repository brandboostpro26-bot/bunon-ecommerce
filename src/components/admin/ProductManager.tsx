"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  createProductAction,
  updateProductAction,
  toggleProductActiveAction,
  deleteProductAction,
} from "@/app/actions/admin";
import { ImageUploadField } from "./ImageUploadField";
import { toast } from "sonner";
import { Trash2, Plus, Loader2, Pencil, PauseCircle, PlayCircle } from "lucide-react";

interface CategoryOption {
  id: string;
  name_bn: string;
}

interface ProductItem {
  id: string;
  name_bn: string;
  slug: string;
  regular_price: number;
  discount_price: number | null;
  stock_quantity: number;
  category_id: string | null;
  fabric_bn: string | null;
  color_bn: string | null;
  description_bn: string | null;
  is_featured: boolean;
  is_popular: boolean;
  is_festival: boolean;
  is_active: boolean;
  categories?: { name_bn: string } | null;
  product_images?: { image_url: string; is_primary: boolean }[];
}

export function ProductManager({
  products,
  categories,
}: {
  products: ProductItem[];
  categories: CategoryOption[];
}) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [titleBn, setTitleBn] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [price, setPrice] = useState("");
  const [comparePrice, setComparePrice] = useState("");
  const [stock, setStock] = useState("10");
  const [categoryId, setCategoryId] = useState("");
  const [fabric, setFabric] = useState("");
  const [color, setColor] = useState("");
  const [descriptionBn, setDescriptionBn] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPopular, setIsPopular] = useState(false);
  const [isFestival, setIsFestival] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [imageUrls, setImageUrls] = useState<string[]>([]);

  function resetForm() {
    setEditingId(null);
    setTitleBn("");
    setTitleEn("");
    setPrice("");
    setComparePrice("");
    setStock("10");
    setCategoryId("");
    setFabric("");
    setColor("");
    setDescriptionBn("");
    setIsFeatured(false);
    setIsPopular(false);
    setIsFestival(false);
    setIsActive(true);
    setImageUrls([]);
    setShowForm(false);
  }

  function startEdit(p: ProductItem) {
    setEditingId(p.id);
    setTitleBn(p.name_bn);
    setTitleEn("");
    setPrice(String(p.regular_price));
    setComparePrice(p.discount_price ? String(p.discount_price) : "");
    setStock(String(p.stock_quantity));
    setCategoryId(p.category_id || "");
    setFabric(p.fabric_bn || "");
    setColor(p.color_bn || "");
    setDescriptionBn(p.description_bn || "");
    setIsFeatured(p.is_featured);
    setIsPopular(p.is_popular);
    setIsFestival(p.is_festival);
    setIsActive(p.is_active);
    setImageUrls(p.product_images?.map((img) => img.image_url) ?? []);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!titleBn.trim() || !price) {
      toast.error("পণ্যের নাম এবং মূল্য অবশ্যই দিতে হবে");
      return;
    }

    if (comparePrice && Number(comparePrice) > Number(price)) {
      toast.error("ডিসকাউন্ট মূল্য মূল মূল্যের চেয়ে বেশি হতে পারবে না");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title_bn: titleBn,
        title_en: titleEn,
        price: Number(price),
        compare_at_price: comparePrice ? Number(comparePrice) : null,
        stock_quantity: Number(stock) || 0,
        category_id: categoryId || null,
        fabric,
        color,
        description_bn: descriptionBn,
        is_featured: isFeatured,
        is_popular: isPopular,
        is_festival: isFestival,
        is_active: isActive,
        image_urls: imageUrls,
      };

      const res = editingId
        ? await updateProductAction(editingId, payload)
        : await createProductAction(payload);

      if (!res.success) {
        toast.error(res.error || "পণ্য সংরক্ষণ করা যায়নি");
        return;
      }

      toast.success(editingId ? "পণ্য আপডেট হয়েছে!" : "নতুন পণ্য সফলভাবে যোগ হয়েছে!");
      resetForm();
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleActive(p: ProductItem) {
    const nextActive = !p.is_active;
    const res = await toggleProductActiveAction(p.id, nextActive);
    if (res.success) {
      toast.success(nextActive ? "পণ্যটি ওয়েবসাইটে লাইভ করা হয়েছে" : "পণ্যটি হোল্ড করা হয়েছে");
      router.refresh();
    } else {
      toast.error(res.error || "স্ট্যাটাস পরিবর্তন করা যায়নি");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("আপনি কি নিশ্চিত এই পণ্যটি মুছে ফেলতে চান?")) return;
    const res = await deleteProductAction(id);
    if (res.success) {
      toast.success("পণ্য মুছে ফেলা হয়েছে");
      router.refresh();
    } else {
      toast.error(res.error || "মুছে ফেলা যায়নি");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">পণ্যসমূহ (Products)</h1>
          <p className="text-sm text-stone-500 mt-1">
            নতুন শাড়ি/পণ্য আপলোড করুন এবং স্টক পরিচালনা করুন।
          </p>
        </div>
        <button
          onClick={() => (showForm ? resetForm() : setShowForm(true))}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-rose-700 hover:bg-rose-800 text-white text-sm font-medium rounded-xl transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {showForm ? "ফর্ম বন্ধ করুন" : "নতুন পণ্য যোগ করুন"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 rounded-2xl border border-stone-200 space-y-5"
        >
          <h2 className="text-lg font-semibold text-stone-900">নতুন পণ্য তথ্য</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">
                পণ্যের নাম (বাংলায়) *
              </label>
              <input
                type="text"
                required
                value={titleBn}
                onChange={(e) => setTitleBn(e.target.value)}
                placeholder="যেমন: ঢাকাই জামদানি শাড়ি"
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">
                পণ্যের নাম (ইংরেজি / Slug-এর জন্য)
              </label>
              <input
                type="text"
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                placeholder="e.g. Dhakai Jamdani Saree"
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">
                মূল্য (৳) *
              </label>
              <input
                type="number"
                required
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="4500"
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">
                পূর্বের মূল্য (অপশনাল ৳)
              </label>
              <input
                type="number"
                min="0"
                value={comparePrice}
                onChange={(e) => setComparePrice(e.target.value)}
                placeholder="5200"
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">
                স্টক পরিমাণ
              </label>
              <input
                type="number"
                min="0"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">
                ক্যাটাগরি
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm bg-white"
              >
                <option value="">ক্যাটাগরি নির্বাচন করুন</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name_bn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">
                কাপড় / ফ্যাব্রিক
              </label>
              <input
                type="text"
                value={fabric}
                onChange={(e) => setFabric(e.target.value)}
                placeholder="যেমন: পিওর কটন / সিল্ক"
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">
                রং
              </label>
              <input
                type="text"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                placeholder="যেমন: লাল ও সোনালী"
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              বিস্তারিত বিবরণ
            </label>
            <textarea
              rows={3}
              value={descriptionBn}
              onChange={(e) => setDescriptionBn(e.target.value)}
              placeholder="শাড়িটির বৈশিষ্ট্য, বুনন ও যত্ন সম্পর্কে লিখুন..."
              className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
            />
          </div>

          <ImageUploadField
            folder="products"
            urls={imageUrls}
            onChange={setImageUrls}
            multiple
            maxFiles={4}
            label="পণ্যের ছবি (সর্বোচ্চ ৪টি ছবি আপলোড করা যাবে)"
          />

          <div className="flex flex-wrap gap-6 pt-1">
            <label className="flex items-center gap-2 text-sm text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="rounded border-stone-300"
              />
              বিশেষ বাছাই
            </label>
            <label className="flex items-center gap-2 text-sm text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isPopular}
                onChange={(e) => setIsPopular(e.target.checked)}
                className="rounded border-stone-300"
              />
              জনপ্রিয় শাড়ি
            </label>
            <label className="flex items-center gap-2 text-sm text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isFestival}
                onChange={(e) => setIsFestival(e.target.checked)}
                className="rounded border-stone-300"
              />
              উৎসব কালেকশন
            </label>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 bg-rose-700 hover:bg-rose-800 disabled:opacity-60 text-white text-sm font-medium rounded-xl flex items-center gap-2 cursor-pointer"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {submitting ? "সংরক্ষণ হচ্ছে..." : "পণ্য সংরক্ষণ করুন"}
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-stone-50 border-b border-stone-200 text-stone-600">
              <tr>
                <th className="px-5 py-3.5 font-medium">ছবি</th>
                <th className="px-5 py-3.5 font-medium">নাম</th>
                <th className="px-5 py-3.5 font-medium">ক্যাটাগরি</th>
                <th className="px-5 py-3.5 font-medium">মূল্য</th>
                <th className="px-5 py-3.5 font-medium">স্টক</th>
                <th className="px-5 py-3.5 font-medium">স্ট্যাটাস</th>
                <th className="px-5 py-3.5 font-medium text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-stone-500">
                    কোনো পণ্য পাওয়া যায়নি। নতুন পণ্য যোগ করুন।
                  </td>
                </tr>
              ) : (
                products.map((p) => {
                  const thumb = p.product_images?.[0]?.image_url;
                  return (
                    <tr key={p.id} className="hover:bg-stone-50/50">
                      <td className="px-5 py-3">
                        {thumb ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={thumb}
                            alt={p.name_bn}
                            className="w-12 h-12 rounded-lg object-cover border border-stone-200"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-stone-100 border border-stone-200" />
                        )}
                      </td>
                      <td className="px-5 py-3 font-medium text-stone-900">
                        {p.name_bn}
                      </td>
                      <td className="px-5 py-3 text-stone-600">
                        {p.categories?.name_bn || "—"}
                      </td>
                      <td className="px-5 py-3 font-medium">৳{p.regular_price}</td>
                      <td className="px-5 py-3">{p.stock_quantity}</td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            p.is_active
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {p.is_active ? "লাইভ" : "হোল্ড"}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => handleToggleActive(p)}
                            className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition cursor-pointer"
                            title={p.is_active ? "হোল্ড করুন" : "লাইভ করুন"}
                          >
                            {p.is_active ? (
                              <PauseCircle className="w-4 h-4" />
                            ) : (
                              <PlayCircle className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            onClick={() => startEdit(p)}
                            className="p-2 text-stone-600 hover:bg-stone-100 rounded-lg transition cursor-pointer"
                            title="এডিট করুন"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(p.id)}
                            className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                            title="মুছে ফেলুন"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

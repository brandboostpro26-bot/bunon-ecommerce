"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  createCategoryAction,
  updateCategoryAction,
  deleteCategoryAction,
} from "@/app/actions/admin";
import { ImageUploadField } from "./ImageUploadField";
import { toast } from "sonner";
import { Trash2, Plus, Loader2, Pencil, X } from "lucide-react";

interface CategoryItem {
  id: string;
  name_bn: string;
  name_en: string | null;
  slug: string;
  image_url: string | null;
}

export function CategoryManager({ categories }: { categories: CategoryItem[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nameBn, setNameBn] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  function startEdit(cat: CategoryItem) {
    setEditingId(cat.id);
    setNameBn(cat.name_bn);
    setNameEn(cat.name_en || "");
    setImageUrls(cat.image_url ? [cat.image_url] : []);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setNameBn("");
    setNameEn("");
    setImageUrls([]);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!nameBn.trim()) {
      toast.error("ক্যাটাগরির নাম দিন");
      return;
    }

    setSubmitting(true);
    try {
      const res = editingId
        ? await updateCategoryAction(editingId, {
            name_bn: nameBn,
            name_en: nameEn,
            image_url: imageUrls[0] || null,
          })
        : await createCategoryAction({
            name_bn: nameBn,
            name_en: nameEn,
            image_url: imageUrls[0] || undefined,
          });

      if (!res.success) {
        toast.error(res.error || "ক্যাটাগরি সংরক্ষণ করা যায়নি");
        return;
      }

      toast.success(editingId ? "ক্যাটাগরি আপডেট হয়েছে!" : "ক্যাটাগরি যোগ হয়েছে!");
      cancelEdit();
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("এই ক্যাটাগরিটি মুছে ফেলতে চান?")) return;
    const res = await deleteCategoryAction(id);
    if (res.success) {
      toast.success("ক্যাটাগরি মুছে ফেলা হয়েছে");
      router.refresh();
    } else {
      toast.error(res.error || "মুছে ফেলা যায়নি");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">ক্যাটাগরি</h1>
        <p className="text-sm text-stone-500 mt-1">
          শাড়ির ধরন অনুযায়ী ক্যাটাগরি তৈরি ও পরিচালনা করুন।
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-2xl border border-stone-200 space-y-4"
      >
        <h2 className="text-base font-semibold text-stone-900">
          {editingId ? "ক্যাটাগরি এডিট করুন" : "নতুন ক্যাটাগরি"}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              নাম (বাংলায়) *
            </label>
            <input
              type="text"
              required
              value={nameBn}
              onChange={(e) => setNameBn(e.target.value)}
              placeholder="যেমন: জামদানি"
              className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              নাম (ইংরেজি)
            </label>
            <input
              type="text"
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              placeholder="e.g. Jamdani"
              className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
            />
          </div>
        </div>

        <ImageUploadField
          folder="categories"
          urls={imageUrls}
          onChange={setImageUrls}
          label="ক্যাটাগরি ছবি (অপশনাল)"
        />

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-rose-700 hover:bg-rose-800 disabled:opacity-60 text-white text-sm font-medium rounded-xl cursor-pointer"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            {editingId ? "আপডেট করুন" : "ক্যাটাগরি যোগ করুন"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={cancelEdit}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-stone-300 hover:bg-stone-50 text-stone-700 text-sm font-medium rounded-xl cursor-pointer"
            >
              <X className="w-4 h-4" />
              বাতিল
            </button>
          )}
        </div>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="bg-white p-4 rounded-2xl border border-stone-200 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              {cat.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={cat.image_url}
                  alt={cat.name_bn}
                  className="w-12 h-12 rounded-xl object-cover border border-stone-200 shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-xl bg-stone-100 border border-stone-200 shrink-0" />
              )}
              <div className="min-w-0">
                <p className="font-medium text-stone-900 truncate">{cat.name_bn}</p>
                <p className="text-xs text-stone-500 truncate">{cat.slug}</p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => startEdit(cat)}
                className="p-2 text-stone-600 hover:bg-stone-100 rounded-lg cursor-pointer"
                title="এডিট করুন"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(cat.id)}
                className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                title="মুছে ফেলুন"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

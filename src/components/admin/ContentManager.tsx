"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  createBannerAction,
  updateBannerAction,
  deleteBannerAction,
} from "@/app/actions/admin";
import { ImageUploadField } from "./ImageUploadField";
import { toast } from "sonner";
import { Trash2, Plus, Loader2, Pencil, X } from "lucide-react";

interface BannerItem {
  id: string;
  title_bn: string;
  subtitle_bn: string | null;
  image_url: string;
  cta_link: string | null;
}

export function ContentManager({ banners }: { banners: BannerItem[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [titleBn, setTitleBn] = useState("");
  const [subtitleBn, setSubtitleBn] = useState("");
  const [linkUrl, setLinkUrl] = useState("/shop");
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  function startEdit(banner: BannerItem) {
    setEditingId(banner.id);
    setTitleBn(banner.title_bn);
    setSubtitleBn(banner.subtitle_bn || "");
    setLinkUrl(banner.cta_link || "/shop");
    setImageUrls(banner.image_url ? [banner.image_url] : []);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setTitleBn("");
    setSubtitleBn("");
    setLinkUrl("/shop");
    setImageUrls([]);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!titleBn.trim() || imageUrls.length === 0) {
      toast.error("ব্যানারের শিরোনাম এবং ছবি অবশ্যই দিতে হবে");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title_bn: titleBn,
        subtitle_bn: subtitleBn,
        image_url: imageUrls[0],
        link_url: linkUrl,
      };

      const res = editingId
        ? await updateBannerAction(editingId, payload)
        : await createBannerAction(payload);

      if (!res.success) {
        toast.error(res.error || "ব্যানার সংরক্ষণ করা যায়নি");
        return;
      }

      toast.success(editingId ? "ব্যানার আপডেট হয়েছে!" : "নতুন ব্যানার যোগ হয়েছে!");
      cancelEdit();
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("এই ব্যানারটি মুছে ফেলতে চান?")) return;
    const res = await deleteBannerAction(id);
    if (res.success) {
      toast.success("ব্যানার মুছে ফেলা হয়েছে");
      router.refresh();
    } else {
      toast.error(res.error || "মুছে ফেলা যায়নি");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">ব্যানার ও কন্টেন্ট</h1>
        <p className="text-sm text-stone-500 mt-1">
          হোমপেজের হিরো ব্যানার ও প্রমোশনাল ছবি আপলোড করুন।
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-2xl border border-stone-200 space-y-4"
      >
        <h2 className="text-base font-semibold text-stone-900">
          {editingId ? "ব্যানার এডিট করুন" : "নতুন ব্যানার যোগ করুন"}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              শিরোনাম (বাংলায়) *
            </label>
            <input
              type="text"
              required
              value={titleBn}
              onChange={(e) => setTitleBn(e.target.value)}
              placeholder="যেমন: ঈদ স্পেশাল জামদানি কালেকশন"
              className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              সাব-টাইটেল (অপশনাল)
            </label>
            <input
              type="text"
              value={subtitleBn}
              onChange={(e) => setSubtitleBn(e.target.value)}
              placeholder="যেমন: ২০% পর্যন্ত ছাড়"
              className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">
            লিংক (যেমন: /shop)
          </label>
          <input
            type="text"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
          />
        </div>

        <ImageUploadField
          folder="banners"
          urls={imageUrls}
          onChange={setImageUrls}
          label="ব্যানার ছবি *"
        />

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-rose-700 hover:bg-rose-800 disabled:opacity-60 text-white text-sm font-medium rounded-xl cursor-pointer"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            {editingId ? "আপডেট করুন" : "ব্যানার যোগ করুন"}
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {banners.map((banner) => (
          <div
            key={banner.id}
            className="bg-white rounded-2xl border border-stone-200 overflow-hidden"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={banner.image_url}
              alt={banner.title_bn}
              className="w-full h-44 object-cover"
            />
            <div className="p-4 flex items-center justify-between gap-3">
              <div>
                <p className="font-medium text-stone-900">{banner.title_bn}</p>
                {banner.subtitle_bn && (
                  <p className="text-xs text-stone-500 mt-0.5">{banner.subtitle_bn}</p>
                )}
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => startEdit(banner)}
                  className="p-2 text-stone-600 hover:bg-stone-100 rounded-lg cursor-pointer"
                  title="এডিট করুন"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(banner.id)}
                  className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                  title="মুছে ফেলুন"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

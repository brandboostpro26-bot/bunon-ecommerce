"use client";

import { useState } from "react";
import { Upload, X, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface ImageUploadFieldProps {
  folder: "products" | "banners" | "categories" | "branding";
  urls: string[];
  onChange: (urls: string[]) => void;
  multiple?: boolean;
  maxFiles?: number;
  label?: string;
}

export function ImageUploadField({
  folder,
  urls,
  onChange,
  multiple = false,
  maxFiles,
  label = "ছবি আপলোড করুন",
}: ImageUploadFieldProps) {
  const [uploading, setUploading] = useState(false);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const remaining = maxFiles ? maxFiles - urls.length : files.length;
    if (maxFiles && remaining <= 0) {
      toast.error(`সর্বোচ্চ ${maxFiles}টি ছবি আপলোড করা যাবে`);
      e.target.value = "";
      return;
    }

    const filesToUpload = Array.from(files).slice(0, remaining);
    if (maxFiles && files.length > remaining) {
      toast.warning(`সর্বোচ্চ ${maxFiles}টি ছবি রাখা যাবে, তাই প্রথম ${remaining}টি আপলোড হচ্ছে`);
    }

    setUploading(true);
    try {
      const uploadedUrls: string[] = [];

      for (const file of filesToUpload) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("folder", folder);

        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: formData,
        });

        const data = await res.json();
        if (!res.ok) {
          toast.error(data.error || "ছবি আপলোড ব্যর্থ হয়েছে");
          continue;
        }
        uploadedUrls.push(data.url);
      }

      if (uploadedUrls.length > 0) {
        onChange(multiple ? [...urls, ...uploadedUrls] : [uploadedUrls[0]]);
        toast.success("ছবি সফলভাবে আপলোড হয়েছে");
      }
    } catch {
      toast.error("ছবি আপলোড করতে সমস্যা হয়েছে");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  function removeUrl(index: number) {
    onChange(urls.filter((_, i) => i !== index));
  }

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-stone-700">{label}</label>

      <label className="flex flex-col items-center justify-center border-2 border-dashed border-stone-300 rounded-xl p-6 cursor-pointer hover:border-rose-500 hover:bg-rose-50/30 transition">
        {uploading ? (
          <Loader2 className="w-6 h-6 text-rose-700 animate-spin" />
        ) : (
          <Upload className="w-6 h-6 text-stone-400" />
        )}
        <span className="text-sm text-stone-600 mt-2">
          {uploading ? "আপলোড হচ্ছে..." : "ছবি সিলেক্ট করতে ক্লিক করুন"}
        </span>
        <input
          type="file"
          accept="image/*"
          multiple={multiple}
          disabled={uploading}
          onChange={handleFileChange}
          className="hidden"
        />
      </label>

      {urls.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
          {urls.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className="relative aspect-square rounded-xl overflow-hidden border border-stone-200 bg-stone-100"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => removeUrl(idx)}
                className="absolute top-1.5 right-1.5 p-1 bg-black/60 hover:bg-black/80 text-white rounded-full cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

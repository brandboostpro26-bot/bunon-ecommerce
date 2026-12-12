import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth/admin";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  STORAGE_BUCKET,
  STORAGE_FOLDERS,
  getPublicStorageUrl,
  type StorageFolder,
} from "@/lib/supabase/storage";

export async function POST(request: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "অননুমোদিত প্রবেশ" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const folderInput = (formData.get("folder") as string) || "products";

    if (!file) {
      return NextResponse.json({ error: "কোনো ফাইল পাওয়া যায়নি" }, { status: 400 });
    }

    const allowedFolders = Object.values(STORAGE_FOLDERS) as string[];
    const folder: StorageFolder = allowedFolders.includes(folderInput)
      ? (folderInput as StorageFolder)
      : "products";

    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const storagePath = `${folder}/${safeName}`;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const supabase = createAdminClient();
    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(storagePath, buffer, {
        contentType: file.type || "image/jpeg",
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: uploadError.message || "ছবি আপলোড ব্যর্থ হয়েছে" },
        { status: 500 }
      );
    }

    const publicUrl = getPublicStorageUrl(storagePath);
    return NextResponse.json({ path: storagePath, url: publicUrl });
  } catch (err) {
    const message = err instanceof Error ? err.message : "আপলোড ত্রুটি";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

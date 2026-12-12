"use server";

import { revalidatePath } from "next/cache";
import { assertAdminAction } from "@/lib/auth/admin";
import { createAdminClient } from "@/lib/supabase/admin";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "") || `item-${Date.now()}`;
}

export interface ProductPayload {
  title_bn: string;
  title_en?: string;
  slug?: string;
  description_bn?: string;
  price: number;
  compare_at_price?: number | null;
  stock_quantity: number;
  category_id?: string | null;
  fabric?: string;
  color?: string;
  is_featured?: boolean;
  is_popular?: boolean;
  is_festival?: boolean;
  is_active?: boolean;
  image_urls: string[];
}

export async function createProductAction(payload: ProductPayload) {
  await assertAdminAction();
  const db = createAdminClient();

  const slug = payload.slug?.trim() || slugify(payload.title_en || payload.title_bn);

  const { data: product, error } = await db
    .from("products")
    .insert({
      name_bn: payload.title_bn.trim(),
      slug,
      description_bn: payload.description_bn?.trim() || null,
      regular_price: Number(payload.price),
      discount_price: payload.compare_at_price ? Number(payload.compare_at_price) : null,
      stock_quantity: Number(payload.stock_quantity) || 0,
      category_id: payload.category_id || null,
      fabric_bn: payload.fabric?.trim() || null,
      color_bn: payload.color?.trim() || null,
      is_featured: Boolean(payload.is_featured),
      is_popular: Boolean(payload.is_popular),
      is_festival: Boolean(payload.is_festival),
      is_active: payload.is_active ?? true,
    })
    .select("id")
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  if (payload.image_urls.length > 0 && product) {
    const images = payload.image_urls.map((url, idx) => ({
      product_id: product.id,
      image_url: url,
      is_primary: idx === 0,
      sort_order: idx,
    }));
    await db.from("product_images").insert(images);
  }

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/admin/products");
  return { success: true, id: product.id };
}

export async function updateProductAction(id: string, payload: ProductPayload) {
  await assertAdminAction();
  const db = createAdminClient();

  const slug = payload.slug?.trim() || slugify(payload.title_en || payload.title_bn);

  const { error } = await db
    .from("products")
    .update({
      name_bn: payload.title_bn.trim(),
      slug,
      description_bn: payload.description_bn?.trim() || null,
      regular_price: Number(payload.price),
      discount_price: payload.compare_at_price ? Number(payload.compare_at_price) : null,
      stock_quantity: Number(payload.stock_quantity) || 0,
      category_id: payload.category_id || null,
      fabric_bn: payload.fabric?.trim() || null,
      color_bn: payload.color?.trim() || null,
      is_featured: Boolean(payload.is_featured),
      is_popular: Boolean(payload.is_popular),
      is_festival: Boolean(payload.is_festival),
      is_active: payload.is_active ?? true,
    })
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

  await db.from("product_images").delete().eq("product_id", id);
  if (payload.image_urls.length > 0) {
    const images = payload.image_urls.map((url, idx) => ({
      product_id: id,
      image_url: url,
      is_primary: idx === 0,
      sort_order: idx,
    }));
    await db.from("product_images").insert(images);
  }

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/admin/products");
  return { success: true };
}

export async function toggleProductActiveAction(id: string, isActive: boolean) {
  await assertAdminAction();
  const db = createAdminClient();

  const { error } = await db
    .from("products")
    .update({ is_active: isActive })
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/admin/products");
  return { success: true };
}

export async function deleteProductAction(id: string) {
  await assertAdminAction();
  const db = createAdminClient();

  await db.from("product_images").delete().eq("product_id", id);
  const { error } = await db.from("products").delete().eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/admin/products");
  return { success: true };
}

export async function createCategoryAction(payload: {
  name_bn: string;
  name_en?: string;
  slug?: string;
  image_url?: string;
}) {
  await assertAdminAction();
  const db = createAdminClient();

  const slug = payload.slug?.trim() || slugify(payload.name_en || payload.name_bn);
  const { error } = await db.from("categories").insert({
    name_bn: payload.name_bn.trim(),
    slug,
    image_url: payload.image_url || null,
    is_active: true,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/admin/categories");
  return { success: true };
}

export async function updateCategoryAction(
  id: string,
  payload: {
    name_bn: string;
    name_en?: string;
    slug?: string;
    image_url?: string | null;
  }
) {
  await assertAdminAction();
  const db = createAdminClient();

  const slug = payload.slug?.trim() || slugify(payload.name_en || payload.name_bn);
  const { error } = await db
    .from("categories")
    .update({
      name_bn: payload.name_bn.trim(),
      slug,
      image_url: payload.image_url ?? null,
    })
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/admin/categories");
  return { success: true };
}

export async function deleteCategoryAction(id: string) {
  await assertAdminAction();
  const db = createAdminClient();

  const { error } = await db.from("categories").delete().eq("id", id);
  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/admin/categories");
  return { success: true };
}

export async function updateOrderStatusAction(id: string, status: string) {
  await assertAdminAction();
  const db = createAdminClient();

  const { error } = await db.from("orders").update({ status }).eq("id", id);
  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/admin/orders");
  return { success: true };
}

export async function createBannerAction(payload: {
  title_bn: string;
  subtitle_bn?: string;
  image_url: string;
  link_url?: string;
}) {
  await assertAdminAction();
  const db = createAdminClient();

  const { error } = await db.from("banners").insert({
    title_bn: payload.title_bn.trim(),
    subtitle_bn: payload.subtitle_bn?.trim() || null,
    image_url: payload.image_url,
    cta_link: payload.link_url?.trim() || "/shop",
    is_active: true,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/admin/content");
  return { success: true };
}

export async function updateBannerAction(
  id: string,
  payload: {
    title_bn: string;
    subtitle_bn?: string;
    image_url: string;
    link_url?: string;
  }
) {
  await assertAdminAction();
  const db = createAdminClient();

  const { error } = await db
    .from("banners")
    .update({
      title_bn: payload.title_bn.trim(),
      subtitle_bn: payload.subtitle_bn?.trim() || null,
      image_url: payload.image_url,
      cta_link: payload.link_url?.trim() || "/shop",
    })
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/admin/content");
  return { success: true };
}

export async function deleteBannerAction(id: string) {
  await assertAdminAction();
  const db = createAdminClient();

  const { error } = await db.from("banners").delete().eq("id", id);
  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/admin/content");
  return { success: true };
}

import { createPublicClient } from "@/lib/supabase/public";
import {
  DEMO_BANNERS,
  DEMO_CATEGORIES,
  DEMO_HOMEPAGE_SECTIONS,
  DEMO_PRODUCTS,
  DEMO_STORE_SETTINGS,
} from "@/lib/data/demo-data";
import { getEffectivePrice } from "@/lib/format";
import type {
  Banner,
  Category,
  HomepageSection,
  Product,
  StoreSettings,
} from "@/types/database";

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export interface StorefrontHomeData {
  isDemoMode: boolean;
  settings: StoreSettings;
  banners: Banner[];
  sections: HomepageSection[];
  categories: Category[];
  products: Product[];
}

function normalizeProduct(row: Record<string, unknown>): Product {
  const imagesRaw = Array.isArray(row.product_images) ? row.product_images : [];
  const sortedImages = [...imagesRaw].sort(
    (a: Record<string, unknown>, b: Record<string, unknown>) => {
      if (Boolean(a.is_primary) !== Boolean(b.is_primary)) {
        return a.is_primary ? -1 : 1;
      }
      return Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0);
    }
  );

  return {
    ...(row as unknown as Product),
    regular_price: Number(row.regular_price ?? 0),
    discount_price:
      row.discount_price !== null && row.discount_price !== undefined
        ? Number(row.discount_price)
        : null,
    stock_quantity: Number(row.stock_quantity ?? 0),
    category: (row.categories as Category | null) ?? null,
    images: sortedImages as Product["images"],
  };
}

export async function getStoreSettings(): Promise<{
  settings: StoreSettings;
  isDemoMode: boolean;
}> {
  "use cache";
  if (!isSupabaseConfigured()) {
    return { settings: DEMO_STORE_SETTINGS, isDemoMode: true };
  }

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("store_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error || !data) {
      return { settings: DEMO_STORE_SETTINGS, isDemoMode: true };
    }

    return {
      settings: {
        ...data,
        default_delivery_charge: Number(data.default_delivery_charge),
        inside_dhaka_charge: Number(data.inside_dhaka_charge),
        outside_dhaka_charge: Number(data.outside_dhaka_charge),
      },
      isDemoMode: false,
    };
  } catch {
    return { settings: DEMO_STORE_SETTINGS, isDemoMode: true };
  }
}

export async function getHomepageData(): Promise<StorefrontHomeData> {
  "use cache";
  if (!isSupabaseConfigured()) {
    return {
      isDemoMode: true,
      settings: DEMO_STORE_SETTINGS,
      banners: DEMO_BANNERS,
      sections: DEMO_HOMEPAGE_SECTIONS,
      categories: DEMO_CATEGORIES,
      products: DEMO_PRODUCTS,
    };
  }

  try {
    const supabase = createPublicClient();
    const [settingsRes, bannersRes, sectionsRes, categoriesRes, productsRes] =
      await Promise.all([
        supabase.from("store_settings").select("*").eq("id", 1).maybeSingle(),
        supabase
          .from("banners")
          .select("*")
          .eq("is_active", true)
          .order("sort_order", { ascending: true }),
        supabase
          .from("homepage_sections")
          .select("*")
          .order("sort_order", { ascending: true }),
        supabase
          .from("categories")
          .select("*")
          .eq("is_active", true)
          .order("display_order", { ascending: true }),
        supabase
          .from("products")
          .select("*, categories(*), product_images(*)")
          .eq("is_active", true)
          .eq("is_archived", false)
          .order("created_at", { ascending: false })
          .limit(40),
      ]);

    if (productsRes.error || categoriesRes.error) {
      return {
        isDemoMode: true,
        settings: DEMO_STORE_SETTINGS,
        banners: DEMO_BANNERS,
        sections: DEMO_HOMEPAGE_SECTIONS,
        categories: DEMO_CATEGORIES,
        products: DEMO_PRODUCTS,
      };
    }

    const settings = settingsRes.data
      ? {
          ...settingsRes.data,
          default_delivery_charge: Number(
            settingsRes.data.default_delivery_charge
          ),
          inside_dhaka_charge: Number(settingsRes.data.inside_dhaka_charge),
          outside_dhaka_charge: Number(settingsRes.data.outside_dhaka_charge),
        }
      : DEMO_STORE_SETTINGS;

    const products = (productsRes.data ?? []).map((row) =>
      normalizeProduct(row as Record<string, unknown>)
    );

    return {
      isDemoMode: false,
      settings,
      banners: (bannersRes.data as Banner[]) ?? [],
      sections: (sectionsRes.data as HomepageSection[]) ?? [],
      categories: (categoriesRes.data as Category[]) ?? [],
      products,
    };
  } catch {
    return {
      isDemoMode: true,
      settings: DEMO_STORE_SETTINGS,
      banners: DEMO_BANNERS,
      sections: DEMO_HOMEPAGE_SECTIONS,
      categories: DEMO_CATEGORIES,
      products: DEMO_PRODUCTS,
    };
  }
}

export interface ShopFilterParams {
  query?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "newest" | "price_asc" | "price_desc";
  collection?: "new" | "popular" | "offer" | "festival" | "featured";
}

export async function getShopData(filters: ShopFilterParams = {}) {
  const home = await getHomepageData();
  let filtered = [...home.products];

  if (filters.query) {
    const q = filters.query.trim().toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.name_bn.toLowerCase().includes(q) ||
        (p.description_bn ?? "").toLowerCase().includes(q) ||
        (p.fabric_bn ?? "").toLowerCase().includes(q) ||
        (p.category?.name_bn ?? "").toLowerCase().includes(q)
    );
  }

  if (filters.category && filters.category !== "all") {
    filtered = filtered.filter((p) => p.category?.slug === filters.category);
  }

  if (filters.collection === "new") {
    filtered = filtered.filter((p) => p.is_new_arrival);
  } else if (filters.collection === "popular") {
    filtered = filtered.filter((p) => p.is_popular);
  } else if (filters.collection === "offer") {
    filtered = filtered.filter(
      (p) => p.discount_price !== null && p.discount_price < p.regular_price
    );
  } else if (filters.collection === "festival") {
    filtered = filtered.filter((p) => p.is_festival);
  } else if (filters.collection === "featured") {
    filtered = filtered.filter((p) => p.is_featured);
  }

  if (filters.minPrice !== undefined && !Number.isNaN(filters.minPrice)) {
    filtered = filtered.filter(
      (p) => getEffectivePrice(p) >= Number(filters.minPrice)
    );
  }

  if (filters.maxPrice !== undefined && !Number.isNaN(filters.maxPrice)) {
    filtered = filtered.filter(
      (p) => getEffectivePrice(p) <= Number(filters.maxPrice)
    );
  }

  if (filters.sort === "price_asc") {
    filtered.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
  } else if (filters.sort === "price_desc") {
    filtered.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
  }

  return {
    isDemoMode: home.isDemoMode,
    settings: home.settings,
    categories: home.categories,
    products: filtered,
  };
}

export async function getProductBySlug(slug: string): Promise<{
  product: Product | null;
  related: Product[];
  isDemoMode: boolean;
}> {
  "use cache";
  if (!isSupabaseConfigured()) {
    const found = DEMO_PRODUCTS.find((p) => p.slug === slug) ?? null;
    const related = found
      ? DEMO_PRODUCTS.filter(
          (p) => p.id !== found.id && p.category_id === found.category_id
        ).slice(0, 4)
      : [];
    return { product: found, related, isDemoMode: true };
  }

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("products")
      .select("*, categories(*), product_images(*)")
      .eq("slug", slug)
      .eq("is_active", true)
      .eq("is_archived", false)
      .maybeSingle();

    if (error || !data) {
      return { product: null, related: [], isDemoMode: false };
    }

    const product = normalizeProduct(data as Record<string, unknown>);
    let relatedQuery = supabase
      .from("products")
      .select("*, categories(*), product_images(*)")
      .eq("is_active", true)
      .eq("is_archived", false)
      .neq("id", product.id)
      .limit(4);

    if (product.category_id) {
      relatedQuery = relatedQuery.eq("category_id", product.category_id);
    }

    const { data: relatedRows } = await relatedQuery;
    const related = (relatedRows ?? []).map((r) =>
      normalizeProduct(r as Record<string, unknown>)
    );

    return { product, related, isDemoMode: false };
  } catch {
    const found = DEMO_PRODUCTS.find((p) => p.slug === slug) ?? null;
    return { product: found, related: [], isDemoMode: true };
  }
}

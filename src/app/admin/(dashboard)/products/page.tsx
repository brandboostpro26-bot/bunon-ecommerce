import { createAdminClient } from "@/lib/supabase/admin";
import { ProductManager } from "@/components/admin/ProductManager";

export const instant = false;


export default async function AdminProductsPage() {
  const db = createAdminClient();

  const [productsRes, categoriesRes] = await Promise.all([
    db
      .from("products")
      .select("id, name_bn, slug, regular_price, discount_price, stock_quantity, category_id, fabric_bn, color_bn, description_bn, is_featured, is_popular, is_festival, is_active, categories(name_bn), product_images(image_url, is_primary)")
      .order("created_at", { ascending: false }),
    db.from("categories").select("id, name_bn").order("name_bn"),
  ]);

  return (
    <div className="max-w-6xl mx-auto">
      <ProductManager
        products={(productsRes.data as never[]) ?? []}
        categories={(categoriesRes.data as never[]) ?? []}
      />
    </div>
  );
}

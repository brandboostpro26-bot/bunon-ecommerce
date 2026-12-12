import { createAdminClient } from "@/lib/supabase/admin";
import { CategoryManager } from "@/components/admin/CategoryManager";

export const instant = false;


export default async function AdminCategoriesPage() {
  const db = createAdminClient();
  const { data } = await db
    .from("categories")
    .select("id, name_bn, slug, image_url")
    .order("created_at", { ascending: false });

  return (
    <div className="max-w-5xl mx-auto">
      <CategoryManager categories={(data as never[]) ?? []} />
    </div>
  );
}

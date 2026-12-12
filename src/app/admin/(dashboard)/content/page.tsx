import { createAdminClient } from "@/lib/supabase/admin";
import { ContentManager } from "@/components/admin/ContentManager";

export const instant = false;


export default async function AdminContentPage() {
  const db = createAdminClient();
  const { data } = await db
    .from("banners")
    .select("id, title_bn, subtitle_bn, image_url, cta_link")
    .order("created_at", { ascending: false });

  return (
    <div className="max-w-5xl mx-auto">
      <ContentManager banners={(data as never[]) ?? []} />
    </div>
  );
}

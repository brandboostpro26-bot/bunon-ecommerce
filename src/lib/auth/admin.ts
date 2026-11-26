import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/data/storefront";

export interface AdminProfile {
  id: string;
  email: string;
  full_name: string | null;
  role: string;
  is_active: boolean;
}

export async function getAuthenticatedAdmin(): Promise<AdminProfile | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return null;
    }

    // Use admin client if service role key is set, otherwise fall back to authenticated RLS query
    if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const adminDb = createAdminClient();
      const { data: adminRow } = await adminDb
        .from("admins")
        .select("*")
        .eq("id", user.id)
        .eq("is_active", true)
        .maybeSingle();

      return (adminRow as AdminProfile | null) ?? null;
    }

    const { data: adminRow } = await supabase
      .from("admins")
      .select("*")
      .eq("id", user.id)
      .eq("is_active", true)
      .maybeSingle();

    return (adminRow as AdminProfile | null) ?? null;
  } catch {
    return null;
  }
}

export async function requireAdmin(): Promise<AdminProfile> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect("/admin/login");
  }
  return admin;
}

export async function assertAdminAction(): Promise<AdminProfile> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    throw new Error("অননুমোদিত প্রবেশ। অনুগ্রহ করে অ্যাডমিন অ্যাকাউন্ট দিয়ে লগইন করুন।");
  }
  return admin;
}


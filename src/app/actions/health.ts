"use server";

export async function getSystemStatusAction() {
  const hasUrl = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const hasAnonKey = Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  return {
    ok: true,
    supabaseReady: hasUrl && hasAnonKey,
    bucket: process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET || "bunon-media",
  };
}


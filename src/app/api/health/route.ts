import { NextResponse } from "next/server";

export async function GET() {
  const hasSupabaseUrl = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const hasSupabaseAnonKey = Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  return NextResponse.json({
    status: "ok",
    app: "bunon-ecommerce",
    supabaseConfigured: hasSupabaseUrl && hasSupabaseAnonKey,
    storageBucket:
      process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET || "bunon-media",
  });
}


# Bunon (বুনন) — Bengali Saree E-commerce

Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui + Supabase starter project for **Bunon (bunonnbd.com)**.

## Technology Stack

- **Framework:** Next.js 16 (App Router) + React 19
- **Language:** TypeScript
- **Styling & UI:** Tailwind CSS v4 + shadcn/ui + Lucide Icons
- **Database, Auth & Storage:** Supabase (`@supabase/supabase-js` + `@supabase/ssr`)
- **Server Logic:** Next.js Server Actions (`src/app/actions/`) & Route Handlers (`src/app/api/`)

## Local Setup

1. Install dependencies (if cloning fresh):

```bash
npm install
```

2. Create `.env.local` from `.env.example`:

```bash
cp .env.example .env.local
```

Fill in your Supabase project credentials:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server-only)
- `NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET=bunon-media`

3. Run the development server:

```bash
npm run dev
```

4. Lint and production build:

```bash
npm run lint
npm run build
```

## Supabase Structure

- `src/lib/supabase/client.ts` — Browser Supabase client
- `src/lib/supabase/server.ts` — Server Component / Action / Route Handler Supabase client
- `src/lib/supabase/admin.ts` — Server-only Service Role client
- `src/lib/supabase/storage.ts` — `bunon-media` bucket & folder constants (`products`, `banners`, `categories`, `branding`)
- `src/lib/supabase/proxy.ts` & `src/proxy.ts` — Next.js 16 session refresh and `/admin` route guard
# Bengali-Saree-E-commerce

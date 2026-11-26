import { createBrowserClient } from "@supabase/ssr";

/**
 * Klien Supabase di browser — HANYA untuk mengunggah berkas langsung ke Storage.
 * Alasan: berkas sampai 10 MB tidak boleh lewat Server Action (batas body Vercel
 * ±4,5 MB). Sesi dibaca dari cookie yang sama dengan server; aturan RLS Storage
 * (hanya anggota) tetap berlaku. Pencatatan ke database tetap lewat Server Action.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}

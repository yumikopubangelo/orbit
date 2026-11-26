import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type Anggota = {
  id: string;
  nama: string;
  email: string;
  divisi: string;
  jabatan: string;
  pengurus_inti: boolean;
};

/**
 * Pengecekan login di server (lapis kedua setelah proxy.ts) + profil anggota.
 *  - tanpa sesi valid            -> redirect /login
 *  - sesi valid tapi bukan anggota -> null (layout menampilkan pesan, bukan data)
 * cache(): dalam satu request cukup sekali verifikasi + satu query.
 */
export const anggotaSaya = cache(async (): Promise<Anggota | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const sub = data?.claims?.sub;
  if (error || !sub) redirect("/login");
  const { data: a } = await supabase
    .from("anggota")
    .select("id, nama, email, divisi, jabatan, pengurus_inti")
    .eq("id", sub)
    .maybeSingle();
  return a;
});

/** Untuk halaman di dalam (app): layout sudah menjamin anggotanya ada. */
export async function wajibAnggota(): Promise<Anggota> {
  const a = await anggotaSaya();
  if (!a) redirect("/login");
  return a;
}

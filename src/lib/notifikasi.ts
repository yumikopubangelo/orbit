import "server-only";
import { wajibAnggota } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type JenisNotifikasi = "pengumuman" | "tugas" | "dokumen";

export type BarisNotifikasi = {
  id: number;
  jenis: JenisNotifikasi;
  judul: string;
  keterangan: string | null;
  tautan: string;
  dibaca_pada: string | null;
  created_at: string;
};

export type FilterNotifikasi = {
  status?: string; // "belum-dibaca" | "sudah-dibaca"
  jenis?: string;  // "pengumuman" | "tugas" | "dokumen"
};

export async function daftarNotifikasi(f: FilterNotifikasi): Promise<{
  daftar: BarisNotifikasi[];
  total: number;
  belumDibaca: number;
}> {
  const [saya, supabase] = await Promise.all([wajibAnggota(), createClient()]);
  const { data, error } = await supabase
    .from("notifikasi")
    .select("id, jenis, judul, keterangan, tautan, dibaca_pada, created_at")
    .eq("anggota_id", saya.id)
    .order("created_at", { ascending: false })
    .limit(200)
    .overrideTypes<BarisNotifikasi[], { merge: false }>();
  if (error) throw error;

  const belumDibaca = data.filter((n) => !n.dibaca_pada).length;

  const daftar = data.filter((n) => {
    if (f.status === "belum-dibaca" && n.dibaca_pada !== null) return false;
    if (f.status === "sudah-dibaca" && n.dibaca_pada === null) return false;
    if (f.jenis && n.jenis !== f.jenis) return false;
    return true;
  });

  return {
    daftar,
    total: data.length,
    belumDibaca,
  };
}

import "server-only";
import { createClient } from "@/lib/supabase/server";
import { BUCKET, type JenisDokumen, type StatusDokumen } from "@/lib/konstanta";

export type Kegiatan = { id: number; slug: string; nama: string; tahun: number };

export type BarisDokumen = {
  id: number;
  nama: string;
  jenis: JenisDokumen;
  status: StatusDokumen;
  created_at: string;
  updated_at: string;
  kegiatan: { slug: string; nama: string; tahun: number };
  anggota: { nama: string };
};

export type Versi = {
  id: number;
  nomor: number;
  path: string;
  nama_berkas: string;
  ukuran: number;
  tipe_mime: string;
  catatan: string | null;
  created_at: string;
  anggota: { nama: string };
  url: string | null; // URL bertanda tangan (10 menit), dibuat di server
};

export type DetailDokumen = BarisDokumen & {
  keterangan: string | null;
  folder: string;
  versi: Versi[]; // terbaru dulu
};

export type FilterDokumen = { q?: string; kegiatan?: string; jenis?: string; tahun?: string };

/** Kata kunci untuk ILIKE: % dan _ di-escape supaya diperlakukan sebagai huruf biasa. */
const polaCari = (q: string) => `%${q.replace(/[\\%_]/g, (c) => "\\" + c)}%`;

export async function daftarKegiatan(): Promise<Kegiatan[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("kegiatan").select("id, slug, nama, tahun")
    .order("tahun", { ascending: false }).order("nama");
  if (error) throw error;
  return data;
}

export async function daftarDokumen(f: FilterDokumen): Promise<BarisDokumen[]> {
  const supabase = await createClient();
  let kueri = supabase
    .from("dokumen")
    .select("id, nama, jenis, status, created_at, updated_at, kegiatan!inner(slug, nama, tahun), anggota(nama)")
    .order("status") // berlaku dulu, lalu arsip (urutan enum)
    .order("updated_at", { ascending: false })
    .limit(200);
  if (f.q?.trim()) kueri = kueri.ilike("nama", polaCari(f.q.trim()));
  if (f.kegiatan) kueri = kueri.eq("kegiatan.slug", f.kegiatan);
  if (f.jenis) kueri = kueri.eq("jenis", f.jenis as JenisDokumen);
  if (f.tahun && /^\d{4}$/.test(f.tahun)) kueri = kueri.eq("kegiatan.tahun", Number(f.tahun));
  const { data, error } = await kueri.overrideTypes<BarisDokumen[], { merge: false }>();
  if (error) throw error;
  return data;
}

export async function detailDokumen(id: number): Promise<DetailDokumen | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("dokumen")
    .select(`id, nama, jenis, status, keterangan, folder, created_at, updated_at,
             kegiatan(slug, nama, tahun), anggota(nama),
             versi:dokumen_versi(id, nomor, path, nama_berkas, ukuran, tipe_mime, catatan, created_at, anggota(nama))`)
    .eq("id", id)
    .order("nomor", { referencedTable: "dokumen_versi", ascending: false })
    .maybeSingle()
    .overrideTypes<Omit<DetailDokumen, "versi"> & { versi: Omit<Versi, "url">[] }, { merge: false }>();
  if (error) throw error;
  if (!data) return null;

  // URL unduh/pratinjau berumur pendek; bucket privat, jadi tak ada URL permanen.
  const paths = data.versi.map((v) => v.path);
  const { data: tanda } = paths.length
    ? await supabase.storage.from(BUCKET).createSignedUrls(paths, 600)
    : { data: [] as { path: string | null; signedUrl: string }[] };
  const urlPer = new Map((tanda ?? []).map((t) => [t.path, t.signedUrl]));
  return { ...data, versi: data.versi.map((v) => ({ ...v, url: urlPer.get(v.path) ?? null })) };
}

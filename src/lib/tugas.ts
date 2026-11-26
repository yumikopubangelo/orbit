import "server-only";
import { wajibAnggota } from "@/lib/auth";
import type { StatusTugas } from "@/lib/konstanta";
import { createClient } from "@/lib/supabase/server";

export type BarisTugas = {
  id: number;
  judul: string;
  deskripsi: string | null;
  status: StatusTugas;
  tenggat: string | null;
  penting: boolean;
  ditugaskan_ke: string | null;
  dibuat_oleh: string;
  created_at: string;
  updated_at: string;
  kegiatan: { id: number; slug: string; nama: string } | null;
  ditugaskan: { id: string; nama: string; divisi: string; jabatan: string } | null;
  pembuat: { id: string; nama: string };
};

export type FilterTugas = {
  q?: string;
  filter?: string;   // "saya" | "penting"
  kegiatan?: string; // slug kegiatan
  tab?: string;      // tab aktif di ponsel: "belum" | "sedang" | "selesai"
  sorot?: string;    // id tugas yang disorot (dari notifikasi / beranda)
};

export type PilihanAnggota = {
  id: string;
  nama: string;
  divisi: string;
  jabatan: string;
  pengurus_inti: boolean;
};

export async function daftarTugas(f: FilterTugas): Promise<{
  semua: BarisTugas[];
  perStatus: Record<StatusTugas, BarisTugas[]>;
  totalTampil: number;
  tugasSayaAktif: number;
}> {
  const [saya, supabase] = await Promise.all([wajibAnggota(), createClient()]);
  const { data, error } = await supabase
    .from("tugas")
    .select(`id, judul, deskripsi, status, tenggat, penting, ditugaskan_ke, dibuat_oleh, created_at, updated_at,
             kegiatan(id, slug, nama),
             ditugaskan:anggota!ditugaskan_ke(id, nama, divisi, jabatan),
             pembuat:anggota!dibuat_oleh(id, nama)`)
    .order("penting", { ascending: false })
    .order("tenggat", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(200)
    .overrideTypes<BarisTugas[], { merge: false }>();
  if (error) throw error;

  const tugasSayaAktif = data.filter((t) => t.ditugaskan_ke === saya.id && t.status !== "selesai").length;
  const q = f.q?.trim().toLowerCase();

  const tersaring = data.filter((t) => {
    if (q) {
      const cocok =
        t.judul.toLowerCase().includes(q) ||
        (t.deskripsi?.toLowerCase().includes(q) ?? false) ||
        (t.ditugaskan?.nama.toLowerCase().includes(q) ?? false) ||
        (t.kegiatan?.nama.toLowerCase().includes(q) ?? false);
      if (!cocok) return false;
    }
    if (f.filter === "saya" && t.ditugaskan_ke !== saya.id) return false;
    if (f.filter === "penting" && !t.penting) return false;
    if (f.kegiatan && t.kegiatan?.slug !== f.kegiatan) return false;
    return true;
  });

  const perStatus: Record<StatusTugas, BarisTugas[]> = {
    belum: [],
    sedang: [],
    selesai: [],
  };
  for (const t of tersaring) {
    perStatus[t.status]?.push(t);
  }

  return {
    semua: data,
    perStatus,
    totalTampil: tersaring.length,
    tugasSayaAktif,
  };
}

export async function daftarAnggota(): Promise<PilihanAnggota[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("anggota")
    .select("id, nama, divisi, jabatan, pengurus_inti")
    .order("pengurus_inti", { ascending: false })
    .order("nama");
  if (error) throw error;
  return data;
}

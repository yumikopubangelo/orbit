import "server-only";
import { wajibAnggota } from "@/lib/auth";
import { labelPengirim } from "@/lib/format";
import type { JenisDokumen, PenerimaPengumuman, TingkatPengumuman } from "@/lib/konstanta";
import { createClient } from "@/lib/supabase/server";

export type BarisPengumuman = {
  id: number;
  judul: string;
  isi: string;
  tingkat: TingkatPengumuman;
  penerima: PenerimaPengumuman;
  divisi: string | null;
  perlu_konfirmasi: boolean;
  dibuat_oleh: string;
  created_at: string;
  anggota: { nama: string; divisi: string; jabatan: string; pengurus_inti: boolean };
  dokumen: { id: number; nama: string } | null;
  sudah_dibaca: boolean;
  dibaca_pada: string | null;
  jumlah_baca: number;
  total_penerima: number;
};

export type PembacaPengumuman = {
  anggota_id: string;
  created_at: string;
  anggota: { nama: string; divisi: string; jabatan: string; pengurus_inti: boolean };
};

export type DetailPengumuman = Omit<BarisPengumuman, "dokumen"> & {
  dokumen: { id: number; nama: string; jenis: JenisDokumen; kegiatan: { slug: string; nama: string } } | null;
  pembaca: PembacaPengumuman[];
};

export type FilterPengumuman = {
  q?: string;
  status?: string;
  tingkat?: string;
  penerima?: string;
};

type MentahPengumuman = Omit<BarisPengumuman, "sudah_dibaca" | "dibaca_pada" | "jumlah_baca" | "total_penerima">;
type StatistikRow = { pengumuman_id: number; jumlah_baca: number; total_penerima: number };

export async function daftarPengumuman(f: FilterPengumuman): Promise<{
  daftar: BarisPengumuman[];
  total: number;
  perluKonfirmasi: number;
}> {
  const [saya, supabase] = await Promise.all([wajibAnggota(), createClient()]);
  const [{ data: baris, error }, { data: bacaan }] = await Promise.all([
    supabase
      .from("pengumuman")
      .select("id, judul, isi, tingkat, penerima, divisi, perlu_konfirmasi, dibuat_oleh, created_at, anggota!dibuat_oleh(nama, divisi, jabatan, pengurus_inti), dokumen(id, nama)")
      .order("created_at", { ascending: false })
      .limit(200)
      .overrideTypes<MentahPengumuman[], { merge: false }>(),
    supabase
      .from("pengumuman_baca")
      .select("pengumuman_id, created_at")
      .eq("anggota_id", saya.id),
  ]);
  if (error) throw error;

  const ids = baris.map((p) => p.id);
  const { data: stat } = ids.length
    ? await supabase.rpc("statistik_pengumuman", { p_ids: ids })
    : { data: null };

  const bacaPerId = new Map((bacaan ?? []).map((b) => [Number(b.pengumuman_id), b.created_at as string]));
  const statPerId = new Map(((stat ?? []) as StatistikRow[]).map((s) => [Number(s.pengumuman_id), s]));

  const semua: BarisPengumuman[] = baris.map((p) => {
    const dibaca_pada = bacaPerId.get(p.id) ?? null;
    const st = statPerId.get(p.id);
    return {
      ...p,
      sudah_dibaca: dibaca_pada !== null,
      dibaca_pada,
      jumlah_baca: st?.jumlah_baca ?? (dibaca_pada ? 1 : 0),
      total_penerima: st?.total_penerima ?? 1,
    };
  });

  const perluKonfirmasi = semua.filter((p) => p.perlu_konfirmasi && !p.sudah_dibaca).length;
  const q = f.q?.trim().toLowerCase();

  const daftar = semua.filter((p) => {
    if (q) {
      const cocok =
        p.judul.toLowerCase().includes(q) ||
        p.isi.toLowerCase().includes(q) ||
        labelPengirim(p.anggota).toLowerCase().includes(q);
      if (!cocok) return false;
    }
    if (f.status === "perlu-konfirmasi" && (p.sudah_dibaca || !p.perlu_konfirmasi)) return false;
    if (f.status === "sudah-dibaca" && !p.sudah_dibaca) return false;
    if (f.tingkat && p.tingkat !== f.tingkat) return false;
    if (f.penerima && p.penerima !== f.penerima) return false;
    return true;
  });

  return { daftar, total: semua.length, perluKonfirmasi };
}

export async function detailPengumuman(id: number): Promise<DetailPengumuman | null> {
  const [saya, supabase] = await Promise.all([wajibAnggota(), createClient()]);
  const { data, error } = await supabase
    .from("pengumuman")
    .select(`id, judul, isi, tingkat, penerima, divisi, perlu_konfirmasi, dibuat_oleh, created_at,
             anggota!dibuat_oleh(nama, divisi, jabatan, pengurus_inti),
             dokumen(id, nama, jenis, kegiatan(slug, nama))`)
    .eq("id", id)
    .maybeSingle()
    .overrideTypes<
      Omit<DetailPengumuman, "sudah_dibaca" | "dibaca_pada" | "jumlah_baca" | "total_penerima" | "pembaca">,
      { merge: false }
    >();
  if (error) throw error;
  if (!data) return null;

  const [{ data: pembaca }, { data: stat }] = await Promise.all([
    supabase
      .from("pengumuman_baca")
      .select("anggota_id, created_at, anggota!anggota_id(nama, divisi, jabatan, pengurus_inti)")
      .eq("pengumuman_id", id)
      .order("created_at", { ascending: true })
      .overrideTypes<PembacaPengumuman[], { merge: false }>(),
    supabase
      .rpc("statistik_pengumuman", { p_ids: [id] }),
  ]);

  const daftarPembaca = pembaca ?? [];
  const bacaSaya = daftarPembaca.find((b) => b.anggota_id === saya.id);
  const st = ((stat ?? []) as StatistikRow[])[0];

  return {
    ...data,
    sudah_dibaca: Boolean(bacaSaya),
    dibaca_pada: bacaSaya?.created_at ?? null,
    jumlah_baca: st?.jumlah_baca ?? daftarPembaca.length,
    total_penerima: st?.total_penerima ?? Math.max(1, daftarPembaca.length),
    pembaca: daftarPembaca,
  };
}

export type PilihanDokumen = { id: number; nama: string; kegiatan: { nama: string } };

export async function pilihanDokumen(): Promise<PilihanDokumen[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("dokumen")
    .select("id, nama, kegiatan(nama)")
    .eq("status", "berlaku")
    .order("updated_at", { ascending: false })
    .overrideTypes<PilihanDokumen[], { merge: false }>();
  if (error) throw error;
  return data;
}

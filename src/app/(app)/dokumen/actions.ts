"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { wajibAnggota } from "@/lib/auth";
import { BERKAS_DIIZINKAN, folderUntuk, UKURAN_MAKS } from "@/lib/konstanta";
import { createClient } from "@/lib/supabase/server";

/*
 * Alur unggah: (1) browser mengunggah berkas langsung ke Storage (lihat
 * lib/supabase/browser.ts), (2) Server Action ini mencatatnya di database.
 * Data dari browser divalidasi ulang di sini; bucket juga menolak tipe/ukuran lain.
 */
const Berkas = z.object({
  path: z.string().regex(/^dokumen\/[0-9a-f-]{36}\/[\w.\-]{1,120}$/, "Jalur berkas tidak sah"),
  nama_berkas: z.string().trim().min(1).max(200),
  ukuran: z.number().int().positive().max(UKURAN_MAKS, "Berkas melebihi 10 MB"),
  tipe_mime: z.string().refine((t) => t in BERKAS_DIIZINKAN, "Hanya PDF, DOCX, atau XLSX"),
});

const DokumenBaru = z.object({
  nama: z.string().trim().min(1, "Nama dokumen wajib diisi").max(120),
  kegiatan_id: z.number().int().positive("Pilih kegiatan"),
  jenis: z.enum(["proposal", "lpj", "rab", "surat"], { message: "Pilih jenis dokumen" }),
  keterangan: z.string().trim().max(300).optional(),
  berkas: Berkas,
});

export type HasilAksi = { galat?: string; nomor?: number };

export async function buatDokumen(input: z.input<typeof DokumenBaru>): Promise<HasilAksi> {
  await wajibAnggota();
  const cek = DokumenBaru.safeParse(input);
  if (!cek.success) return { galat: cek.error.issues[0]?.message ?? "Data tidak lengkap" };
  const d = cek.data;

  const supabase = await createClient();
  const { data: keg } = await supabase.from("kegiatan").select("nama").eq("id", d.kegiatan_id).maybeSingle();
  if (!keg) return { galat: "Kegiatan tidak ditemukan" };

  const { data: id, error } = await supabase.rpc("buat_dokumen", {
    p_nama: d.nama, p_jenis: d.jenis, p_kegiatan_id: d.kegiatan_id, p_keterangan: d.keterangan ?? "",
    p_folder: folderUntuk(keg.nama, d.jenis), p_path: d.berkas.path, p_nama_berkas: d.berkas.nama_berkas,
    p_ukuran: d.berkas.ukuran, p_tipe_mime: d.berkas.tipe_mime,
  });
  if (error) return { galat: "Gagal menyimpan dokumen. Coba lagi." };

  revalidatePath("/dokumen");
  redirect(`/dokumen/${id}?ok=baru`);
}

export async function tambahVersi(dokumenId: number, berkas: z.input<typeof Berkas>, catatan: string): Promise<HasilAksi> {
  await wajibAnggota();
  const cek = Berkas.safeParse(berkas);
  if (!cek.success) return { galat: cek.error.issues[0]?.message ?? "Berkas tidak sah" };
  if (!Number.isInteger(dokumenId) || dokumenId <= 0) return { galat: "Dokumen tidak sah" };

  const supabase = await createClient();
  const { data: nomor, error } = await supabase.rpc("tambah_versi", {
    p_dokumen_id: dokumenId, p_path: cek.data.path, p_nama_berkas: cek.data.nama_berkas,
    p_ukuran: cek.data.ukuran, p_tipe_mime: cek.data.tipe_mime, p_catatan: catatan.trim().slice(0, 300),
  });
  if (error) return { galat: "Gagal mencatat versi baru. Coba lagi." };

  revalidatePath(`/dokumen/${dokumenId}`);
  revalidatePath("/dokumen");
  return { nomor };
}

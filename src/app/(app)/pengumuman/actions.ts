"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { wajibAnggota } from "@/lib/auth";
import { DIVISI_PILIHAN } from "@/lib/konstanta";
import { createClient } from "@/lib/supabase/server";

const PengumumanBaru = z
  .object({
    judul: z.string().trim().min(1, "Judul pengumuman wajib diisi").max(150),
    isi: z.string().trim().min(1, "Isi pengumuman wajib diisi").max(2000),
    tingkat: z.enum(["biasa", "penting"], { message: "Pilih tingkat pengumuman" }),
    penerima: z.enum(["semua", "pengurus_inti", "divisi"], { message: "Pilih sasaran penerima" }),
    divisi: z.string().trim().optional(),
    perlu_konfirmasi: z.boolean(),
    dokumen_id: z.number().int().positive().nullable().optional(),
  })
  .refine(
    (d) => d.penerima !== "divisi" || (d.divisi && (DIVISI_PILIHAN as readonly string[]).includes(d.divisi)),
    { message: "Pilih divisi tujuan", path: ["divisi"] },
  );

export type HasilAksiPengumuman = { galat?: string };

export async function buatPengumuman(input: z.input<typeof PengumumanBaru>): Promise<HasilAksiPengumuman> {
  const saya = await wajibAnggota();
  const cek = PengumumanBaru.safeParse(input);
  if (!cek.success) return { galat: cek.error.issues[0]?.message ?? "Data tidak lengkap" };
  const d = cek.data;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pengumuman")
    .insert({
      judul: d.judul,
      isi: d.isi,
      tingkat: d.tingkat,
      penerima: d.penerima,
      divisi: d.penerima === "divisi" ? d.divisi! : null,
      perlu_konfirmasi: d.perlu_konfirmasi,
      dokumen_id: d.dokumen_id ?? null,
      dibuat_oleh: saya.id,
    })
    .select("id")
    .single();
  if (error || !data) return { galat: "Gagal menyimpan pengumuman. Coba lagi." };

  revalidatePath("/pengumuman");
  revalidatePath("/");
  redirect(`/pengumuman/${data.id}?ok=baru`);
}

export async function konfirmasiBaca(pengumumanId: number): Promise<HasilAksiPengumuman> {
  const saya = await wajibAnggota();
  if (!Number.isInteger(pengumumanId) || pengumumanId <= 0) {
    return { galat: "Pengumuman tidak sah" };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("pengumuman_baca")
    .insert({ pengumuman_id: pengumumanId, anggota_id: saya.id });
  // 23505 = sudah pernah dikonfirmasi sebelumnya (idempoten).
  if (error && error.code !== "23505") {
    return { galat: "Gagal menyimpan konfirmasi baca. Coba lagi." };
  }

  revalidatePath(`/pengumuman/${pengumumanId}`);
  revalidatePath("/pengumuman");
  revalidatePath("/");
  return {};
}

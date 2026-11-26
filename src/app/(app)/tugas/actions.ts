"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { wajibAnggota } from "@/lib/auth";
import type { StatusTugas } from "@/lib/konstanta";
import { createClient } from "@/lib/supabase/server";

const TugasBaru = z.object({
  judul: z.string().trim().min(1, "Judul tugas wajib diisi").max(150),
  deskripsi: z.string().trim().max(500).optional(),
  status: z.enum(["belum", "sedang", "selesai"]).default("belum"),
  tenggat: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal tenggat tidak sah")
    .nullable()
    .optional(),
  penting: z.boolean().default(false),
  kegiatan_id: z.number().int().positive().nullable().optional(),
  ditugaskan_ke: z.string().uuid("Anggota tujuan tidak sah").nullable().optional(),
});

export type HasilAksiTugas = { galat?: string; id?: number; status?: StatusTugas };

export async function tambahTugas(input: z.input<typeof TugasBaru>): Promise<HasilAksiTugas> {
  const saya = await wajibAnggota();
  const cek = TugasBaru.safeParse(input);
  if (!cek.success) return { galat: cek.error.issues[0]?.message ?? "Data tugas tidak lengkap" };
  const d = cek.data;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tugas")
    .insert({
      judul: d.judul,
      deskripsi: d.deskripsi ? d.deskripsi : null,
      status: d.status,
      tenggat: d.tenggat ?? null,
      penting: d.penting,
      kegiatan_id: d.kegiatan_id ?? null,
      ditugaskan_ke: d.ditugaskan_ke ?? null,
      dibuat_oleh: saya.id,
    })
    .select("id, status")
    .single();
  if (error || !data) return { galat: "Gagal menyimpan tugas. Coba lagi." };

  revalidatePath("/tugas");
  revalidatePath("/");
  return { id: Number(data.id), status: data.status as StatusTugas };
}

const StatusSah = z.enum(["belum", "sedang", "selesai"], { message: "Status tugas tidak sah" });

export async function pindahStatusTugas(tugasId: number, statusBaru: StatusTugas): Promise<HasilAksiTugas> {
  await wajibAnggota();
  if (!Number.isInteger(tugasId) || tugasId <= 0) return { galat: "Tugas tidak sah" };
  const cek = StatusSah.safeParse(statusBaru);
  if (!cek.success) return { galat: "Status tugas tidak sah" };

  const supabase = await createClient();
  const { error } = await supabase
    .from("tugas")
    .update({ status: cek.data })
    .eq("id", tugasId);
  if (error) return { galat: "Gagal memperbarui status tugas. Coba lagi." };

  revalidatePath("/tugas");
  revalidatePath("/");
  return { status: cek.data };
}

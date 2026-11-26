"use server";

import { revalidatePath } from "next/cache";
import { wajibAnggota } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type HasilAksiNotifikasi = { galat?: string };

export async function tandaiNotifikasiDibaca(id: number): Promise<HasilAksiNotifikasi> {
  const saya = await wajibAnggota();
  if (!Number.isInteger(id) || id <= 0) return { galat: "Notifikasi tidak sah" };

  const supabase = await createClient();
  // Hak akses kolom: hanya dibaca_pada yang boleh diubah oleh authenticated (0002_hak_akses.sql).
  const { error } = await supabase
    .from("notifikasi")
    .update({ dibaca_pada: new Date().toISOString() })
    .eq("id", id)
    .eq("anggota_id", saya.id)
    .is("dibaca_pada", null);
  if (error) return { galat: "Gagal memperbarui status notifikasi." };

  revalidatePath("/notifikasi");
  revalidatePath("/", "layout");
  return {};
}

export async function tandaiSemuaNotifikasiDibaca(): Promise<HasilAksiNotifikasi> {
  const saya = await wajibAnggota();
  const supabase = await createClient();
  const { error } = await supabase
    .from("notifikasi")
    .update({ dibaca_pada: new Date().toISOString() })
    .eq("anggota_id", saya.id)
    .is("dibaca_pada", null);
  if (error) return { galat: "Gagal menandai semua notifikasi." };

  revalidatePath("/notifikasi");
  revalidatePath("/", "layout");
  return {};
}

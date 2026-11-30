"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/browser";
import { BUCKET } from "@/lib/konstanta";
import { cekBerkas, namaAman, tipeBerkas } from "@/lib/unggah";
import { ukuranBerkas } from "@/lib/format";
import { tambahVersi } from "../actions";

/*
 * Modal "Unggah Versi Baru" = Figma 10/11 v2 (temuan T2): dulu "Ganti Berkas", yang
 * membuat peserta uji takut berkas lama hilang. Teks modal kini menegaskan versi lama
 * tetap tersimpan. Pakai <dialog> bawaan: fokus terkunci di modal, Esc menutup.
 */
export function UnggahVersiBaru({ dokumenId, sekarang }: {
  dokumenId: number;
  sekarang: { nama: string; nomor: number; ukuran: string };
}) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [berkas, setBerkas] = useState<File | null>(null);
  const [catatan, setCatatan] = useState("");
  const [galat, setGalat] = useState("");
  const [sibuk, setSibuk] = useState(false);
  const [berhasil, setBerhasil] = useState("");

  function pilih(f: File | undefined) {
    setGalat("");
    if (!f) return;
    const masalah = cekBerkas(f.name, f.type, f.size);
    if (masalah) { setBerkas(null); setGalat(masalah); return; }
    setBerkas(f);
  }

  function tutup() {
    dialog.current?.close();
    setBerkas(null); setCatatan(""); setGalat("");
  }

  async function unggah() {
    if (!berkas) return;
    setSibuk(true); setGalat("");
    const tipe = tipeBerkas(berkas.name, berkas.type);
    const path = `dokumen/${crypto.randomUUID()}/${namaAman(berkas.name)}`;
    const { error } = await createClient().storage.from(BUCKET).upload(path, berkas, { contentType: tipe, upsert: false });
    if (error) { setSibuk(false); setGalat("Unggah gagal. Periksa koneksi lalu coba lagi."); return; }
    const hasil = await tambahVersi(dokumenId, { path, nama_berkas: berkas.name, ukuran: berkas.size, tipe_mime: tipe }, catatan);
    setSibuk(false);
    if (hasil.galat) { setGalat(hasil.galat); return; }
    tutup();
    setBerhasil(`Versi ${hasil.nomor} tersimpan. Versi ${sekarang.nomor} tetap ada di riwayat.`);
    router.refresh();
  }

  return (
    <>
      <button type="button" onClick={() => { setBerhasil(""); dialog.current?.showModal(); }}
        className="tombol w-full bg-neutral">
        <Image src="/ikon/unggah.svg" alt="" width={20} height={20} />
        Unggah Versi Baru
      </button>
      {berhasil && <p role="status" className="rounded-kartu bg-success px-4 py-2 text-caption font-medium text-[#06281e]">{berhasil}</p>}

      <dialog ref={dialog} aria-labelledby="judul-versi" onClose={() => { setBerkas(null); setGalat(""); }}
        className="m-auto w-[min(560px,calc(100%-2rem))] rounded-kartu border border-subtle bg-card p-0 backdrop:bg-black/65">
        <div className="flex flex-col gap-4 p-6">
          <h2 id="judul-versi" className="text-title text-ink">Unggah Versi Baru</h2>
          <p className="text-body text-muted">
            Pilih berkas versi terbaru. Versi sebelumnya <strong className="font-normal text-ink">tetap tersimpan</strong> di
            Riwayat versi dan masih bisa dibuka.
          </p>
          <div className="flex items-center gap-3 rounded-kartu bg-surface px-4 py-3">
            <Image src="/ikon/berkas.svg" alt="" width={24} height={24} className="shrink-0" />
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-body text-ink">{sekarang.nama}</span>
              <span className="text-caption text-muted">Versi {sekarang.nomor} saat ini · {sekarang.ukuran}</span>
            </span>
          </div>

          <label className="flex cursor-pointer flex-col items-center gap-2 rounded-kartu border border-dashed border-ink p-6 text-center">
            <span className="text-body text-ink">{berkas ? berkas.name : "Klik untuk memilih berkas versi baru"}</span>
            <span className="text-caption text-muted">
              {berkas ? `${ukuranBerkas(berkas.size)} · akan menjadi versi ${sekarang.nomor + 1}` : "PDF, DOCX, atau XLSX · maks. 10 MB"}
            </span>
            <span className="tombol border border-subtle bg-card hover:bg-surface">{berkas ? "Pilih Berkas Lain" : "Pilih Berkas"}</span>
            <input type="file" className="sr-only" accept=".pdf,.docx,.xlsx"
              onChange={(e) => pilih(e.target.files?.[0])} />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-body text-ink">Catatan perubahan (opsional)</span>
            <input value={catatan} onChange={(e) => setCatatan(e.target.value)} maxLength={300}
              placeholder="Contoh: revisi anggaran konsumsi" className="masukan" />
          </label>

          {galat && <p role="alert" className="rounded-kartu bg-danger px-4 py-2 text-caption text-white">{galat}</p>}
          {!berkas && !galat && <p className="text-caption text-muted">Pilih berkas dulu untuk mengaktifkan tombol Unggah.</p>}

          <div className="flex flex-col-reverse gap-2 md:flex-row md:justify-end md:gap-4">
            <button type="button" onClick={tutup} className="tombol border border-subtle bg-card hover:bg-surface">Batal</button>
            <button type="button" onClick={unggah} disabled={!berkas || sibuk} className="tombol bg-brand text-white">
              <Image src="/ikon/unggah-putih.svg" alt="" width={20} height={20} />
              {sibuk ? "Mengunggah…" : "Unggah Versi Baru"}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}

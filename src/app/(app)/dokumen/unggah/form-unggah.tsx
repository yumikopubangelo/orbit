"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/browser";
import { BERKAS_DIIZINKAN, BUCKET, folderUntuk, JENIS, type JenisDokumen } from "@/lib/konstanta";
import { ukuranBerkas } from "@/lib/format";
import { cekBerkas, namaAman, namaDariBerkas, tipeBerkas } from "@/lib/unggah";
import { buatDokumen } from "../actions";

/*
 * Temuan usability T3 ("salah klik terbanyak di unggah berkas") -> v2:
 *  - alur dibagi Langkah 1 (pilih berkas) dan Langkah 2 (lengkapi detail)
 *  - kolom wajib bertanda *
 *  - tombol Unggah tampil NONAKTIF + keterangan apa yang masih kurang
 * "Pilih dari Google Drive" ditampilkan nonaktif: Google Drive disimulasikan.
 */
export function FormUnggah({ kegiatan, kegiatanAwal }: { kegiatan: { id: number; nama: string }[]; kegiatanAwal?: number }) {
  const input = useRef<HTMLInputElement>(null);
  const [berkas, setBerkas] = useState<File | null>(null);
  const [nama, setNama] = useState("");
  const [kegiatanId, setKegiatanId] = useState<number | "">(kegiatanAwal ?? "");
  const [jenis, setJenis] = useState<JenisDokumen | "">("");
  const [keterangan, setKeterangan] = useState("");
  const [galat, setGalat] = useState("");
  const [sibuk, setSibuk] = useState(false);
  const [seret, setSeret] = useState(false);

  function pilih(f: File | undefined) {
    setGalat("");
    if (!f) return;
    const masalah = cekBerkas(f.name, f.type, f.size);
    if (masalah) { setGalat(masalah); return; }
    setBerkas(f);
    if (!nama) setNama(namaDariBerkas(f.name));
  }

  const kurang = [
    !berkas && "pilih berkas (Langkah 1)",
    !nama.trim() && "isi nama dokumen",
    !kegiatanId && "pilih kegiatan",
    !jenis && "pilih jenis dokumen",
  ].filter(Boolean) as string[];
  const namaKegiatan = kegiatan.find((k) => k.id === kegiatanId)?.nama;

  async function kirim(e: React.FormEvent) {
    e.preventDefault();
    if (!berkas || kurang.length) return;
    setSibuk(true); setGalat("");
    const tipe = tipeBerkas(berkas.name, berkas.type);
    const path = `dokumen/${crypto.randomUUID()}/${namaAman(berkas.name)}`;
    const { error } = await createClient().storage.from(BUCKET).upload(path, berkas, { contentType: tipe, upsert: false });
    if (error) { setSibuk(false); setGalat("Unggah gagal. Periksa koneksi lalu coba lagi."); return; }
    // Berhasil -> Server Action mengalihkan ke halaman dokumen; hanya kembali kalau galat.
    const hasil = await buatDokumen({
      nama, kegiatan_id: Number(kegiatanId), jenis: jenis as JenisDokumen, keterangan,
      berkas: { path, nama_berkas: berkas.name, ukuran: berkas.size, tipe_mime: tipe },
    });
    setSibuk(false);
    if (hasil?.galat) setGalat(hasil.galat);
  }

  return (
    <form onSubmit={kirim} className="flex flex-col gap-4 md:gap-6 xl:flex-row xl:items-start xl:gap-12">
      {/* Langkah 1 */}
      <section aria-labelledby="langkah-1"
        onDragOver={(e) => { e.preventDefault(); setSeret(true); }}
        onDragLeave={() => setSeret(false)}
        onDrop={(e) => { e.preventDefault(); setSeret(false); pilih(e.dataTransfer.files?.[0]); }}
        className={`flex flex-col items-center justify-center gap-4 rounded-kartu border bg-card p-6 text-center md:min-h-[220px] xl:h-[560px] xl:flex-1 ${seret ? "border-brand ring-4 ring-brand/40" : "border-subtle"}`}>
        <h2 id="langkah-1" className="text-title text-muted">
          Langkah 1 · {berkas ? "Berkas dipilih" : "Pilih berkas"}
        </h2>
        <Image src="/ikon/berkas.svg" alt="" width={32} height={32} />
        {berkas ? (
          <>
            <p className="text-title break-all text-ink">{berkas.name}</p>
            <p className="text-caption text-muted">
              {ukuranBerkas(berkas.size)} · {BERKAS_DIIZINKAN[tipeBerkas(berkas.name, berkas.type)]}
              {namaKegiatan && jenis ? ` · akan disimpan di ${folderUntuk(namaKegiatan, jenis)}` : ""}
            </p>
            <button type="button" onClick={() => input.current?.click()} className="tombol border border-subtle bg-card hover:bg-surface">
              Pilih Berkas Lain
            </button>
          </>
        ) : (
          <>
            <p className="text-body text-ink md:text-title">Seret berkas ke sini atau pilih dari perangkat</p>
            <p className="text-caption text-muted">Format PDF, DOCX, atau XLSX · maks. 10 MB</p>
            <div className="flex w-full flex-col gap-2 md:w-auto md:flex-row md:gap-3">
              <button type="button" onClick={() => input.current?.click()} className="tombol border border-subtle bg-card hover:bg-surface">
                Pilih Berkas
              </button>
              <button type="button" disabled title="Google Drive disimulasikan di prototipe ini"
                className="tombol border border-subtle bg-card hover:bg-surface">
                Pilih dari Google Drive
              </button>
            </div>
          </>
        )}
        <input ref={input} type="file" className="sr-only" accept=".pdf,.docx,.xlsx" tabIndex={-1}
          aria-label="Pilih berkas" onChange={(e) => pilih(e.target.files?.[0])} />
      </section>

      {/* Langkah 2 */}
      <section aria-labelledby="langkah-2" className="flex w-full flex-col gap-4 rounded-kartu border border-subtle bg-card p-4 md:p-6 xl:w-[478px] xl:shrink-0">
        <h2 id="langkah-2" className="text-title text-ink">Langkah 2 · Lengkapi detail</h2>
        <label className="flex flex-col gap-2">
          <span className="text-body text-ink">Nama dokumen *</span>
          <input value={nama} onChange={(e) => setNama(e.target.value)} required maxLength={120}
            placeholder="Contoh: LPJ Seminar 2025" className="masukan" />
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-body text-ink">Kegiatan *</span>
          <select value={kegiatanId} onChange={(e) => setKegiatanId(e.target.value ? Number(e.target.value) : "")}
            required className="masukan">
            <option value="">Pilih kegiatan…</option>
            {kegiatan.map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}
          </select>
        </label>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-body text-ink">Jenis dokumen *</legend>
          <div className="flex flex-wrap gap-2">
            {JENIS.map((j) => (
              <label key={j.nilai} className="cursor-pointer">
                <input type="radio" name="jenis" value={j.nilai} checked={jenis === j.nilai}
                  onChange={() => setJenis(j.nilai)} className="peer sr-only" />
                <span className="inline-flex rounded-kartu bg-neutral px-6 py-2 text-body text-ink peer-checked:bg-brand peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-brand">
                  {j.label}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="flex flex-col gap-2">
          <span className="text-body text-ink">Keterangan (opsional)</span>
          <input value={keterangan} onChange={(e) => setKeterangan(e.target.value)} maxLength={300}
            placeholder="Contoh: versi final setelah rapat evaluasi" className="masukan" />
        </label>

        {galat && <p role="alert" className="rounded-kartu bg-danger px-4 py-2 text-caption text-white">{galat}</p>}
        {kurang.length > 0 && (
          <p className="text-caption text-muted">Tombol Unggah aktif setelah kamu {kurang.join(", ")}.</p>
        )}

        <div className="flex flex-col-reverse gap-2 md:flex-row md:justify-end md:gap-4">
          <Link href="/dokumen" className="tombol border border-subtle bg-card hover:bg-surface">Batal</Link>
          <button type="submit" disabled={kurang.length > 0 || sibuk} className="tombol bg-brand text-white">
            <Image src="/ikon/unggah-putih.svg" alt="" width={20} height={20} />
            {sibuk ? "Mengunggah…" : "Unggah Berkas"}
          </button>
        </div>
      </section>
    </form>
  );
}

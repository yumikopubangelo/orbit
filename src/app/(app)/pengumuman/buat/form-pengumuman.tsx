"use client";

import Link from "next/link";
import { useState } from "react";
import {
  DIVISI_PILIHAN,
  PENERIMA_PENGUMUMAN,
  TINGKAT_PENGUMUMAN,
  type PenerimaPengumuman,
  type TingkatPengumuman,
} from "@/lib/konstanta";
import { buatPengumuman } from "../actions";

export function FormPengumuman({
  dokumen,
  divisiAwal,
}: {
  dokumen: { id: number; label: string }[];
  divisiAwal: string;
}) {
  const [judul, setJudul] = useState("");
  const [isi, setIsi] = useState("");
  const [penerima, setPenerima] = useState<PenerimaPengumuman>("semua");
  const [divisi, setDivisi] = useState<string>(divisiAwal);
  const [tingkat, setTingkat] = useState<TingkatPengumuman>("biasa");
  const [perluKonfirmasi, setPerluKonfirmasi] = useState(true);
  const [dokumenId, setDokumenId] = useState<number | "">("");
  const [galat, setGalat] = useState("");
  const [sibuk, setSibuk] = useState(false);

  const kurang = [
    !judul.trim() && "isi judul pengumuman",
    !isi.trim() && "isi pesan pengumuman",
    penerima === "divisi" && !divisi && "pilih divisi tujuan",
  ].filter(Boolean) as string[];

  async function kirim(e: React.FormEvent) {
    e.preventDefault();
    if (kurang.length) return;
    setSibuk(true);
    setGalat("");
    const hasil = await buatPengumuman({
      judul,
      isi,
      tingkat,
      penerima,
      divisi: penerima === "divisi" ? divisi : undefined,
      perlu_konfirmasi: perluKonfirmasi,
      dokumen_id: dokumenId ? Number(dokumenId) : null,
    });
    setSibuk(false);
    if (hasil?.galat) setGalat(hasil.galat);
  }

  return (
    <form onSubmit={kirim} className="flex flex-col gap-4 md:gap-6 xl:flex-row xl:items-start xl:gap-12">
      <section aria-labelledby="bagian-isi" className="flex flex-1 flex-col gap-4 rounded-kartu border border-subtle bg-card p-4 md:p-6">
        <h2 id="bagian-isi" className="text-title text-ink">Isi pengumuman</h2>
        <label className="flex flex-col gap-2">
          <span className="text-body text-ink">Judul pengumuman *</span>
          <input
            value={judul}
            onChange={(e) => setJudul(e.target.value)}
            required
            maxLength={150}
            placeholder="Contoh: Batas pengumpulan LPJ diundur"
            className="masukan"
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-body text-ink">Pesan pengumuman *</span>
          <textarea
            value={isi}
            onChange={(e) => setIsi(e.target.value)}
            required
            rows={6}
            maxLength={2000}
            placeholder="Tulis isi pengumuman untuk anggota..."
            className="w-full rounded-kartu border border-subtle bg-card p-4 text-body text-ink outline-none placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/25"
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-body text-ink">Dokumen terkait (opsional)</span>
          <select
            value={dokumenId}
            onChange={(e) => setDokumenId(e.target.value ? Number(e.target.value) : "")}
            className="masukan">
            <option value="">Tidak ada dokumen terkait</option>
            {dokumen.map((d) => (
              <option key={d.id} value={d.id}>{d.label}</option>
            ))}
          </select>
        </label>
      </section>

      <section aria-labelledby="bagian-pengaturan" className="flex w-full flex-col gap-4 rounded-kartu border border-subtle bg-card p-4 md:p-6 xl:w-[420px] xl:shrink-0">
        <h2 id="bagian-pengaturan" className="text-title text-ink">Sasaran & konfirmasi</h2>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-body text-ink">Sasaran penerima *</legend>
          <div className="flex flex-wrap gap-2">
            {PENERIMA_PENGUMUMAN.map((p) => (
              <label key={p.nilai} className="cursor-pointer">
                <input
                  type="radio"
                  name="penerima"
                  value={p.nilai}
                  checked={penerima === p.nilai}
                  onChange={() => setPenerima(p.nilai)}
                  className="peer sr-only"
                />
                <span className="inline-flex rounded-kartu bg-neutral px-6 py-2 text-body text-ink peer-checked:bg-brand peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-brand">
                  {p.label}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {penerima === "divisi" && (
          <label className="flex flex-col gap-2">
            <span className="text-body text-ink">Divisi tujuan *</span>
            <select value={divisi} onChange={(e) => setDivisi(e.target.value)} required className="masukan">
              {DIVISI_PILIHAN.map((d) => (
                <option key={d} value={d}>Divisi {d}</option>
              ))}
            </select>
          </label>
        )}

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-body text-ink">Tingkat pengumuman *</legend>
          <div className="flex flex-wrap gap-2">
            {TINGKAT_PENGUMUMAN.map((t) => (
              <label key={t.nilai} className="cursor-pointer">
                <input
                  type="radio"
                  name="tingkat"
                  value={t.nilai}
                  checked={tingkat === t.nilai}
                  onChange={() => setTingkat(t.nilai)}
                  className="peer sr-only"
                />
                <span className="inline-flex rounded-kartu bg-neutral px-6 py-2 text-body text-ink peer-checked:bg-brand peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-brand">
                  {t.label}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className="flex cursor-pointer items-start gap-3 rounded-kartu bg-surface p-4">
          <input
            type="checkbox"
            checked={perluKonfirmasi}
            onChange={(e) => setPerluKonfirmasi(e.target.checked)}
            className="mt-1.5 size-5 shrink-0 accent-brand"
          />
          <span className="flex flex-col gap-0.5">
            <span className="text-body text-ink">Perlu konfirmasi baca</span>
            <span className="text-caption text-muted">
              Penerima diminta menekan tombol &ldquo;Sudah dibaca&rdquo; setelah membaca pengumuman ini.
            </span>
          </span>
        </label>

        {galat && <p role="alert" className="rounded-kartu bg-danger px-4 py-2 text-caption text-white">{galat}</p>}
        {kurang.length > 0 && (
          <p className="text-caption text-muted">Tombol Kirim aktif setelah kamu {kurang.join(", ")}.</p>
        )}

        <div className="flex flex-col-reverse gap-2 md:flex-row md:justify-end md:gap-4">
          <Link href="/pengumuman" className="tombol border border-subtle bg-card hover:bg-surface">Batal</Link>
          <button type="submit" disabled={kurang.length > 0 || sibuk} className="tombol bg-brand">
            {sibuk ? "Mengirim…" : "Kirim Pengumuman"}
          </button>
        </div>
      </section>
    </form>
  );
}

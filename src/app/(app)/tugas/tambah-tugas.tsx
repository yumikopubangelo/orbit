"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { tambahTugas } from "./actions";
import { STATUS_TUGAS, type StatusTugas } from "./status";

export function TambahTugas({
  label,
  kegiatan,
  anggota,
  sayaId,
}: {
  label: string;
  kegiatan: { id: number; nama: string }[];
  anggota: { id: string; nama: string; divisi: string; jabatan: string }[];
  sayaId: string;
}) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [judul, setJudul] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [kegiatanId, setKegiatanId] = useState<number | "">("");
  const [ditugaskanKe, setDitugaskanKe] = useState<string>(sayaId);
  const [tenggat, setTenggat] = useState("");
  const [status, setStatus] = useState<StatusTugas>("belum");
  const [penting, setPenting] = useState(false);
  const [galat, setGalat] = useState("");
  const [sibuk, setSibuk] = useState(false);

  function reset() {
    setJudul("");
    setDeskripsi("");
    setKegiatanId("");
    setDitugaskanKe(sayaId);
    setTenggat("");
    setStatus("belum");
    setPenting(false);
    setGalat("");
  }

  function tutup() {
    dialog.current?.close();
    reset();
  }

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    if (!judul.trim()) return;
    setSibuk(true);
    setGalat("");
    const hasil = await tambahTugas({
      judul,
      deskripsi,
      status,
      tenggat: tenggat || null,
      penting,
      kegiatan_id: kegiatanId ? Number(kegiatanId) : null,
      ditugaskan_ke: ditugaskanKe || null,
    });
    setSibuk(false);
    if (hasil.galat) {
      setGalat(hasil.galat);
      return;
    }
    tutup();
    router.refresh();
  }

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="tombol bg-brand">
        + {label}
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="judul-tambah-tugas"
        onClose={reset}
        className="m-auto w-[min(560px,calc(100%-2rem))] rounded-kartu border border-subtle bg-card p-0 backdrop:bg-black/65">
        <form onSubmit={simpan} className="flex flex-col gap-4 p-6">
          <h2 id="judul-tambah-tugas" className="text-title text-ink">Tambah Tugas</h2>

          <label className="flex flex-col gap-2">
            <span className="text-body text-ink">Judul tugas *</span>
            <input
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              required
              maxLength={150}
              placeholder="Contoh: Upload LPJ Seminar 2026"
              className="masukan"
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-body text-ink">Deskripsi (opsional)</span>
            <input
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              maxLength={500}
              placeholder="Contoh: Unggah LPJ final beserta lampiran nota"
              className="masukan"
            />
          </label>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="flex flex-col gap-2">
              <span className="text-body text-ink">Ditugaskan ke</span>
              <select
                value={ditugaskanKe}
                onChange={(e) => setDitugaskanKe(e.target.value)}
                className="masukan">
                <option value="">Belum ditugaskan</option>
                {anggota.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.nama} ({a.divisi}){a.id === sayaId ? " — Saya" : ""}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-body text-ink">Kegiatan (opsional)</span>
              <select
                value={kegiatanId}
                onChange={(e) => setKegiatanId(e.target.value ? Number(e.target.value) : "")}
                className="masukan">
                <option value="">Tanpa kegiatan khusus</option>
                {kegiatan.map((k) => (
                  <option key={k.id} value={k.id}>{k.nama}</option>
                ))}
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-2">
            <span className="text-body text-ink">Tenggat (opsional)</span>
            <input
              type="date"
              value={tenggat}
              onChange={(e) => setTenggat(e.target.value)}
              className="masukan"
            />
          </label>

          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 text-body text-ink">Status awal</legend>
            <div className="flex flex-wrap gap-2">
              {STATUS_TUGAS.map((s) => (
                <label key={s.nilai} className="cursor-pointer">
                  <input
                    type="radio"
                    name="status_tugas"
                    value={s.nilai}
                    checked={status === s.nilai}
                    onChange={() => setStatus(s.nilai)}
                    className="peer sr-only"
                  />
                  <span className="inline-flex rounded-kartu bg-neutral px-4 py-1.5 text-caption text-ink peer-checked:bg-brand peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-brand">
                    {s.label}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <label className="flex cursor-pointer items-center gap-3 rounded-kartu bg-surface px-4 py-3">
            <input
              type="checkbox"
              checked={penting}
              onChange={(e) => setPenting(e.target.checked)}
              className="size-5 shrink-0 accent-brand"
            />
            <span className="text-body text-ink">Tandai sebagai tugas penting</span>
          </label>

          {galat && <p role="alert" className="rounded-kartu bg-danger px-4 py-2 text-caption text-white">{galat}</p>}
          {!judul.trim() && !galat && (
            <p className="text-caption text-muted">Tombol Simpan aktif setelah kamu isi judul tugas.</p>
          )}

          <div className="flex flex-col-reverse gap-2 md:flex-row md:justify-end md:gap-4">
            <button type="button" onClick={tutup} className="tombol border border-subtle bg-card hover:bg-surface">
              Batal
            </button>
            <button type="submit" disabled={!judul.trim() || sibuk} className="tombol bg-brand">
              {sibuk ? "Menyimpan…" : "Simpan Tugas"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}

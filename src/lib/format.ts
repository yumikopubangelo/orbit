// Format tampilan berbahasa Indonesia. Fungsi murni (tanpa I/O) supaya bisa diuji.
// Zona waktu tampilan dipaku ke WIB: server Vercel berjalan dalam UTC, jadi tanpa
// ini tanggal "hari ini" bisa mundur sehari antara pukul 00.00–07.00 WIB.
const ZONA = "Asia/Jakarta";
const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const BULAN_PENDEK = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

/** Komponen tanggal di WIB untuk sebuah instan waktu (string ISO atau Date). */
function bagian(t: string | Date) {
  const d = typeof t === "string" ? new Date(t) : t;
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: ZONA, year: "numeric", month: "2-digit", day: "2-digit" })
    .formatToParts(d);
  const ambil = (k: string) => Number(p.find((x) => x.type === k)?.value);
  return { th: ambil("year"), bl: ambil("month"), hr: ambil("day") };
}

/** Tanggal kalender (kolom `date`, "2026-11-30") -> bagian, tanpa geser zona. */
function bagianTanggal(s: string) {
  const [th, bl, hr] = s.split("-").map(Number);
  return { th, bl, hr };
}

/** "12 Okt 2025" — kolom tabel & kartu (desain: "12 Okt 2025"). */
export function tanggalPendek(t: string | Date): string {
  const { th, bl, hr } = bagian(t);
  return `${hr} ${BULAN_PENDEK[bl - 1]} ${th}`;
}

/** "12 Oktober 2025" — baris info detail (desain: "Dibuat 12 Oktober 2025"). */
export function tanggalPanjang(t: string | Date): string {
  const { th, bl, hr } = bagian(t);
  return `${hr} ${BULAN[bl - 1]} ${th}`;
}

/** "12 Oktober" — kartu pengumuman (desain: "12 Oktober · Divisi Acara"). */
export function tanggalTanpaTahun(t: string | Date): string {
  const { bl, hr } = bagian(t);
  return `${hr} ${BULAN[bl - 1]}`;
}

/** "30 Nov" untuk tenggat (kolom date). */
export function tenggatPendek(tanggal: string): string {
  const { bl, hr } = bagianTanggal(tanggal);
  return `${hr} ${BULAN_PENDEK[bl - 1]}`;
}

/** Selisih hari kalender WIB antara `tanggal` (kolom date) dan hari ini. */
export function selisihHari(tanggal: string, sekarang: Date = new Date()): number {
  const a = bagianTanggal(tanggal);
  const b = bagian(sekarang);
  return Math.round((Date.UTC(a.th, a.bl - 1, a.hr) - Date.UTC(b.th, b.bl - 1, b.hr)) / 86_400_000);
}

/** "6 hari lagi" / "hari ini" / "besok" / "lewat 2 hari" (desain: "Tenggat 30 Nov · 6 hari lagi"). */
export function sisaWaktu(tanggal: string, sekarang: Date = new Date()): string {
  const n = selisihHari(tanggal, sekarang);
  if (n === 0) return "hari ini";
  if (n === 1) return "besok";
  if (n > 1) return `${n} hari lagi`;
  return `lewat ${-n} hari`;
}

/** "2,4 MB" / "512 KB" — ukuran berkas dengan koma desimal. */
export function ukuranBerkas(byte: number): string {
  if (byte < 1024) return `${byte} B`;
  if (byte < 1024 * 1024) return `${Math.round(byte / 1024)} KB`;
  return `${(byte / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}

/** Hanya nama depan ("Hafidz Ramadhan" -> "Hafidz"), seperti kolom Author di desain. */
export function namaDepan(nama: string): string {
  return nama.trim().split(/\s+/)[0] ?? nama;
}

/** Label pengirim pengumuman (desain: "Ketua", "Bendahara", "Divisi Acara"). */
export function labelPengirim(a: { pengurus_inti: boolean; jabatan: string; divisi: string }): string {
  return a.pengurus_inti ? a.jabatan : `Divisi ${a.divisi}`;
}

/** Label sasaran penerima pengumuman ("Semua anggota", "Pengurus inti", "Divisi Acara"). */
export function labelPenerima(penerima: "semua" | "pengurus_inti" | "divisi", divisi?: string | null): string {
  if (penerima === "pengurus_inti") return "Pengurus inti";
  if (penerima === "divisi" && divisi) return `Divisi ${divisi}`;
  return "Semua anggota";
}

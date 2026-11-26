// Bantuan unggah di browser (fungsi murni, diuji di unggah.test.ts).
import { BERKAS_DIIZINKAN, UKURAN_MAKS } from "./konstanta";

const PER_EKSTENSI: Record<string, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

/** Tipe MIME berkas; sebagian peramban mengirim tipe kosong untuk .docx/.xlsx -> tebak dari ekstensi. */
export function tipeBerkas(nama: string, tipe: string): string {
  if (tipe && tipe in BERKAS_DIIZINKAN) return tipe;
  const eks = nama.split(".").pop()?.toLowerCase() ?? "";
  return PER_EKSTENSI[eks] ?? tipe;
}

/** Pesan galat kalau berkas tak boleh diunggah, atau null kalau boleh. */
export function cekBerkas(nama: string, tipe: string, ukuran: number): string | null {
  if (!(tipeBerkas(nama, tipe) in BERKAS_DIIZINKAN)) return "Format belum didukung. Pilih PDF, DOCX, atau XLSX.";
  if (ukuran > UKURAN_MAKS) return "Berkas lebih dari 10 MB. Kecilkan dulu ukurannya.";
  if (ukuran === 0) return "Berkas kosong.";
  return null;
}

/** Nama berkas aman untuk kunci Storage: huruf, angka, titik, minus, garis bawah. */
export function namaAman(namaAsli: string): string {
  const nama = namaAsli.split(/[\\/]/).pop() ?? ""; // buang bagian jalur ("../../x" -> "x")
  const titik = nama.lastIndexOf(".");
  const dasar = (titik > 0 ? nama.slice(0, titik) : nama)
    .normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/[^\w.\-]+/g, "_").replace(/_+/g, "_").replace(/^[_.]+|[_.]+$/g, "").slice(0, 100) || "berkas";
  const eks = titik > 0 ? nama.slice(titik + 1).toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 10) : "";
  return eks ? `${dasar}.${eks}` : dasar;
}

/** "Proposal_Seminar_v2.pdf" -> "Proposal Seminar v2" (usulan awal kolom Nama dokumen). */
export function namaDariBerkas(nama: string): string {
  const titik = nama.lastIndexOf(".");
  return (titik > 0 ? nama.slice(0, titik) : nama).replace(/[_\-]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 120);
}

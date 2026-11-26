// Nilai tetap yang dipakai di banyak tempat (aman diimpor dari klien maupun server).

/** Nama organisasi demo (baris "Ormawa" di Detail Dokumen, desain: "HMSI"). */
export const ORGANISASI = "HMSI";

export type JenisDokumen = "proposal" | "lpj" | "rab" | "surat";
export type StatusDokumen = "berlaku" | "arsip";

export const JENIS: { nilai: JenisDokumen; label: string; subfolder: string }[] = [
  { nilai: "proposal", label: "Proposal", subfolder: "Perencanaan" },
  { nilai: "lpj", label: "LPJ", subfolder: "Pelaporan" },
  { nilai: "rab", label: "RAB", subfolder: "Keuangan" },
  { nilai: "surat", label: "Surat", subfolder: "Surat" },
];
export const labelJenis = (j: string) => JENIS.find((x) => x.nilai === j)?.label ?? j;

/** "ORBIT / Seminar 2025 / Pelaporan": folder tujuan (Google Drive disimulasikan). */
export const folderUntuk = (kegiatan: string, jenis: string) =>
  `ORBIT / ${kegiatan} / ${JENIS.find((x) => x.nilai === jenis)?.subfolder ?? "Lainnya"}`;

/** Temuan usability T1: "Aktif/Kedaluwarsa" -> "Berlaku/Arsip" + keterangan artinya. */
export const STATUS_DOKUMEN: Record<StatusDokumen, { label: string; arti: string }> = {
  berlaku: { label: "Berlaku", arti: "dokumen yang dipakai kepengurusan saat ini" },
  arsip: { label: "Arsip", arti: "dokumen periode sebelumnya, hanya untuk referensi" },
};

/** Sama dengan pengaturan bucket Storage (0004_storage.sql). */
export const BERKAS_DIIZINKAN: Record<string, string> = {
  "application/pdf": "PDF",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "DOCX",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "XLSX",
};
export const UKURAN_MAKS = 10 * 1024 * 1024;
export const BUCKET = "dokumen";

export type TingkatPengumuman = "biasa" | "penting";
export type PenerimaPengumuman = "semua" | "pengurus_inti" | "divisi";

export const TINGKAT_PENGUMUMAN: { nilai: TingkatPengumuman; label: string }[] = [
  { nilai: "biasa", label: "Biasa" },
  { nilai: "penting", label: "Penting" },
];

export const PENERIMA_PENGUMUMAN: { nilai: PenerimaPengumuman; label: string }[] = [
  { nilai: "semua", label: "Semua anggota" },
  { nilai: "divisi", label: "Divisi tertentu" },
  { nilai: "pengurus_inti", label: "Pengurus inti" },
];

export const DIVISI_PILIHAN = ["Acara", "Humas"] as const;

export type StatusTugas = "belum" | "sedang" | "selesai";

export const STATUS_TUGAS: { nilai: StatusTugas; label: string; singkat: string }[] = [
  { nilai: "belum", label: "Belum Dikerjakan", singkat: "Belum" },
  { nilai: "sedang", label: "Sedang Dikerjakan", singkat: "Sedang" },
  { nilai: "selesai", label: "Selesai", singkat: "Selesai" },
];

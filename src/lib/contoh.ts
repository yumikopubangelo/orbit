// DATA CONTOH SEMENTARA (M0): isi sama dengan teks di Figma, supaya tampilan bisa
// dibandingkan 1:1 dengan desain. Diganti data Supabase di M1–M2; berkas ini lalu dihapus.
export type Pengumuman = {
  id: string; judul: string; tanggal: string; pengirim: string;
  status: "perlu-konfirmasi" | "sudah-dibaca";
};
export type Tugas = { id: string; judul: string; tenggat: string; sisa: string; penting: boolean };
export type Kegiatan = { slug: string; nama: string };

export const PENGUMUMAN: Pengumuman[] = [
  { id: "rapat-evaluasi", judul: "Rapat Evaluasi Kegiatan", tanggal: "12 Oktober", pengirim: "Divisi Acara", status: "perlu-konfirmasi" },
  { id: "jadwal-pelatihan", judul: "Perubahan Jadwal Pelatihan", tanggal: "11 Oktober", pengirim: "Ketua", status: "perlu-konfirmasi" },
  { id: "info-lpj", judul: "Info Pengumpulan LPJ", tanggal: "9 Oktober", pengirim: "Bendahara", status: "sudah-dibaca" },
];

export const KEGIATAN: Kegiatan[] = [
  { slug: "seminar-2025", nama: "Seminar 2025" },
  { slug: "pelatihan-2025", nama: "Pelatihan 2025" },
  { slug: "rapat-kerja-2025", nama: "Rapat kerja 2025" },
];

export const TUGAS_SAYA: Tugas[] = [
  { id: "upload-lpj", judul: "Upload LPJ Seminar 2025", tenggat: "30 Nov", sisa: "6 hari lagi", penting: true },
];

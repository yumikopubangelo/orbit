# PROSES — dari desain Figma ke aplikasi ORBIT

Jurnal pengerjaan, ditulis setiap milestone. Dipakai untuk presentasi UAS UI/UX: bagaimana desain
(v1 → usability testing → v2) diterjemahkan menjadi kode, keputusan yang diambil, dan masalah yang ditemui.

## M0 — Kerangka dan sistem desain (26 Nov 2026)

**Bahan dari Figma** (dibaca lewat konektor Figma, bukan disalin manual):

- Variabel desain → token Tailwind di `src/app/globals.css`:

  | Figma | Token kode | Nilai |
  |---|---|---|
  | `--color-bg-page` | `page` | `#1e2235` |
  | `--color-bg-brand` | `brand` | `#7c9bff` |
  | `--color-bg-surface` | `surface` | `#e8ebf7` |
  | `--color-bg-neutral` | `neutral` | `#d5d9e8` |
  | `--color-text-primary` | `ink` | `#12152a` |
  | `--color-text-muted` | `muted` | `#5b6178` |
  | `--color-border-subtle` | `subtle` | `#c3c8da` |
  | `--color-status-danger` / `-success` | `danger` / `success` | `#eb5757` / `#3dbe7a` |
  | Heading/H2, Title/Large, Body/Regular, Caption/Regular | `text-h2/title/body/caption` | 32/40, 24/32, 20/28, 18/24 |
  | `--radius-lg` | `rounded-kartu` | 15 px |
  | `--spacing-xs..xl` | skala Tailwind 1/2/4/6/8 | 4/8/16/24/32 |

- 19 ikon SVG diunduh dari Figma ke `public/ikon/`. Ikon User dan File di Figma tertaut (Code Connect) ke
  komponen "Simple Design System" yang tidak ada di proyek ini, jadi SVG aslinya diambil dari node komponennya.
- Bottom nav: warna ikon tertanam di SVG (aktif `#12152A`, nonaktif `#5B6178`), sehingga varian aktif tiap tab
  diambil dari keempat varian komponen `Mobile/Bottom Nav` (Active=Beranda/Dokumen/Pengumuman/Tugas).

**Keputusan:**

- Satu kode untuk dua desain: di bawah 768 px tampil versi ponsel (M), di atasnya versi tablet (T).
  Urutan isi Beranda memang berbeda di kedua desain (kegiatan berupa chip di ponsel, kartu di tablet), jadi
  dua blok itu ditampilkan/disembunyikan per ukuran layar, bukan dipaksa sama.
- Kolom pencarian berupa formulir GET biasa, supaya tetap berfungsi tanpa JavaScript.
- Fokus keyboard diberi garis biru 3 px (tidak ada di Figma; ditambahkan untuk aksesibilitas).

**Verifikasi:** tangkapan layar 390 × 844 dan 834 × 1194 dibandingkan dengan frame M02 dan T02. Hasilnya
cocok. Satu selisih diperbaiki: "Rapat kerja 2025" terlipat dua baris di kartu kegiatan (di Figma satu baris).

**Jebakan:** Chrome headless di Windows punya lebar jendela minimum ±500 px, sehingga tangkapan "390 px"
sebenarnya memotong halaman selebar 500 px dan tampak rusak. Tangkapan ponsel diambil lewat iframe 390 px.

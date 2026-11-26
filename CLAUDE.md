@AGENTS.md

# CLAUDE.md — konteks proyek untuk agent

Baca berkas ini dulu sebelum mengubah kode. Catatan proses (keputusan, error, perbaikan) ada di `PROSES.md`.

## Ringkasan

**ORBIT** — aplikasi web untuk organisasi mahasiswa: satu tempat untuk dokumen (proposal, LPJ, RAB, surat,
dengan riwayat versi), pengumuman (dengan konfirmasi baca), papan tugas, dan notifikasi.

Dibuat untuk **UAS UI/UX**: desain Figma kelompok dikodekan menjadi aplikasi sungguhan (nilai tambah tertinggi
menurut ketentuan dosen: "aplikasi yang telah selesai dikembangkan hingga tahap backend").
Presentasi: Kamis 3 Des 2026 (cadangan). Pengumpulan dokumen: 5 Des 2026.

**Sumber kebenaran tampilan = Figma** `https://www.figma.com/design/KN1J0mmJ5ui0IoFIeTOdkm/Wireframe`,
halaman **Prototype - Responsive** (frame `M01`–`M10` ponsel 390 px, `T01`–`T10` tablet 834 px) dan
**Iterasi v2 - Dokumentasi** (perbaikan hasil usability testing 25 Nov: SUS v1 49,2; temuan T1–T6).
Yang dikodekan adalah **v2**.

## Stack

| Lapisan | Pilihan |
|---|---|
| Framework | Next.js 16 (App Router) + TypeScript + React 19 |
| Styling | Tailwind CSS v4, token di `src/app/globals.css` (`@theme`) dipetakan dari variabel Figma |
| Huruf | IM Fell French Canon (`next/font/google`, satu-satunya huruf di desain) |
| Database, Auth, berkas | Supabase (Postgres + Auth + Storage) — mulai M1 |
| Hosting | Vercel |

Next.js 16 berbeda dari versi lama: baca `node_modules/next/dist/docs/` sebelum menulis kode (lihat `AGENTS.md`).
`middleware.ts` = `proxy.ts`. `cacheComponents` dimatikan (alasan sama dengan proyek SCM).

## Aturan desain → kode

- **Token, bukan angka lepas.** Warna `page/brand/surface/neutral/ink/muted/subtle/danger/success`, teks
  `text-h2/title/body/caption/nav/logo`, sudut `rounded-kartu` (15 px). Jarak memakai skala Tailwind
  (1 = 4 px … 8 = 32 px) = `--spacing-xs..xl` Figma.
- **Ikon = aset SVG dari Figma** di `public/ikon/`, tidak diganti ikon pustaka. Warna tertanam di SVG, jadi
  bottom nav punya berkas aktif dan nonaktif terpisah (`nav-*-aktif.svg`). Top bar memakai ikon 20 px, bottom nav 22 px.
- **Breakpoint `md` (768 px)**: di bawahnya = desain M (app bar + bottom nav), di atasnya = desain T (top bar).
  Konten dibatasi `max-w-[1100px]` di layar lebar.
- Komponen dasar di `src/components/ui.tsx`, nama komponen Figma ditulis di komentarnya.

## Struktur

```
src/
  app/
    layout.tsx         # huruf + metadata
    globals.css        # token desain (@theme)
    (app)/             # halaman setelah login; layout.tsx = AppShell
      page.tsx         # Beranda (M02/T02)
  components/
    navigasi.ts        # daftar menu (satu sumber) + aktif()
    app-shell.tsx      # app bar + bottom nav (ponsel), top bar (tablet/desktop)
    ui.tsx             # Badge, JudulBagian, KolomCari, Chip, KartuDaftar, KartuKegiatan
  lib/
    contoh.ts          # DATA CONTOH SEMENTARA (M0), dihapus saat Supabase tersambung
public/ikon/           # aset SVG dari Figma
```

## Rencana milestone

| | Isi |
|---|---|
| M0 | Kerangka, token desain, ikon Figma, AppShell, Beranda (data contoh) — **selesai** |
| M1 | Skema Supabase (anggota, kegiatan, dokumen + versi, pengumuman + konfirmasi, tugas, notifikasi), RLS, data awal |
| M2 | Login (M01/T01) + proteksi halaman |
| M3 | Dokumen: daftar + filter, detail, unggah (2 langkah, v2), unggah versi baru, Storage |
| M4 | Pengumuman: daftar + filter, detail + konfirmasi "Sudah dibaca", buat pengumuman |
| M5 | Papan tugas (3 kolom / tab di ponsel), tambah & pindah status |
| M6 | Notifikasi (dibuat otomatis oleh trigger DB) + badge belum dibaca di bel |
| M7 | Beranda & pencarian memakai data asli |
| M8 | Deploy Vercel + uji di ponsel |
| M9 | Ringkasan untuk presentasi (PROSES.md) |

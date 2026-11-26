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
- **Tiga desain**: ponsel `M01–M10` (390 px), tablet `T01–T10` (834 px), dan desktop `01–21` (1440 px, halaman
  *Prototype - Usability Testing*, sudah memuat perbaikan v2). Breakpoint: `md` (768 px) = mulai desain T (top bar);
  `xl` (1280 px) = tata letak desktop bila berbeda dari tablet (mis. Beranda dua kolom, M7).
- **Jebakan dev**: berkas baru yang membawa kelas Tailwind baru -> restart `next dev` + hapus `.next/dev` (lihat PROSES M2).
- Komponen dasar di `src/components/ui.tsx`, nama komponen Figma ditulis di komentarnya.

## Struktur

```
src/
  app/
    layout.tsx         # huruf + metadata
    globals.css        # token desain (@theme)
    login/             # M01/T01/01: page.tsx, form-kampus.tsx (email+sandi), actions.ts (login/logout)
    (app)/             # halaman setelah login; layout.tsx = anggotaSaya() + hitung notif + AppShell
      page.tsx         # Beranda (M02/T02)
      profil/          # profil + Keluar (tak ada di Figma)
      dokumen/         # page.tsx daftar (kartu/tabel, ChipFilter), [id]/ detail + versi-baru.tsx (dialog),
                       # unggah/ (form 2 langkah), actions.ts (buatDokumen, tambahVersi)
  components/
    navigasi.ts        # daftar menu (satu sumber) + aktif()
    app-shell.tsx      # app bar + bottom nav (ponsel), top bar (tablet/desktop)
    ui.tsx             # Badge(+BadgeStatus), JudulBagian, KolomCari, Chip, KartuDaftar, KartuKegiatan,
                       # Breadcrumb, InfoBaris, Keterangan
    filter.tsx         # ChipFilter (<details>, tanpa JS)
  proxy.ts             # Next 16 (= middleware): refresh sesi, tamu -> /login
  lib/
    auth.ts            # anggotaSaya() (cache per request), wajibAnggota()
    supabase/          # server.ts (klien per request), proxy.ts (updateSession), browser.ts (HANYA unggah Storage)
    dokumen.ts         # kueri daftar/detail + URL bertanda tangan
    konstanta.ts       # JENIS, STATUS_DOKUMEN, folderUntuk, BERKAS_DIIZINKAN, ORGANISASI
    format.ts          # tanggal WIB, sisa waktu, ukuran berkas (+ .test.ts)
    unggah.ts          # cekBerkas, namaAman, tipeBerkas (+ .test.ts)
    contoh.ts          # DATA CONTOH SEMENTARA (M0), dihapus saat Supabase tersambung
public/ikon/           # aset SVG dari Figma
scripts/               # db.mjs (migrate/seed/test/reset), tes-skenario.sql (30 uji RLS/trigger), seed-berkas.mjs
supabase/              # migrations/0001-0007, seed.sql (akun demo *@orbit.demo / orbit-demo-2026), reset.sql
```

## Rencana milestone

| | Isi |
|---|---|
| M0 | Kerangka, token desain, ikon Figma, AppShell, Beranda (data contoh) — **selesai** |
| M1 | Skema Supabase, RLS berbasis keanggotaan, trigger notifikasi, Storage, seed, 28 tes — **selesai** |
| M2 | Login (M01/T01/01) + proteksi halaman + profil, 7 uji E2E — **selesai** |
| M3 | Dokumen: daftar + filter, detail, unggah 2 langkah, versi baru, Storage; 20 uji E2E — **selesai** |
| M4 | Pengumuman: daftar + filter, detail + konfirmasi "Sudah dibaca", buat pengumuman |
| M5 | Papan tugas (3 kolom / tab di ponsel), tambah & pindah status |
| M6 | Notifikasi (dibuat otomatis oleh trigger DB) + badge belum dibaca di bel |
| M7 | Beranda & pencarian memakai data asli |
| M8 | Deploy Vercel + uji di ponsel |
| M9 | Ringkasan untuk presentasi (PROSES.md) |

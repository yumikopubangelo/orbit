<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# ORBIT — panduan proyek untuk agen AI (dan manusia)

Berkas ini **satu-satunya sumber** konteks proyek, dipakai semua alat AI:
- Codex, Cursor, Copilot, dan agen lain yang mengenal konvensi `AGENTS.md` membacanya otomatis;
- Claude Code membacanya lewat `CLAUDE.md`, Gemini CLI lewat `GEMINI.md` (keduanya hanya merujuk ke sini);
- alat lain (mis. Antigravity): jadikan berkas ini *rule* proyek, atau minta agennya "baca AGENTS.md dulu".

Ubah konteks proyek **di sini saja**, bukan di `CLAUDE.md`/`GEMINI.md`. Catatan proses (keputusan, galat,
perbaikan, angka uji) ada di `PROSES.md`: baca sebelum mengubah fitur yang sudah ada.
Blok Next.js di atas dikelola `next dev`; tulis konteks proyek hanya di bawah penanda `END`.

## Ringkasan

**ORBIT**: aplikasi web untuk organisasi mahasiswa. Satu tempat untuk dokumen (proposal, LPJ, RAB, surat, dengan
riwayat versi), pengumuman (dengan konfirmasi baca), papan tugas, dan notifikasi.

Dibuat untuk **UAS UI/UX**: desain Figma kelompok dikodekan menjadi aplikasi sungguhan. Menurut ketentuan dosen,
nilai tambah tertinggi adalah "aplikasi yang telah selesai dikembangkan hingga tahap backend".
Presentasi: Kamis 3 Des 2026 (cadangan). Pengumpulan dokumen: 5 Des 2026.
Bahasa antarmuka, komentar kode, dan dokumentasi: **bahasa Indonesia**.

## Sumber kebenaran tampilan = Figma

`https://www.figma.com/design/KN1J0mmJ5ui0IoFIeTOdkm/Wireframe`

| Halaman Figma | Isi |
|---|---|
| Prototype - Responsive | `M01`–`M10` ponsel 390 px, `T01`–`T10` tablet 834 px |
| Prototype - Usability Testing | `01`–`21` desktop 1440 px, **sudah memuat perbaikan v2** |
| Iterasi v2 - Dokumentasi | temuan usability testing 25 Nov (SUS v1 49,2) T1–T6 dan perbaikannya |
| Atomic Design | komponen (Badge, Button, Input, Filter Chip, Search Bar, …) |

Yang dikodekan adalah **v2**. Agen tanpa akses Figma: pakai token di `src/app/globals.css`, komponen di
`src/components/ui.tsx`, dan pola halaman yang sudah ada sebagai acuan. Jangan menebak warna atau ukuran baru.

## Stack

| Lapisan | Pilihan |
|---|---|
| Framework | Next.js 16 (App Router) + TypeScript + React 19 |
| Styling | Tailwind CSS v4, token di `src/app/globals.css` (`@theme`) dipetakan dari variabel Figma |
| Huruf | IM Fell French Canon (`next/font/google`, satu-satunya huruf di desain) |
| Database, Auth, berkas | Supabase (Postgres + Auth + Storage), klien `@supabase/ssr` |
| Hosting | Vercel |

Next.js 16 berbeda dari versi lama (lihat blok di atas): `middleware.ts` diganti `proxy.ts`, dan `cacheComponents`
sengaja dimatikan. Tipe global `PageProps`/`LayoutProps` dibuat oleh `next dev`.

## Perintah

| Perintah | Fungsi |
|---|---|
| `npm run dev -- -p 3100` | server pengembangan (http://localhost:3100) |
| `npx tsc --noEmit` · `npx eslint src` | cek tipe & lint (wajib bersih sebelum commit) |
| `npm test` | unit test Vitest (`src/**/*.test.ts`) |
| `npm run db:migrate` | jalankan migrasi baru di `supabase/migrations/` |
| `npm run db:test` | uji RLS & trigger (`scripts/tes-skenario.sql`, di-rollback) |
| `npm run db:seed` lalu `node scripts/seed-berkas.mjs` | isi ulang data demo + PDF contoh |

Akun demo (fiktif): `salsa@orbit.demo` (anggota Divisi Acara, akun utama demo), `hafidz@orbit.demo` (Ketua),
`dimas@orbit.demo` (Divisi Humas), dan lainnya di `supabase/seed.sql`. Kata sandi semua: `orbit-demo-2026`.

## Aturan penting

- **Rahasia**: `.env.local` (URL Supabase, publishable key, `DATABASE_URL`) tidak boleh di-commit atau ditampilkan.
  `DATABASE_URL` memakai *Session pooler* (`aws-0-ap-southeast-2`), karena jaringan pengembang tanpa IPv6.
- **Database lokal = database produksi** (satu proyek Supabase). Data uji harus dibersihkan sesudah uji.
- **Wajib uji E2E**: setiap selesai membuat fitur, selalu jalankan uji ujung ke ujung (E2E) di peramban, lalu bersihkan data uji.
- Hak akses ditegakkan di database (RLS berbasis keanggotaan), bukan hanya di halaman. Notifikasi dibuat oleh
  trigger database. Fitur baru yang menyentuh data = migrasi baru + uji di `scripts/tes-skenario.sql`.
- Setiap milestone: perbarui `PROSES.md` (keputusan, jebakan, hasil uji) dan tabel milestone di bawah.
- Google Drive **disimulasikan** dengan Supabase Storage. Jangan menulis label yang mengaku menyimpan ke Google Drive.

## Aturan desain → kode

- **Token, bukan angka lepas.** Warna `page/brand/surface/neutral/ink/muted/subtle/danger/success/warning`, teks
  `text-display/h1/h2/title/body/caption/nav/logo`, sudut `rounded-kartu` (15 px) dan `rounded-tabel` (12 px).
  Jarak memakai skala Tailwind (1 = 4 px … 8 = 32 px, 12 = 48 px) = `--spacing-xs..2xl` Figma.
  Utilitas `tombol` (Button 52 px) dan `masukan` (Input 46 px) ada di `globals.css`.
- **Ikon = aset SVG dari Figma** di `public/ikon/`, tidak diganti ikon pustaka. Warna tertanam di SVG, jadi bottom nav
  punya berkas aktif dan nonaktif terpisah (`nav-*-aktif.svg`). Top bar memakai ikon 20 px, bottom nav 22 px.
- **Breakpoint**: di bawah `md` (768 px) = desain M (app bar + bottom nav); mulai `md` = desain T (top bar);
  mulai `xl` (1280 px) = tata letak desktop bila berbeda (tabel dokumen, panel samping, Beranda dua kolom).
- **Jebakan dev**: berkas BARU yang membawa kelas Tailwind baru tidak terpindai sampai `next dev` dinyalakan ulang
  setelah `.next/dev` dihapus (PROSES M2).
- Komponen dasar ada di `src/components/ui.tsx`, dengan nama komponen Figma di komentarnya.

## Struktur

```
src/
  app/
    layout.tsx         # huruf + metadata
    icon.png           # favicon tab peramban (128x128 simbol logo ORBIT transparan)
    globals.css        # token desain (@theme), utilitas tombol & masukan
    login/             # M01/T01/01: page.tsx, form-kampus.tsx (email+sandi), actions.ts (login/logout)
    (app)/             # halaman setelah login; layout.tsx = anggotaSaya() + hitung notif + AppShell
      page.tsx         # Beranda (M02/T02/desktop 2 kolom: data asli pengumuman, kegiatan, tugas saya)
      cari/            # page.tsx pencarian terpadu (/cari?q=...) lintas kegiatan, dokumen, pengumuman, tugas
      profil/          # profil + Keluar (tak ada di Figma)
      dokumen/         # page.tsx daftar (kartu/tabel, ChipFilter), [id]/ detail + versi-baru.tsx (dialog),
                       # unggah/ (form 2 langkah), actions.ts (buatDokumen, tambahVersi)
      pengumuman/      # page.tsx daftar + filter chip, [id]/ detail + tombol-konfirmasi.tsx ("Sudah dibaca"),
                       # buat/ (form buat pengumuman), actions.ts (buatPengumuman, konfirmasiBaca)
      tugas/           # page.tsx papan 3 kolom / 3 tab ponsel, kartu-tugas.tsx (pindah status),
                       # tambah-tugas.tsx (dialog), actions.ts (tambahTugas, pindahStatusTugas), status.ts
      notifikasi/      # page.tsx daftar + filter chip, kartu-notifikasi.tsx (tandai satu/semua), actions.ts
  components/
    navigasi.ts        # daftar menu (satu sumber) + aktif()
    app-shell.tsx      # app bar + bottom nav (ponsel), top bar (tablet/desktop), badge belum dibaca di bel
    ui.tsx             # Badge(+BadgeStatus), JudulBagian, KolomCari, Chip, KartuDaftar, KartuKegiatan,
                       # Breadcrumb, InfoBaris, Keterangan
    filter.tsx         # ChipFilter (<details>, tanpa JS)
  proxy.ts             # Next 16 (= middleware): refresh sesi, tamu -> /login
  lib/
    auth.ts            # anggotaSaya() (cache per request), wajibAnggota()
    supabase/          # server.ts (klien per request), proxy.ts (updateSession), browser.ts (HANYA unggah Storage)
    dokumen.ts         # kueri daftar/detail + URL bertanda tangan
    pengumuman.ts      # kueri daftar/detail pengumuman + statistik konfirmasi baca
    tugas.ts           # kueri papan tugas per status + daftar anggota
    notifikasi.ts      # kueri daftar notifikasi + hitungan belum dibaca
    konstanta.ts       # JENIS, STATUS_DOKUMEN, folderUntuk, BERKAS_DIIZINKAN, ORGANISASI, PENERIMA_PENGUMUMAN
    format.ts          # tanggal WIB, sisa waktu, ukuran berkas, labelPengirim/labelPenerima (+ .test.ts)
    unggah.ts          # cekBerkas, namaAman, tipeBerkas (+ .test.ts)
public/
  logo-simbol.png      # simbol 3 cincin ORBIT transparan (256x256, dipakai di App Bar, Top Bar, Login)
  logo-orbit.png       # logo lengkap ORBIT transparan (simbol + teks)
  ikon/                # aset SVG dari Figma
scripts/               # db.mjs (migrate/seed/test/reset), tes-skenario.sql (uji RLS/trigger), seed-berkas.mjs
supabase/              # migrations/0001-0008, seed.sql (akun demo), reset.sql
```

## Rencana milestone

| | Isi |
|---|---|
| M0 | Kerangka, token desain, ikon Figma, AppShell, Beranda (data contoh) — **selesai** |
| M1 | Skema Supabase, RLS berbasis keanggotaan, trigger notifikasi, Storage, seed, uji DB — **selesai** |
| M2 | Login (M01/T01/01) + proteksi halaman + profil, 7 uji E2E — **selesai** |
| M3 | Dokumen: daftar + filter, detail, unggah 2 langkah, versi baru, Storage; 20 uji E2E — **selesai** |
| M4 | Pengumuman: daftar + filter, detail + konfirmasi "Sudah dibaca", buat pengumuman; 13 uji E2E — **selesai** |
| M5 | Papan tugas (3 kolom / tab di ponsel), tambah & pindah status; 11 uji E2E — **selesai** |
| M6 | Notifikasi (dibuat otomatis oleh trigger DB) + badge belum dibaca di bel; 11 uji E2E — **selesai** |
| M7 | Beranda & pencarian memakai data asli (`contoh.ts` dihapus); 10 uji E2E — **selesai** |
| M8 | Siap deploy Vercel (`next build` bersih) + 5 uji E2E responsif ponsel (`390×844`, M02–M09) — **selesai** |
| M9 | Ringkasan untuk presentasi (`PROSES.md`) — **selesai** |
